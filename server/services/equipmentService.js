const { pool } = require('../config/db');
const { logHistory } = require('../utils/history');

class EquipmentService {
    /**
     * Get all equipment with filters
     */
    async getEquipment(filters) {
        const {
            page = 1, pageSize = 10, type, status,
            location, invNumber, name, responsiblePerson,
            addedDateFrom, addedDateTo, responsibleId
        } = filters;

        const offset = (page - 1) * pageSize;
        const params = [];
        let whereClauses = ['e.is_deleted = false'];

        if (type && type !== 'Все') {
            params.push(type);
            whereClauses.push(`et.name = $${params.length}`);
        }
        if (status && status !== 'Все') {
            params.push(status);
            whereClauses.push(`es.name = $${params.length}`);
        }
        if (location && location !== 'Все') {
            params.push(location);
            whereClauses.push(`l.name = $${params.length}`);
        }
        if (invNumber) {
            params.push(`%${invNumber}%`);
            whereClauses.push(`e.equipment_inv_number ILIKE $${params.length}`);
        }
        if (name) {
            params.push(`%${name}%`);
            whereClauses.push(`e.equipment_name ILIKE $${params.length}`);
        }
        if (responsiblePerson) {
            params.push(`%${responsiblePerson}%`);
            whereClauses.push(`(s.specialist_name ILIKE $${params.length} OR i.initiator_name ILIKE $${params.length})`);
        }
        if (responsibleId) {
            params.push(responsibleId);
            whereClauses.push(`e.responsible_id = $${params.length}`);
        }
        if (addedDateFrom) {
            params.push(addedDateFrom);
            whereClauses.push(`e.equipment_added_at >= $${params.length}`);
        }
        if (addedDateTo) {
            params.push(addedDateTo);
            whereClauses.push(`e.equipment_added_at <= $${params.length}`);
        }

        const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

        const client = await pool.connect();
        try {
            const countResult = await client.query(`
                SELECT COUNT(*) 
                FROM equipment e
                LEFT JOIN equipment_types et ON e.type_id = et.id
                LEFT JOIN equipment_statuses es ON e.status_id = es.id
                LEFT JOIN locations l ON e.location_id = l.id
                LEFT JOIN specialists s ON e.responsible_id = s.id
                LEFT JOIN initiators i ON e.responsible_id = i.id
                ${whereSql}
            `, params);

            const totalCount = parseInt(countResult.rows[0].count);

            const dataParams = [...params, pageSize, offset];
            const rowsResult = await client.query(`
                SELECT 
                    e.*,
                    et.name as type_name, et.color as type_color,
                    es.name as status_name, es.color as status_color,
                    l.name as location_name, l.color as location_color,
                    COALESCE(s.specialist_name, i.initiator_name, 'Склад') as responsible_person_name,
                    creator.specialist_name as creator_name
                FROM equipment e
                LEFT JOIN equipment_types et ON e.type_id = et.id
                LEFT JOIN equipment_statuses es ON e.status_id = es.id
                LEFT JOIN locations l ON e.location_id = l.id
                LEFT JOIN specialists s ON e.responsible_id = s.id
                LEFT JOIN initiators i ON e.responsible_id = i.id
                LEFT JOIN specialists creator ON e.created_by_id = creator.id
                ${whereSql}
                ORDER BY e.equipment_added_at DESC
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
     * Get equipment by ID
     */
    async getEquipmentById(id) {
        const { rows } = await pool.query(`
            SELECT e.*, et.name as type_name, et.color as type_color, 
                   es.name as status_name, es.color as status_color,
                   l.name as location_name, l.color as location_color,
                   COALESCE(s.specialist_name, i.initiator_name, 'Склад') as responsible_person_name
            FROM equipment e
            LEFT JOIN equipment_types et ON e.type_id = et.id
            LEFT JOIN equipment_statuses es ON e.status_id = es.id
            LEFT JOIN locations l ON e.location_id = l.id
            LEFT JOIN specialists s ON e.responsible_id = s.id
            LEFT JOIN initiators i ON e.responsible_id = i.id
            WHERE e.id = $1 AND e.is_deleted = false
        `, [id]);
        return rows[0];
    }

    /**
     * Create equipment
     */
    async createEquipment(data, actorId) {
        const {
            equipment_name, equipment_inv_number, equipment_serial_number,
            type_id, status_id, location_id, responsible_id, created_by_id
        } = data;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            if (equipment_inv_number) {
                const { rows: invExists } = await client.query('SELECT id FROM equipment WHERE equipment_inv_number = $1 AND is_deleted = false', [equipment_inv_number]);
                if (invExists.length > 0) throw new Error('Инвентарный номер уже существует');
            }
            if (equipment_serial_number) {
                const { rows: serialExists } = await client.query('SELECT id FROM equipment WHERE equipment_serial_number = $1 AND is_deleted = false', [equipment_serial_number]);
                if (serialExists.length > 0) throw new Error('Серийный номер уже существует');
            }

            const result = await client.query(
                `INSERT INTO equipment (
                    equipment_name, equipment_inv_number, equipment_serial_number, 
                    type_id, status_id, location_id, responsible_id, created_by_id, is_deleted
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false) RETURNING *`,
                [equipment_name, equipment_inv_number, equipment_serial_number, type_id, status_id, location_id, responsible_id, created_by_id]
            );

            const newAsset = result.rows[0];
            await logHistory(newAsset.id, 'equipment', created_by_id, 'Создание', `Актив "${newAsset.equipment_name}" добавлен в систему.`);

            // Fetch enriched data for certificate logic
            const enriched = await this.getEquipmentById(newAsset.id);

            await client.query('COMMIT');
            return enriched;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    /**
     * Update equipment
     */
    async updateEquipment(id, data, actorId) {
        const {
            equipment_name, equipment_inv_number, equipment_serial_number,
            type_id, status_id, location_id, responsible_id
        } = data;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            if (equipment_inv_number) {
                const { rows: invExists } = await client.query('SELECT id FROM equipment WHERE equipment_inv_number = $1 AND id != $2 AND is_deleted = false', [equipment_inv_number, id]);
                if (invExists.length > 0) throw new Error('Инвентарный номер уже существует');
            }
            if (equipment_serial_number) {
                const { rows: serialExists } = await client.query('SELECT id FROM equipment WHERE equipment_serial_number = $1 AND id != $2 AND is_deleted = false', [equipment_serial_number, id]);
                if (serialExists.length > 0) throw new Error('Серийный номер уже существует');
            }

            const result = await client.query(
                `UPDATE equipment SET 
                    equipment_name = COALESCE($1, equipment_name), 
                    equipment_inv_number = COALESCE($2, equipment_inv_number), 
                    equipment_serial_number = COALESCE($3, equipment_serial_number), 
                    type_id = COALESCE($4, type_id), 
                    status_id = COALESCE($5, status_id), 
                    location_id = COALESCE($6, location_id), 
                    responsible_id = COALESCE($7, responsible_id)
                WHERE id = $8 AND is_deleted = false RETURNING *`,
                [equipment_name, equipment_inv_number, equipment_serial_number, type_id, status_id, location_id, responsible_id, id]
            );

            if (result.rows.length === 0) throw new Error('Equipment not found');
            const updated = result.rows[0];

            await logHistory(id, 'equipment', actorId, 'Изменение', `Данные актива "${updated.equipment_name}" обновлены.`);

            // Fetch enriched data for certificate logic
            const enriched = await this.getEquipmentById(id);

            await client.query('COMMIT');
            return enriched;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    /**
     * Delete equipment
     */
    async deleteEquipment(id) {
        await pool.query('UPDATE equipment SET is_deleted = true WHERE id = $1', [id]);
        return { success: true };
    }

    /**
     * Bulk Status Update
     */
    async bulkStatusUpdate(ids, statusId) {
        const result = await pool.query(
            `UPDATE equipment 
             SET status_id = $1, equipment_updated_at = CURRENT_TIMESTAMP 
             WHERE id = ANY($2) RETURNING id`,
            [statusId, ids]
        );
        return { success: true, count: result.rowCount };
    }
}

module.exports = new EquipmentService();
