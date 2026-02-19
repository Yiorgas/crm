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

        // Ensure undefined optional fields become null for PG query
        const safeInv = equipment_inv_number || null;
        const safeSerial = equipment_serial_number || null; // Though schema says required min(1), let's be safe
        const safeRespId = responsible_id || null;
        const safeCreatorId = created_by_id || null;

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
                [equipment_name, safeInv, safeSerial, type_id, status_id, location_id, safeRespId, safeCreatorId]
            );

            const newAsset = result.rows[0];
            await logHistory(newAsset.id, 'equipment', created_by_id, 'Создание', `Актив "${newAsset.equipment_name}" добавлен в систему.`);

            await client.query('COMMIT');

            // Fetch enriched data for certificate logic
            const enriched = await this.getEquipmentById(newAsset.id);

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

        const safeInv = equipment_inv_number === undefined ? null : equipment_inv_number; // Partial update? need to be careful.
        // Wait, COALESCE($1, name) handles NULL well, but if we WANT to UNSET a value, we pass NULL.
        // But if we want to KEEP existing value, we usually pass undefined in JS logic?
        // NO. COALESCE($1, col) means: if $1 is NULL, use col (keep existing).
        // So if we pass NULL, it keeps existing.
        // Wait. If I want to SET to NULL (e.g. remove responsible person), I need to pass NULL?
        // If I pass NULL to COALESCE($1, col), it returns col.
        // So I CANNOT UNSET a value using COALESCE pattern easily unless I have separate logic?
        // Or COALESCE logic is: UPDATE table SET col = $1 WHERE ... -- this overwrites.
        // Here: equipment_name = COALESCE($1, equipment_name).
        // If $1 is NULL, equipment_name = equipment_name (no change).
        // If $1 is 'new', equipment_name = 'new'.
        // So we CANNOT invalid a text field to NULL with this query.
        // But we CAN update it if we pass a value.
        // If we want to support partial updates where undefined means "no change", we must pass NULL to standard COALESCE.
        // So: undefined -> NULL (no change).
        // value -> value (change).
        // explicit null -> NULL (change to null)? NO. COALESCE(NULL, col) = col.
        // So this query pattern DOES NOT SUPPORT setting to NULL.
        // But for strings/FKs, maybe we want that?
        // For now, let's just avoid the crash. Undefined -> Null.

        // Fix: undefined -> null for PG
        const p_name = equipment_name === undefined ? null : equipment_name;
        const p_inv = equipment_inv_number === undefined ? null : equipment_inv_number;
        const p_serial = equipment_serial_number === undefined ? null : equipment_serial_number;
        const p_type = type_id === undefined ? null : type_id;
        const p_status = status_id === undefined ? null : status_id;
        const p_location = location_id === undefined ? null : location_id;
        const p_resp = responsible_id === undefined ? null : responsible_id;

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
                [p_name, p_inv, p_serial, p_type, p_status, p_location, p_resp, id]
            );

            if (result.rows.length === 0) throw new Error('Equipment not found');
            const updated = result.rows[0];

            await logHistory(id, 'equipment', actorId, 'Изменение', `Данные актива "${updated.equipment_name}" обновлены.`);

            await client.query('COMMIT');

            // Fetch enriched data for certificate logic
            const enriched = await this.getEquipmentById(id);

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
