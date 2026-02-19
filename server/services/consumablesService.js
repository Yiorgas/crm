const { pool } = require('../config/db');
const { logHistory } = require('../utils/history');

class ConsumablesService {
    /**
     * Get all consumables with filters
     */
    async getConsumables(filters) {
        const {
            page = 1, pageSize = 10, name, type,
            quantity, unit, minStock, location, status,
            lastUpdateFrom, lastUpdateTo
        } = filters;

        const offset = (page - 1) * pageSize;
        const params = [];
        let whereClauses = ['c.is_deleted = false'];

        if (name) {
            params.push(`%${name}%`);
            whereClauses.push(`c.consumable_name ILIKE $${params.length}`);
        }
        if (type && type !== 'Все') {
            params.push(type);
            whereClauses.push(`ct.name = $${params.length}`);
        }
        if (quantity) {
            params.push(quantity);
            whereClauses.push(`c.consumable_quantity = $${params.length}`);
        }
        if (unit && unit !== 'Все') {
            params.push(unit);
            whereClauses.push(`c.consumable_unit = $${params.length}`);
        }
        if (minStock) {
            params.push(minStock);
            whereClauses.push(`c.consumable_min_stock = $${params.length}`);
        }
        if (location && location !== 'Все') {
            params.push(location);
            whereClauses.push(`l.name = $${params.length}`);
        }
        if (status && status !== 'Все') {
            params.push(status);
            whereClauses.push(`c.consumable_status = $${params.length}`);
        }
        if (lastUpdateFrom) {
            params.push(lastUpdateFrom);
            whereClauses.push(`c.consumable_last_update_at >= $${params.length}`);
        }
        if (lastUpdateTo) {
            params.push(lastUpdateTo);
            whereClauses.push(`c.consumable_last_update_at <= $${params.length}`);
        }

        const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

        const client = await pool.connect();
        try {
            const countResult = await client.query(`
                SELECT COUNT(*) 
                FROM consumables c
                LEFT JOIN consumable_types ct ON c.type_id = ct.id
                LEFT JOIN locations l ON c.location_id = l.id
                ${whereSql}
            `, params);

            const totalCount = parseInt(countResult.rows[0].count);

            const dataParams = [...params, pageSize, offset];
            const rowsResult = await client.query(`
                SELECT 
                    c.*,
                    ct.name as type_name, ct.color as type_color,
                    l.name as location_name, l.color as location_color
                FROM consumables c
                LEFT JOIN consumable_types ct ON c.type_id = ct.id
                LEFT JOIN locations l ON c.location_id = l.id
                ${whereSql}
                ORDER BY c.consumable_name ASC
                LIMIT $${params.length + 1} OFFSET $${params.length + 2}
            `, dataParams);

            return {
                data: rowsResult.rows,
                totalCount
            };
        } finally {
            client.release();
        }
    }

    /**
     * Get consumable by ID
     */
    async getConsumableById(id) {
        const { rows } = await pool.query(`
            SELECT c.*, ct.name as type_name, ct.color as type_color, 
                   l.name as location_name, l.color as location_color,
                   cs.color as consumable_status_color
            FROM consumables c
            LEFT JOIN consumable_types ct ON c.type_id = ct.id
            LEFT JOIN locations l ON c.location_id = l.id
            LEFT JOIN consumable_statuses cs ON c.consumable_status::text = cs.name
            WHERE c.id = $1 AND c.is_deleted = false
        `, [id]);

        return rows[0];
    }

    /**
     * Create a new consumable
     */
    async createConsumable(data, actorId) {
        const {
            consumable_name, consumable_quantity, consumable_unit,
            consumable_min_stock, consumable_status, type_id, location_id
        } = data;

        const safeStatus = consumable_status === undefined ? null : consumable_status;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Validations
            const { rows: existing } = await client.query(
                'SELECT id FROM consumables WHERE consumable_name = $1 AND is_deleted = false',
                [consumable_name]
            );
            if (existing.length > 0) {
                throw new Error('Расходник с таким наименованием уже существует');
            }

            if (type_id) {
                const { rows: typeExists } = await client.query('SELECT id FROM consumable_types WHERE id = $1', [type_id]);
                if (typeExists.length === 0) throw new Error('Указанный тип не существует');
            }

            if (location_id) {
                const { rows: locExists } = await client.query('SELECT id FROM locations WHERE id = $1', [location_id]);
                if (locExists.length === 0) throw new Error('Указанное местоположение не существует');
            }

            const result = await client.query(
                `INSERT INTO consumables (
                    consumable_name, consumable_quantity, consumable_unit, 
                    consumable_min_stock, consumable_status, type_id, location_id, is_deleted
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, false) RETURNING *`,
                [consumable_name, consumable_quantity, consumable_unit, consumable_min_stock, safeStatus, type_id, location_id]
            );

            const newConsumable = result.rows[0];
            await logHistory(newConsumable.id, 'consumable', actorId, 'Создание', `Расходник "${newConsumable.consumable_name}" добавлен.`);

            await client.query('COMMIT');
            return newConsumable;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    /**
     * Update consumable
     */
    async updateConsumable(id, data, actorId) {
        const {
            consumable_name, consumable_quantity, consumable_unit,
            consumable_min_stock, consumable_status, type_id, location_id
        } = data;

        const p_name = consumable_name === undefined ? null : consumable_name;
        const p_qty = consumable_quantity === undefined ? null : consumable_quantity;
        const p_unit = consumable_unit === undefined ? null : consumable_unit;
        const p_stock = consumable_min_stock === undefined ? null : consumable_min_stock;
        const p_status = consumable_status === undefined ? null : consumable_status;
        const p_type = type_id === undefined ? null : type_id;
        const p_loc = location_id === undefined ? null : location_id;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            if (consumable_name) {
                const { rows: existing } = await client.query(
                    'SELECT id FROM consumables WHERE consumable_name = $1 AND id != $2 AND is_deleted = false',
                    [consumable_name, id]
                );
                if (existing.length > 0) {
                    throw new Error('Расходник с таким наименованием уже существует');
                }
            }

            const result = await client.query(
                `UPDATE consumables SET 
                    consumable_name = COALESCE($1, consumable_name), 
                    consumable_quantity = COALESCE($2, consumable_quantity), 
                    consumable_unit = COALESCE($3, consumable_unit), 
                    consumable_min_stock = COALESCE($4, consumable_min_stock), 
                    consumable_status = COALESCE($5, consumable_status), 
                    type_id = COALESCE($6, type_id), 
                    location_id = COALESCE($7, location_id),
                    consumable_last_update_at = CURRENT_TIMESTAMP
                WHERE id = $8 AND is_deleted = false RETURNING *`,
                [p_name, p_qty, p_unit, p_stock, p_status, p_type, p_loc, id]
            );

            if (result.rows.length === 0) throw new Error('Consumable not found');
            const updated = result.rows[0];

            await logHistory(id, 'consumable', actorId, 'Изменение', `Данные расходника "${updated.consumable_name}" обновлены.`);

            await client.query('COMMIT');
            return updated;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    /**
     * Delete consumable
     */
    async deleteConsumable(id) {
        await pool.query('UPDATE consumables SET is_deleted = true WHERE id = $1', [id]);
        return { success: true };
    }

    /**
     * Bulk Status Update
     */
    async bulkStatusUpdate(ids, status) {
        const result = await pool.query(
            `UPDATE consumables 
             SET consumable_status = $1, consumable_last_update_at = CURRENT_TIMESTAMP 
             WHERE id = ANY($2) RETURNING id`,
            [status, ids]
        );
        return { success: true, count: result.rowCount };
    }
}

module.exports = new ConsumablesService();
