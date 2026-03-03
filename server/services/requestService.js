const { pool } = require('../config/db');
const { logHistory } = require('../utils/history');
const { emitEvent } = require('../utils/socket');

class RequestService {
    /**
     * Create a new request
     */
    async createRequest(data) {
        const {
            request_theme, request_description,
            initiator_id, specialist_id, category_id, priority_id, status_id,
            consumables
        } = data;

        const safeDesc = request_description === undefined ? null : request_description;
        const safeSpecId = specialist_id === undefined ? null : specialist_id;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const year = new Date().getFullYear();
            const prefix = `${year}-`;
            const maxRes = await client.query(
                `SELECT request_number FROM requests 
                 WHERE request_number LIKE $1 
                 ORDER BY request_number DESC LIMIT 1`,
                [`${prefix}%`]
            );
            let nextNum = 1;
            if (maxRes.rows.length > 0) {
                const lastNum = parseInt(maxRes.rows[0].request_number.replace(prefix, ''), 10);
                nextNum = (isNaN(lastNum) ? 0 : lastNum) + 1;
            }
            const request_number = `${prefix}${String(nextNum).padStart(3, '0')}`;

            const result = await client.query(
                `INSERT INTO requests (
                request_number, request_theme, request_description, 
                initiator_id, specialist_id, category_id, priority_id, status_id, is_deleted
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false) RETURNING *`,
                [request_number, request_theme, safeDesc, initiator_id, safeSpecId, category_id, priority_id, status_id]
            );

            const newRequest = result.rows[0];
            await this._syncConsumables(client, newRequest.id, consumables);
            await logHistory(newRequest.id, 'request', specialist_id, 'Создание', `Заявка "${newRequest.request_theme}" создана.`);

            // Persist notification to Database
            await client.query(
                `INSERT INTO notifications (title, message, type, specialist_id) VALUES ($1, $2, $3, $4)`,
                ['Новая заявка', `Новая заявка №${request_number}: ${request_theme}`, 'info', safeSpecId]
            );

            await client.query('COMMIT');

            // Notify Admins & Specialists
            emitEvent('request_created', newRequest);

            return newRequest;

        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    /**
     * Update an existing request
     */
    async updateRequest(id, data) {
        let {
            request_theme, request_description, initiator_id, specialist_id,
            category_id, priority_id, status_id, request_closed_at, consumables
        } = data;

        const p_theme = request_theme === undefined ? null : request_theme;
        const p_desc = request_description === undefined ? null : request_description;
        const p_init = initiator_id === undefined ? null : initiator_id;
        const p_spec = specialist_id === undefined ? null : specialist_id;
        const p_cat = category_id === undefined ? null : category_id;
        const p_prio = priority_id === undefined ? null : priority_id;
        const p_status = status_id === undefined ? null : status_id;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // 1. Determine status name for time logic
            let statusName = '';
            if (status_id) {
                const { rows } = await client.query('SELECT name FROM request_statuses WHERE id = $1', [status_id]);
                if (rows.length > 0) statusName = rows[0].name;
            }

            // 2. Build closing time logic
            // Always reference $8 so PostgreSQL can determine the parameter type.
            // We control the VALUE passed in the parameter array instead.
            let closedAtSql = 'COALESCE($8::timestamptz, request_closed_at)';
            if (statusName === 'Закрыта') {
                closedAtSql = 'COALESCE($8::timestamptz, CURRENT_TIMESTAMP)';
            } else if (statusName === 'Открыта' || statusName === 'В работе') {
                // Clear closed_at; $8 is always null in this case (set below)
                closedAtSql = '$8::timestamptz'; // will be null
            }

            // For statuses that clear closed_at, force the value to null
            let closedAtValue = request_closed_at || null;
            if (statusName === 'Открыта' || statusName === 'В работе') {
                closedAtValue = null;
            }

            const result = await client.query(
                `UPDATE requests SET 
            request_theme = COALESCE($1, request_theme), 
            request_description = COALESCE($2, request_description), 
            initiator_id = COALESCE($3, initiator_id), 
            specialist_id = COALESCE($4, specialist_id), 
            category_id = COALESCE($5, category_id), 
            priority_id = COALESCE($6, priority_id), 
            status_id = COALESCE($7, status_id), 
            request_closed_at = ${closedAtSql}, 
            request_updated_at = CURRENT_TIMESTAMP
        WHERE id = $9 AND is_deleted = false RETURNING *`,
                [p_theme, p_desc, p_init, p_spec, p_cat, p_prio, p_status, closedAtValue, id]
            );

            if (result.rows.length === 0) {
                await client.query('ROLLBACK');
                throw new Error('Request not found');
            }

            if (consumables) {
                await this._syncConsumables(client, id, consumables);
            }

            const updated = result.rows[0];
            await logHistory(id, 'request', specialist_id, 'Изменение', `Данные заявки №${updated.request_number} обновлены.`);

            // Persist notification to Database
            await client.query(
                `INSERT INTO notifications (title, message, type, specialist_id) VALUES ($1, $2, $3, $4)`,
                ['Заявка обновлена', `Обновлена заявка №${updated.request_number}`, 'info', p_spec]
            );

            await client.query('COMMIT');

            // Notify Admins & Specialists
            emitEvent('request_updated', result.rows[0]);

            // Notify Initiator personally (if they are online)
            if (updated.initiator_id) {
                // We need to know the initiator's USER ID if they are a system user. 
                // But initiators might just be a record? 
                // Wait, initiators table has no login. They use 'specialists' table for login?
                // Schema check: requests.initiator_id -> initiators table.
                // specialists table has login. 
                // Does an initiator have a login? 
                // initiators table: id, name, email, phone... no login.
                // So initiators don't log in? Or are they linked to specialists?
                // The app seems to be for specialists.
                // But: 'specialist_role' enum has 'Гость'.
                // If a user logs in as a Guest, are they an Initiator?
                // If so, we need to map Initiator ID to User ID?
                // Or maybe the frontend subscribes to the request ID? 
                // For now, let's keep broadcasting to admin/specialist rooms (default behavior of emitEvent now).
            }

            return result.rows[0];

        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    async deleteRequest(id) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // 1. Return consumables to stock
            const { rows: used } = await client.query(
                'SELECT consumable_id, quantity_used FROM request_consumables WHERE request_id = $1',
                [id]
            );

            for (const item of used) {
                await client.query(
                    'UPDATE consumables SET consumable_quantity = consumable_quantity + $1, consumable_last_update_at = CURRENT_TIMESTAMP WHERE id = $2',
                    [item.quantity_used, item.consumable_id]
                );
            }

            // 2. Mark request as deleted
            const result = await client.query('UPDATE requests SET is_deleted = true WHERE id = $1 RETURNING *', [id]);

            if (result.rows.length === 0) {
                await client.query('ROLLBACK');
                throw new Error('Request not found');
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

    /**
     * Private helper to handle consumable locking and updates
     */
    async _syncConsumables(client, requestId, consumables) {
        if (!consumables) return;

        // 1. Get current usage
        const { rows: existing } = await client.query(
            'SELECT consumable_id, quantity_used FROM request_consumables WHERE request_id = $1',
            [requestId]
        );

        const existingMap = new Map(existing.map(r => [r.consumable_id, r.quantity_used]));
        const newMap = new Map(consumables.map(c => [c.consumable_id, c.quantity]));

        // 2. Identify all affected Consumable IDs and LOCK them
        const allIds = [...new Set([...existingMap.keys(), ...newMap.keys()])];

        if (allIds.length > 0) {
            const { rows: lockedStock } = await client.query(
                'SELECT id, consumable_name, consumable_quantity, consumable_unit FROM consumables WHERE id = ANY($1) FOR UPDATE',
                [allIds]
            );
            const stockMap = new Map(lockedStock.map(r => [r.id, r]));

            // 3. Calculate deltas and validate stock sufficiency
            const deltaIds = [];
            const deltaValues = [];

            for (const id of allIds) {
                const oldQty = existingMap.get(id) || 0;
                const newQty = newMap.get(id) || 0;
                const delta = oldQty - newQty;

                if (delta < 0) {
                    const stockItem = stockMap.get(id);
                    if (!stockItem) throw new Error(`Расходник с ID ${id} не найден`);

                    if (stockItem.consumable_quantity + delta < 0) {
                        const required = -delta;
                        throw new Error(`Недостаточно на складе: ${stockItem.consumable_name} (на складе: ${stockItem.consumable_quantity} ${stockItem.consumable_unit || ''}, требуется: ${required})`);
                    }
                }

                if (delta !== 0) {
                    deltaIds.push(id);
                    deltaValues.push(delta);
                }
            }

            // 4. Bulk Update Stock (single query)
            if (deltaIds.length > 0) {
                await client.query(
                    `UPDATE consumables AS c SET
                        consumable_quantity = c.consumable_quantity + v.delta,
                        consumable_last_update_at = CURRENT_TIMESTAMP
                    FROM unnest($1::uuid[], $2::int[]) AS v(id, delta)
                    WHERE c.id = v.id`,
                    [deltaIds, deltaValues]
                );
            }
        }

        // 5. Update link table (bulk insert)
        await client.query('DELETE FROM request_consumables WHERE request_id = $1', [requestId]);
        const toInsert = consumables.filter(item => item.quantity > 0);
        if (toInsert.length > 0) {
            const values = [];
            const params = [];
            toInsert.forEach((item, i) => {
                const offset = i * 3;
                values.push(`($${offset + 1}, $${offset + 2}, $${offset + 3})`);
                params.push(requestId, item.consumable_id, item.quantity);
            });
            await client.query(
                `INSERT INTO request_consumables (request_id, consumable_id, quantity_used) VALUES ${values.join(', ')}`,
                params
            );
        }
    }

    /**
     * Bulk Status Update
     */
    async bulkStatusUpdate(ids, statusId) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // 1. Get the name of the target status to know if we are closing or reopening
            const { rows: statusRows } = await client.query('SELECT name FROM request_statuses WHERE id = $1', [statusId]);
            if (statusRows.length === 0) throw new Error('Status not found');

            const statusName = statusRows[0].name;
            const isClosing = statusName === 'Закрыта';
            const isReopening = statusName === 'Открыта' || statusName === 'В работе';

            // 2. Update status and conditionally set/clear closing timestamp
            let updateSql = 'UPDATE requests SET status_id = $1, request_updated_at = CURRENT_TIMESTAMP';
            if (isClosing) {
                updateSql += ', request_closed_at = COALESCE(request_closed_at, CURRENT_TIMESTAMP)';
            } else if (isReopening) {
                updateSql += ', request_closed_at = NULL';
            }
            updateSql += ' WHERE id = ANY($2)';

            const result = await client.query(updateSql, [statusId, ids]);

            await client.query('COMMIT');
            return { success: true, count: ids.length };
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }
}

module.exports = new RequestService();
