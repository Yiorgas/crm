const express = require('express');
const { query } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const logger = require('../config/logger');

const router = express.Router();

router.use(authenticateToken);

router.get('/:targetId', async (req, res) => {
    const { targetId } = req.params;
    const { target_type } = req.query; // Optional filter

    logger.info(`[History] Fetching for targetId: ${targetId}, type: ${target_type}`);

    try {
        let sql = `SELECT hl.*, s.specialist_name 
       FROM history_logs hl
       LEFT JOIN specialists s ON hl.specialist_id = s.id
       WHERE hl.target_id = $1`;

        const params = [targetId];

        if (target_type) {
            sql += ` AND hl.target_type = $2`;
            params.push(target_type);
        }

        sql += ` ORDER BY hl.timestamp DESC`;

        const { rows } = await query(sql, params);
        logger.info(`[History] Found ${rows.length} records.`);
        res.json(rows);
    } catch (err) {
        logger.error('[History] Error:', { error: err.message, targetId });
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    const {
        target_id, target_type, specialist_id, action,
        details, linked_entity_id, linked_entity_type
    } = req.body;

    try {
        const result = await query(
            `INSERT INTO history_logs (
        target_id, target_type, specialist_id, action, 
        details, linked_entity_id, linked_entity_type
      ) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [target_id, target_type, specialist_id, action, details, linked_entity_id, linked_entity_type]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
