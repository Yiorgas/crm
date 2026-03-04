const express = require('express');
const { query } = require('../config/db');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { ROLES } = require('../config/constants');
const crypto = require('crypto');
const logger = require('../config/logger');

const router = express.Router();

router.use(authenticateToken);

const DIRECTORY_TABLES = [
    'request_categories', 'request_statuses', 'request_priorities',
    'equipment_types', 'equipment_statuses', 'locations',
    'consumable_types', 'consumable_statuses', 'instruction_categories',
    'instruction_statuses', 'maintenance_categories', 'network_map_categories'
];

router.get('/', async (req, res) => {
    try {
        const entries = await Promise.all(
            DIRECTORY_TABLES.map(async (table) => {
                const { rows } = await query(`SELECT * FROM ${table} ORDER BY name`);
                const key = table.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
                return [key, rows];
            })
        );
        res.json(Object.fromEntries(entries));
    } catch (err) {
        logger.error('[Directories] Error:', { error: err.message });
        res.status(500).json({ error: 'Failed to fetch directories' });
    }
});

router.get('/:table', async (req, res) => {
    const { table } = req.params;
    if (!DIRECTORY_TABLES.includes(table)) {
        return res.status(400).json({ error: 'Invalid directory table' });
    }
    try {
        const { rows } = await query(`SELECT * FROM ${table} ORDER BY name`);
        res.json(rows);
    } catch (err) {
        logger.error('[Directories] Error:', { error: err.message });
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/:table', authenticateToken, authorizeRoles(ROLES.ADMIN), async (req, res) => {
    const { table } = req.params;
    const { name, color } = req.body;
    if (!DIRECTORY_TABLES.includes(table)) return res.status(400).json({ error: 'Invalid table' });

    try {
        let result;
        if (table === 'network_map_categories') {
            const slug = `category_${crypto.randomBytes(4).toString('hex')}`;
            result = await query(
                `INSERT INTO ${table} (name, color, slug) VALUES ($1, $2, $3) RETURNING *`,
                [name, color, slug]
            );
        } else {
            result = await query(
                `INSERT INTO ${table} (name, color) VALUES ($1, $2) RETURNING *`,
                [name, color]
            );
        }
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:table/:id', authenticateToken, authorizeRoles(ROLES.ADMIN), async (req, res) => {
    const { table, id } = req.params;
    const { name, color } = req.body;
    if (!DIRECTORY_TABLES.includes(table)) return res.status(400).json({ error: 'Invalid table' });

    try {
        const result = await query(
            `UPDATE ${table} SET name = COALESCE($1, name), color = COALESCE($2, color) WHERE id = $3 RETURNING *`,
            [name, color, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:table/:id', authenticateToken, authorizeRoles(ROLES.ADMIN), async (req, res) => {
    const { table, id } = req.params;
    if (!DIRECTORY_TABLES.includes(table)) return res.status(400).json({ error: 'Invalid table' });

    try {
        if (table === 'network_map_categories') {
            const { rows } = await query(`SELECT is_system FROM ${table} WHERE id = $1`, [id]);
            if (rows.length && rows[0].is_system) {
                return res.status(403).json({ error: 'Cannot delete system categories' });
            }
        }
        await query(`DELETE FROM ${table} WHERE id = $1`, [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: "Cannot delete item: it might be in use." });
    }
});

module.exports = router;
