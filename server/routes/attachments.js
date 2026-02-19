const express = require('express');
const fs = require('fs');
const path = require('path');
const { query } = require('../config/db');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/upload', upload.single('file'), async (req, res) => {
    const { requestId } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    try {
        const attachmentUrl = `/uploads/${file.filename}`;
        const result = await query(
            'INSERT INTO request_attachments (request_id, attachment_url, attachment_filename) VALUES ($1, $2, $3) RETURNING *',
            [requestId, attachmentUrl, file.originalname]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // 1. Get file path before deleting record
        const { rows } = await query('SELECT attachment_url FROM request_attachments WHERE id = $1', [id]);

        if (rows.length > 0) {
            const fileName = rows[0].attachment_url.split('/').pop();
            const filePath = path.resolve(__dirname, '../../uploads', fileName);

            // 2. Delete from filesystem (async)
            fs.unlink(filePath, (err) => {
                if (err) console.error(`Failed to delete file: ${filePath}`, err);
            });
        }

        // 3. Delete from DB
        await query('DELETE FROM request_attachments WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
