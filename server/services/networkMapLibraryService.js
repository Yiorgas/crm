const { pool } = require('../config/db');
const logger = require('../config/logger');

class NetworkMapLibraryService {
    // ========================
    // CATEGORIES
    // ========================

    async getCategories() {
        const { rows } = await pool.query(
            'SELECT * FROM network_map_categories ORDER BY sort_order, name'
        );
        return rows;
    }

    async getCategoryById(id) {
        const { rows } = await pool.query(
            'SELECT * FROM network_map_categories WHERE id = $1',
            [id]
        );
        return rows[0] || null;
    }

    async createCategory({ name, slug, icon }) {
        const { rows } = await pool.query(
            `INSERT INTO network_map_categories (name, slug, icon, is_system, sort_order)
             VALUES ($1, $2, $3, false, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM network_map_categories))
             RETURNING *`,
            [name, slug, icon || 'FolderIcon']
        );
        return rows[0];
    }

    async updateCategory(id, { name, icon }) {
        const { rows } = await pool.query(
            `UPDATE network_map_categories
             SET name = COALESCE($2, name), icon = COALESCE($3, icon)
             WHERE id = $1 AND is_system = false
             RETURNING *`,
            [id, name, icon]
        );
        return rows[0] || null;
    }

    async deleteCategory(id) {
        // Prevent deletion of system categories
        const { rowCount } = await pool.query(
            'DELETE FROM network_map_categories WHERE id = $1 AND is_system = false',
            [id]
        );
        return rowCount > 0;
    }

    // ========================
    // ELEMENTS
    // ========================

    async getElementsByCategory(categoryId) {
        let query = 'SELECT e.*, c.slug as category_slug FROM network_map_elements e JOIN network_map_categories c ON e.category_id = c.id';
        const params = [];

        if (categoryId) {
            query += ' WHERE e.category_id = $1';
            params.push(categoryId);
        }

        query += ' ORDER BY e.sort_order, e.label';

        const { rows } = await pool.query(query, params);
        return rows;
    }

    async getAllElements() {
        const { rows } = await pool.query(
            `SELECT e.*, c.slug as category_slug
             FROM network_map_elements e
             JOIN network_map_categories c ON e.category_id = c.id
             ORDER BY c.sort_order, e.sort_order, e.label`
        );
        return rows;
    }

    async createElement({ category_id, type_key, label, icon, custom_icon_url, has_ports, default_width, default_height }) {
        const { rows } = await pool.query(
            `INSERT INTO network_map_elements (category_id, type_key, label, icon, custom_icon_url, has_ports, default_width, default_height, is_system, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false,
                     (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM network_map_elements WHERE category_id = $1))
             RETURNING *`,
            [category_id, type_key, label, icon || null, custom_icon_url || null, has_ports || false, default_width || 60, default_height || 60]
        );
        return rows[0];
    }

    async updateElement(id, updates) {
        const { label, icon, custom_icon_url, has_ports, default_width, default_height } = updates;
        const { rows } = await pool.query(
            `UPDATE network_map_elements
             SET label = COALESCE($2, label),
                 icon = COALESCE($3, icon),
                 custom_icon_url = COALESCE($4, custom_icon_url),
                 has_ports = COALESCE($5, has_ports),
                 default_width = COALESCE($6, default_width),
                 default_height = COALESCE($7, default_height)
             WHERE id = $1
             RETURNING *`,
            [id, label, icon, custom_icon_url, has_ports, default_width, default_height]
        );
        return rows[0] || null;
    }

    async deleteElement(id) {
        const { rowCount } = await pool.query(
            'DELETE FROM network_map_elements WHERE id = $1 AND is_system = false',
            [id]
        );
        return rowCount > 0;
    }
}

module.exports = new NetworkMapLibraryService();
