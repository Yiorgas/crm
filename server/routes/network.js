const express = require('express');
const { pool, query } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', async (req, res) => {
    try {
        const nodes = await query('SELECT * FROM network_nodes');
        const links = await query('SELECT * FROM network_links');
        const walls = await query('SELECT * FROM network_walls');
        res.json({
            nodes: nodes.rows,
            links: links.rows,
            walls: walls.rows
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', async (req, res) => {
    const { nodes, links, walls } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Clear existing
        await client.query('DELETE FROM network_links');
        await client.query('DELETE FROM network_walls');
        await client.query('DELETE FROM network_nodes');

        // Insert Nodes
        const nodeMap = {};
        for (const node of nodes) {
            const { id, type, x, y, width, height, label, color, rotation, ip, equipment_id } = node;
            const res = await client.query(
                `INSERT INTO network_nodes (id, type, x, y, width, height, label, color, rotation, ip, equipment_id) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
                [id, type, x, y, width, height, label, color, rotation, ip, equipment_id || null]
            );
            nodeMap[id] = res.rows[0].id;
        }

        // Insert Links
        for (const link of links) {
            const { id, fromNodeId, toNodeId, type, color } = link;
            await client.query(
                `INSERT INTO network_links (id, fromnodeid, tonodeid, type, color) VALUES ($1, $2, $3, $4, $5)`,
                [id, fromNodeId, toNodeId, type || 'copper', color]
            );
        }

        // Insert Walls
        for (const wall of walls) {
            const { id, x1, y1, x2, y2, width, color } = wall;
            await client.query(
                `INSERT INTO network_walls (id, x1, y1, x2, y2, width, color) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [id, x1, y1, x2, y2, width, color]
            );
        }

        await client.query('COMMIT');
        res.json({ success: true });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

module.exports = router;
