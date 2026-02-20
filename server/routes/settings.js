const express = require('express');
const { query } = require('../config/db');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { ROLES } = require('../config/constants');
const { z } = require('zod');

const router = express.Router();

// Zod schema for system settings validation
// Permissive: the frontend sends the full settings object (read-modify-write pattern)
// We validate it's a proper object with expected top-level keys but allow all nested content
const settingsSchema = z.object({
    guestVisibility: z.record(z.unknown()).optional(),
    branding: z.record(z.unknown()).optional(),
    ldap: z.record(z.unknown()).optional(),
    smtp: z.record(z.unknown()).optional(),
    notifications: z.record(z.unknown()).optional(),
}).passthrough();

const { encrypt } = require('../utils/crypto');

router.get('/', authenticateToken, authorizeRoles(ROLES.ADMIN), async (req, res) => {
    try {
        const { rows } = await query('SELECT settings FROM system_settings WHERE id = 1');
        const settings = rows[0].settings;

        // Mask passwords before sending to frontend
        if (settings.ldap && settings.ldap.ldapPassword) {
            settings.ldap.ldapPassword = '********';
        }
        if (settings.smtp && settings.smtp.smtpPassword) {
            settings.smtp.smtpPassword = '********';
        }

        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/public', async (req, res) => {
    try {
        const { rows } = await query('SELECT settings FROM system_settings WHERE id = 1');
        const allSettings = rows[0].settings;

        // Only return safe, non-sensitive fields
        res.json({
            guestVisibility: allSettings.guestVisibility || {},
            companyName: allSettings.branding?.companyName || 'Volmax Group',
            companyLogo: allSettings.branding?.companyLogo || null
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/', authenticateToken, authorizeRoles(ROLES.ADMIN), async (req, res) => {
    // Validate settings structure
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
        const logger = require('../config/logger');
        logger.error('Settings validation failed:', { errors: parsed.error.errors, bodyKeys: Object.keys(req.body) });
        return res.status(400).json({ error: 'Invalid settings structure', details: parsed.error.errors });
    }

    try {
        // Fetch current settings to keep existing passwords if masked value '********' is sent
        const { rows } = await query('SELECT settings FROM system_settings WHERE id = 1');
        const currentSettings = rows[0].settings;
        const newSettings = parsed.data;

        // Handle LDAP Password encryption
        if (newSettings.ldap) {
            if (newSettings.ldap.ldapPassword === '********') {
                newSettings.ldap.ldapPassword = currentSettings.ldap?.ldapPassword || '';
            } else if (newSettings.ldap.ldapPassword) {
                newSettings.ldap.ldapPassword = encrypt(newSettings.ldap.ldapPassword);
            }
        }

        // Handle SMTP Password encryption
        if (newSettings.smtp) {
            if (newSettings.smtp.smtpPassword === '********') {
                newSettings.smtp.smtpPassword = currentSettings.smtp?.smtpPassword || '';
            } else if (newSettings.smtp.smtpPassword) {
                newSettings.smtp.smtpPassword = encrypt(newSettings.smtp.smtpPassword);
            }
        }

        const result = await query(
            'UPDATE system_settings SET settings = $1, updated_at = CURRENT_TIMESTAMP WHERE id = 1 RETURNING settings',
            [newSettings]
        );

        const updatedSettings = result.rows[0].settings;
        if (updatedSettings.ldap && updatedSettings.ldap.ldapPassword) updatedSettings.ldap.ldapPassword = '********';
        if (updatedSettings.smtp && updatedSettings.smtp.smtpPassword) updatedSettings.smtp.smtpPassword = '********';

        res.json(updatedSettings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

