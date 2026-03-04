const express = require('express');
const { execFile } = require('child_process');
const path = require('path');
const { query } = require('../config/db');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { ROLES } = require('../config/constants');
const logger = require('../config/logger');

const router = express.Router();

// Mask sensitive data (passwords) in error messages before logging
const sanitizeError = (message, password) => {
    if (!message || !password) return message;
    return String(message).replaceAll(password, '***');
};

router.post('/sync', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER), async (req, res) => {
    try {
        const { rows: settingsRows } = await query('SELECT settings FROM system_settings WHERE id = 1');
        if (settingsRows.length === 0) return res.status(404).json({ error: 'System settings not found' });

        const settings = settingsRows[0].settings;
        const ldap = settings.ldap;

        if (!ldap || !ldap.enableAdIntegration) {
            return res.status(400).json({ error: 'AD Integration is disabled in settings' });
        }

        const scriptPath = path.resolve(__dirname, '../../scripts', 'sync-ad.ps1');
        const searchBasesJson = JSON.stringify(ldap.ouPaths || []);

        const { decrypt } = require('../utils/crypto');
        const ldapPassword = decrypt(ldap.ldapPassword);

        const args = [
            '-ExecutionPolicy', 'Bypass',
            '-File', scriptPath,
            '-Server', ldap.ldapUrl,
            '-BindDN', ldap.bindDn,
            '-Password', ldapPassword,
            '-SearchBases', searchBasesJson
        ];

        execFile('powershell.exe', args, { maxBuffer: 10 * 1024 * 1024 }, async (error, stdout, stderr) => {
            if (error) {
                const safeMsg = sanitizeError(error.message, ldapPassword);
                const safeStderr = sanitizeError(stderr, ldapPassword);
                logger.error('AD Sync Error:', { error: safeMsg });
                return res.status(500).json({ error: 'Failed to execute AD sync script', details: safeStderr || safeMsg });
            }

            try {
                const adUsers = JSON.parse(stdout);
                if (adUsers.error) {
                    return res.status(500).json({ error: adUsers.error });
                }

                let created = 0;
                let updated = 0;
                let skipped = 0;

                // Filter valid users (must have email, no errors)
                const validUsers = [];
                for (const user of adUsers) {
                    if (user._error) {
                        console.warn('AD Sync Warning:', user._error);
                        continue;
                    }
                    if (!user.email) {
                        skipped++;
                        continue;
                    }
                    validUsers.push(user);
                }

                // Bulk UPSERT all valid users in a single query
                if (validUsers.length > 0) {
                    const values = [];
                    const params = [];
                    validUsers.forEach((user, i) => {
                        const o = i * 7;
                        values.push(`($${o + 1}, $${o + 2}, $${o + 3}, $${o + 4}, $${o + 5}, $${o + 6}, $${o + 7})`);
                        params.push(user.name, user.email, user.phone, user.department, user.position, user.city, user.location);
                    });

                    const { rows } = await query(
                        `INSERT INTO initiators (
                            initiator_name, initiator_email, initiator_phone, initiator_department,
                            initiator_position, initiator_city, initiator_location
                        ) VALUES ${values.join(', ')}
                        ON CONFLICT (initiator_email) WHERE is_deleted = false DO UPDATE SET
                            initiator_name = EXCLUDED.initiator_name,
                            initiator_phone = EXCLUDED.initiator_phone,
                            initiator_department = EXCLUDED.initiator_department,
                            initiator_position = EXCLUDED.initiator_position,
                            initiator_city = EXCLUDED.initiator_city,
                            initiator_location = EXCLUDED.initiator_location
                        RETURNING xmax`,
                        params
                    );

                    // xmax = 0 means a fresh INSERT, xmax > 0 means an UPDATE (conflict)
                    for (const row of rows) {
                        if (parseInt(row.xmax) === 0) created++;
                        else updated++;
                    }
                }

                res.json({ created, updated, skipped });
            } catch (parseError) {
                logger.error('Failed to parse PS output:', { output: sanitizeError(stdout, ldapPassword) });
                res.status(500).json({ error: 'Failed to parse AD sync output' });
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

