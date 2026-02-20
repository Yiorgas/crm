const express = require('express');
const { execFile } = require('child_process');
const path = require('path');
const { query } = require('../config/db');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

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
                console.error('AD Sync Error:', safeMsg);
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

                for (const user of adUsers) {
                    if (user._error) {
                        console.warn('AD Sync Warning:', user._error);
                        continue;
                    }

                    if (!user.email) {
                        skipped++;
                        continue;
                    }

                    const { rows: existing } = await query('SELECT id FROM initiators WHERE initiator_email = $1 AND is_deleted = false', [user.email]);

                    if (existing.length > 0) {
                        await query(
                            `UPDATE initiators SET 
                initiator_name = $1, initiator_phone = $2, initiator_department = $3, 
                initiator_position = $4, initiator_city = $5, initiator_location = $6
              WHERE id = $7`,
                            [user.name, user.phone, user.department, user.position, user.city, user.location, existing[0].id]
                        );
                        updated++;
                    } else {
                        await query(
                            `INSERT INTO initiators (
                initiator_name, initiator_email, initiator_phone, initiator_department, 
                initiator_position, initiator_city, initiator_location, is_deleted
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, false)`,
                            [user.name, user.email, user.phone, user.department, user.position, user.city, user.location]
                        );
                        created++;
                    }
                }

                res.json({ created, updated, skipped });
            } catch (parseError) {
                console.error('Failed to parse PS output:', sanitizeError(stdout, ldapPassword));
                res.status(500).json({ error: 'Failed to parse AD sync output' });
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

