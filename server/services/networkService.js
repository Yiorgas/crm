const { pool } = require('../config/db');

class NetworkService {
    /**
     * Get the full network map
     */
    async getMap() {
        // Parallel queries for performance
        const client = await pool.connect();
        try {
            const [nodesRes, linksRes, wallsRes] = await Promise.all([
                client.query('SELECT * FROM network_nodes'),
                client.query('SELECT * FROM network_links'),
                client.query('SELECT * FROM network_walls')
            ]);

            return {
                nodes: nodesRes.rows,
                links: linksRes.rows,
                walls: wallsRes.rows
            };
        } finally {
            client.release();
        }
    }

    /**
     * Save the network map with incremental updates
     * @param {Object} data { nodes, links, walls }
     */
    async saveMap(data) {
        const { nodes = [], links = [], walls = [] } = data;
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // --- NODES (Smart Sync) ---

            // 1. Get existing node IDs
            const { rows: existingNodes } = await client.query('SELECT id FROM network_nodes');
            const existingNodeIds = new Set(existingNodes.map(n => n.id));
            const payloadNodeIds = new Set(nodes.map(n => n.id));

            // 2. Identify and Delete removed nodes
            const toDeleteNodes = [...existingNodeIds].filter(id => !payloadNodeIds.has(id));
            if (toDeleteNodes.length > 0) {
                await client.query('DELETE FROM network_nodes WHERE id = ANY($1)', [toDeleteNodes]);
            }

            // 3. Upsert Payload Nodes
            for (const node of nodes) {
                const {
                    id, type, x, y, width, height, label, color, rotation, ip, equipment_id
                } = node;

                // Use UPSERT (INSERT ... ON CONFLICT DO UPDATE)
                await client.query(
                    `INSERT INTO network_nodes (id, type, x, y, width, height, label, color, rotation, ip, equipment_id)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                     ON CONFLICT (id) DO UPDATE SET
                        type = EXCLUDED.type,
                        x = EXCLUDED.x,
                        y = EXCLUDED.y,
                        width = EXCLUDED.width,
                        height = EXCLUDED.height,
                        label = EXCLUDED.label,
                        color = EXCLUDED.color,
                        rotation = EXCLUDED.rotation,
                        ip = EXCLUDED.ip,
                        equipment_id = EXCLUDED.equipment_id`,
                    [id, type, x, y, width, height, label, color, rotation, ip, equipment_id || null]
                );
            }

            // --- LINKS & WALLS (Refresh Strategy) ---
            // For links and walls, "Delete All + Insert" is acceptable as they are lightweight 
            // and depend on proper From/To node existence.
            // Since we handled Node deletions/upserts first, valid Nodes exist.

            await client.query('DELETE FROM network_links');
            await client.query('DELETE FROM network_walls');

            if (links.length > 0) {
                for (const link of links) {
                    const { id, fromNodeId, toNodeId, type, color } = link;
                    // Ensure Referenced Nodes Exist (sanity check mostly, enabled by FK refs usually)
                    await client.query(
                        `INSERT INTO network_links (id, fromnodeid, tonodeid, type, color) VALUES ($1, $2, $3, $4, $5)`,
                        [id, fromNodeId, toNodeId, type || 'copper', color]
                    );
                }
            }

            if (walls.length > 0) {
                for (const wall of walls) {
                    const { id, x1, y1, x2, y2, width, color } = wall;
                    await client.query(
                        `INSERT INTO network_walls (id, x1, y1, x2, y2, width, color) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                        [id, x1, y1, x2, y2, width, color]
                    );
                }
            }

            await client.query('COMMIT');
            return { success: true };

        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }
}

module.exports = new NetworkService();
