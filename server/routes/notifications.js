const express = require('express');
const { query } = require('../config/db');
const logger = require('../config/logger');

const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', async (req, res) => {
    try {
        const { rows } = await query(
            'SELECT * FROM notifications WHERE specialist_id = $1 OR specialist_id IS NULL ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json(rows);
    } catch (err) {
        logger.error('Notifications GET error:', { error: err.message, userId: req.user?.id, stack: err.stack });
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    const { title, message, type, link, specialist_id } = req.body;
    try {
        const result = await query(
            'INSERT INTO notifications (title, message, type, link, specialist_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [title, message, type || 'info', link, specialist_id || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id/read', async (req, res) => {
    const { id } = req.params;
    try {
        await query('UPDATE notifications SET is_read = true WHERE id = $1 AND (specialist_id = $2 OR specialist_id IS NULL)', [id, req.user.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/read-all', async (req, res) => {
    try {
        await query('UPDATE notifications SET is_read = true WHERE specialist_id = $1 OR specialist_id IS NULL', [req.user.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

