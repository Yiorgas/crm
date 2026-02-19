const express = require('express');
const { query } = require('../config/db');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.get('/', authenticateToken, authorizeRoles(ROLES.ADMIN), async (req, res) => {
    try {
        const { rows } = await query('SELECT settings FROM system_settings WHERE id = 1');
        res.json(rows[0].settings);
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
    const newSettings = req.body;
    try {
        const result = await query(
            'UPDATE system_settings SET settings = $1, updated_at = CURRENT_TIMESTAMP WHERE id = 1 RETURNING settings',
            [newSettings]
        );
        res.json(result.rows[0].settings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
