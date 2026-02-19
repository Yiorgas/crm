const express = require('express');
const { query } = require('../config/db');

const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', async (req, res) => {
    try {
        const { rows } = await query('SELECT * FROM notifications ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    const { title, message, type, link } = req.body;
    try {
        const result = await query(
            'INSERT INTO notifications (title, message, type, link) VALUES ($1, $2, $3, $4) RETURNING *',
            [title, message, type || 'info', link]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id/read', async (req, res) => {
    const { id } = req.params;
    try {
        await query('UPDATE notifications SET is_read = true WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/read-all', async (req, res) => {
    try {
        await query('UPDATE notifications SET is_read = true');
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
