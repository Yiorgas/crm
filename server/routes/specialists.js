const express = require('express');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { query } = require('../config/db');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
    try {
        const { rows } = await query('SELECT id, specialist_name, specialist_email, specialist_login, specialist_phone, specialist_role, specialist_status, specialist_last_login_at, specialist_avatar_url, specialist_position FROM specialists WHERE is_deleted = false ORDER BY specialist_name');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', authenticateToken, authorizeRoles(ROLES.ADMIN), async (req, res) => {
    const {
        specialist_name, specialist_email, specialist_login,
        specialist_phone, specialist_password_hash, specialist_role, specialist_status,
        specialist_position, specialist_avatar_url
    } = req.body;

    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(specialist_password_hash || 'pass', 10);

        const result = await query(
            `INSERT INTO specialists (
        specialist_name, specialist_email, specialist_login, 
        specialist_phone, specialist_password_hash, specialist_role, specialist_status,
        specialist_position, specialist_avatar_url, is_deleted
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, false) RETURNING *`,
            [specialist_name, specialist_email, specialist_login, specialist_phone, hashedPassword, specialist_role || 'Специалист', specialist_status || 'Активен', specialist_position, specialist_avatar_url]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const {
        specialist_name, specialist_email, specialist_login,
        specialist_phone, specialist_role, specialist_status,
        specialist_position, specialist_avatar_url, specialist_password_hash
    } = req.body;

    // Security check: Only self-update or Admin
    if (req.user.id !== id && req.user.role !== ROLES.ADMIN) {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }

    try {
        // 1. If avatar is changing, delete old one
        if (specialist_avatar_url) {
            const { rows } = await query('SELECT specialist_avatar_url FROM specialists WHERE id = $1', [id]);
            if (rows.length > 0 && rows[0].specialist_avatar_url && rows[0].specialist_avatar_url !== specialist_avatar_url) {
                const oldFile = rows[0].specialist_avatar_url.split('/').pop();
                // Assuming uploads are served from root/uploads. 
                // We need to resolve path relative to where this script runs or absolute path.
                // server.js was in root, so __dirname was root.
                // Now this file is in server/routes.
                const oldPath = path.resolve(__dirname, '../../uploads', oldFile);
                fs.unlink(oldPath, (err) => { if (err) console.log('Old avatar not deleted or not found'); });
            }
        }

        let queryStr = `UPDATE specialists SET 
        specialist_name = COALESCE($1, specialist_name), 
        specialist_email = COALESCE($2, specialist_email), 
        specialist_login = COALESCE($3, specialist_login), 
        specialist_phone = COALESCE($4, specialist_phone), 
        specialist_role = COALESCE($5, specialist_role), 
        specialist_status = COALESCE($6, specialist_status),
        specialist_position = COALESCE($7, specialist_position),
        specialist_avatar_url = COALESCE($8, specialist_avatar_url)`;

        const params = [specialist_name, specialist_email, specialist_login, specialist_phone, specialist_role, specialist_status, specialist_position, specialist_avatar_url];

        // Handle password update if provided
        if (specialist_password_hash) {
            const hashedPassword = await bcrypt.hash(specialist_password_hash, 10);
            queryStr += `, specialist_password_hash = $${params.length + 1}`;
            params.push(hashedPassword);
        }

        queryStr += ` WHERE id = $${params.length + 1} AND is_deleted = false RETURNING *`;
        params.push(id);

        const result = await query(queryStr, params);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/upload-avatar', authenticateToken, upload.single('file'), async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file' });
    res.json({ url: `/uploads/${file.filename}` });
});

router.delete('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN), async (req, res) => {
    const { id } = req.params;
    try {
        await query('UPDATE specialists SET is_deleted = true WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
