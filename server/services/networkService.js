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

            // 3. Bulk Upsert Payload Nodes
            if (nodes.length > 0) {
                const values = [];
                const params = [];
                nodes.forEach((node, i) => {
                    const o = i * 16;
                    values.push(`($${o + 1}, $${o + 2}, $${o + 3}, $${o + 4}, $${o + 5}, $${o + 6}, $${o + 7}, $${o + 8}, $${o + 9}, $${o + 10}, $${o + 11}, $${o + 12}, $${o + 13}, $${o + 14}, $${o + 15}, $${o + 16})`);
                    params.push(node.id, node.type, node.x, node.y, node.width, node.height, node.label, node.color, node.rotation, node.ip, node.equipment_id || null, node.category || 'network', node.layer || 'default', node.vlan || null, node.port_count || 0, JSON.stringify(node.ports || {}));
                });
                await client.query(
                    `INSERT INTO network_nodes (id, type, x, y, width, height, label, color, rotation, ip, equipment_id, category, layer, vlan, port_count, ports)
                     VALUES ${values.join(', ')}
                     ON CONFLICT (id) DO UPDATE SET
                        type = EXCLUDED.type, x = EXCLUDED.x, y = EXCLUDED.y,
                        width = EXCLUDED.width, height = EXCLUDED.height,
                        label = EXCLUDED.label, color = EXCLUDED.color,
                        rotation = EXCLUDED.rotation, ip = EXCLUDED.ip,
                        equipment_id = EXCLUDED.equipment_id,
                        category = EXCLUDED.category, layer = EXCLUDED.layer,
                        vlan = EXCLUDED.vlan, port_count = EXCLUDED.port_count,
                        ports = EXCLUDED.ports`,
                    params
                );
            }

            // --- LINKS & WALLS (Refresh Strategy) ---
            await client.query('DELETE FROM network_links');
            await client.query('DELETE FROM network_walls');

            // Bulk INSERT links
            if (links.length > 0) {
                const values = [];
                const params = [];
                links.forEach((link, i) => {
                    const o = i * 9;
                    values.push(`($${o + 1}, $${o + 2}, $${o + 3}, $${o + 4}, $${o + 5}, $${o + 6}, $${o + 7}, $${o + 8}, $${o + 9})`);
                    params.push(link.id, link.fromNodeId, link.toNodeId, link.type || 'copper', link.color, link.from_port_id || '1', link.to_port_id || '1', link.label || null, JSON.stringify(link.waypoints || []));
                });
                await client.query(
                    `INSERT INTO network_links (id, fromnodeid, tonodeid, type, color, from_port_id, to_port_id, label, waypoints) VALUES ${values.join(', ')}`,
                    params
                );
            }

            // Bulk INSERT walls
            if (walls.length > 0) {
                const values = [];
                const params = [];
                walls.forEach((wall, i) => {
                    const o = i * 7;
                    values.push(`($${o + 1}, $${o + 2}, $${o + 3}, $${o + 4}, $${o + 5}, $${o + 6}, $${o + 7})`);
                    params.push(wall.id, wall.x1, wall.y1, wall.x2, wall.y2, wall.width, wall.color);
                });
                await client.query(
                    `INSERT INTO network_walls (id, x1, y1, x2, y2, width, color) VALUES ${values.join(', ')}`,
                    params
                );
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
