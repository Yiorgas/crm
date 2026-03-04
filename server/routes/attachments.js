const express = require('express');
const fs = require('fs');
const path = require('path');
const { query } = require('../config/db');
const upload = require('../middleware/upload');
const { authenticateToken } = require('../middleware/auth');
const logger = require('../config/logger');

const router = express.Router();

router.use(authenticateToken);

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
            const fileName = path.basename(rows[0].attachment_url); // path.basename is safe against traversal
            const uploadsDir = path.resolve(__dirname, '../../uploads');
            const filePath = path.resolve(uploadsDir, fileName);

            // Prevent path traversal: ensure resolved path stays within uploads
            if (!filePath.startsWith(uploadsDir)) {
                return res.status(400).json({ error: 'Invalid file path' });
            }

            // Delete from filesystem (async)
            fs.unlink(filePath, (err) => {
                if (err && err.code !== 'ENOENT') logger.error(`Failed to delete file: ${filePath}`, { error: err.message });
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
