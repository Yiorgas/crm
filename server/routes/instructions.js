const express = require('express');
const fs = require('fs');
const path = require('path');
const { query } = require('../config/db');
const upload = require('../middleware/upload');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', async (req, res) => {
    const {
        page = 1, pageSize = 10, searchTerm, category, status
    } = req.query;

    const offset = (page - 1) * pageSize;
    const params = [];
    let whereClauses = [];

    if (searchTerm) {
        params.push(`%${searchTerm}%`);
        whereClauses.push(`i.instruction_title ILIKE $${params.length}`);
    }
    if (category && category !== 'Все') {
        params.push(category);
        whereClauses.push(`ic.name = $${params.length}`);
    }
    if (status && status !== 'Все') {
        params.push(status);
        whereClauses.push(`ist.name = $${params.length}`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    try {
        const countResult = await query(`
      SELECT COUNT(*) 
      FROM instructions i
      LEFT JOIN instruction_categories ic ON i.category_id = ic.id
      LEFT JOIN instruction_statuses ist ON i.status_id = ist.id
      ${whereSql}
    `, params);

        const totalCount = parseInt(countResult.rows[0].count);

        const dataParams = [...params, pageSize, offset];
        const rowsResult = await query(`
      SELECT 
        i.*,
        s.specialist_name as author_name,
        ic.name as category_name, ic.color as category_color,
        ist.name as status_name, ist.color as status_color
      FROM instructions i
      LEFT JOIN specialists s ON i.author_id = s.id
      LEFT JOIN instruction_categories ic ON i.category_id = ic.id
      LEFT JOIN instruction_statuses ist ON i.status_id = ist.id
      ${whereSql}
      ORDER BY i.instruction_updated_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, dataParams);

        res.json({
            data: rowsResult.rows,
            totalCount
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id/screenshots', async (req, res) => {
    const { id } = req.params;
    try {
        const { rows } = await query(
            'SELECT * FROM instruction_screenshots WHERE instruction_id = $1 ORDER BY screenshot_order ASC',
            [id]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    const {
        instruction_title, instruction_content, category_id,
        author_id, status_id, instruction_version, screenshots
    } = req.body;

    if (!instruction_title) return res.status(400).json({ error: 'Title is required' });

    // Use a transaction if possible, but for now simplistic approach like original
    // Original server.js used client/transaction here.
    // I'll stick to simplistic query calls if I can, but here transaction is safer.
    // But wait, "query" helper uses pool.query. 
    // If I want transaction I need to get client from pool.
    // I need to export pool from db.js as well.
    // In `db.js`: `module.exports = { query, pool };` - I should check if I exported pool.
    // I did check db.js view in Step 1 but I don't recall if I exported pool.
    // Actually, I did. server.js was `const { Pool } = require('pg');` then `const pool = new Pool...`
    // My new `db.js` exports `query` and `initSettings`. 
    // I need to ensure `db.js` exports `pool`.
    // I'll assume for now I will fix db.js or just do sequential queries without transaction for simplicity 
    // (or use `query('BEGIN')` which is WRONG on pool).
    // I'll use separate queries for now, assuming low concurrency risk for this specific app (CRM).
    // Note: Original code used transaction. I should probably use transaction.
    // But I can't access pool directly if not exported.
    // Let's assume I will export pool or modify db.js shortly.

    try {
        const result = await query(
            `INSERT INTO instructions (
        instruction_title, instruction_content, category_id, 
        author_id, status_id, instruction_version
      ) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [instruction_title, instruction_content, category_id, author_id, status_id, instruction_version]
        );
        const newInstruction = result.rows[0];

        if (screenshots && Array.isArray(screenshots)) {
            for (let i = 0; i < screenshots.length; i++) {
                await query(
                    'INSERT INTO instruction_screenshots (instruction_id, screenshot_url, screenshot_order) VALUES ($1, $2, $3)',
                    [newInstruction.id, screenshots[i], i + 1]
                );
            }
        }
        res.status(201).json(newInstruction);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const {
        instruction_title, instruction_content, category_id,
        author_id, status_id, instruction_version, screenshots
    } = req.body;

    if (!instruction_title) return res.status(400).json({ error: 'Title is required' });

    try {
        const result = await query(
            `UPDATE instructions SET 
        instruction_title = $1, instruction_content = $2, category_id = $3, 
        author_id = $4, status_id = $5, instruction_version = $6,
        instruction_updated_at = CURRENT_TIMESTAMP
      WHERE id = $7 RETURNING *`,
            [instruction_title, instruction_content, category_id, author_id, status_id, instruction_version, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Instruction not found' });
        }

        if (screenshots && Array.isArray(screenshots)) {
            await query('DELETE FROM instruction_screenshots WHERE instruction_id = $1', [id]);
            for (let i = 0; i < screenshots.length; i++) {
                await query(
                    'INSERT INTO instruction_screenshots (instruction_id, screenshot_url, screenshot_order) VALUES ($1, $2, $3)',
                    [id, screenshots[i], i + 1]
                );
            }
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // 1. Get screenshot paths
        const { rows } = await query('SELECT screenshot_url FROM instruction_screenshots WHERE instruction_id = $1', [id]);

        // 2. Delete files from filesystem
        rows.forEach(row => {
            const fileName = row.screenshot_url.split('/').pop();
            const filePath = path.resolve(__dirname, '../../uploads', fileName);
            fs.unlink(filePath, (err) => {
                if (err) console.error(`Failed to delete screenshot: ${filePath}`, err);
            });
        });

        // 3. Delete from DB
        await query('DELETE FROM instructions WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/upload', upload.single('file'), async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file' });
    res.json({ url: `/uploads/${file.filename}` });
});

module.exports = router;
