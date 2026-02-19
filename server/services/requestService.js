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

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const countRes = await client.query('SELECT count(*) FROM requests');
            const nextNum = parseInt(countRes.rows[0].count) + 1;
            const request_number = `2025-${String(nextNum).padStart(3, '0')}`;

            const result = await client.query(
                `INSERT INTO requests (
                request_number, request_theme, request_description, 
                initiator_id, specialist_id, category_id, priority_id, status_id, is_deleted
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false) RETURNING *`,
                [request_number, request_theme, request_description, initiator_id, specialist_id, category_id, priority_id, status_id]
            );

            const newRequest = result.rows[0];
            await this._syncConsumables(client, newRequest.id, consumables);
            await logHistory(newRequest.id, 'request', specialist_id, 'Создание', `Заявка "${newRequest.request_theme}" создана.`);

            await client.query('COMMIT');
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
                [request_theme, request_description, initiator_id, specialist_id, category_id, priority_id, status_id, closedAtValue, id]
            );

            if (result.rows.length === 0) {
                await client.query('ROLLBACK');
                throw new Error('Request not found');
            }

            if (consumables) {
                await this._syncConsumables(client, id, consumables);
            }

            const updated = result.rows[0];
            // Note: In controller specialist_id came from req.body? Or req.user? 
            // In updateRequest controller it was: specialist_id from req.body (or coalesced).
            // But logHistory needs the ACTOR. 
            // The controller passed specialist_id from BODY? That's weird. Usually strictly req.user.id.
            // But the original code used `specialist_id` from body for logHistory.
            // I will stick to original logic: if data.specialist_id is provided use it, else existing?
            // Wait, logHistory arg is "specialist_id".
            // Original: await logHistory(id, 'request', specialist_id, ...).
            // If specialist_id is undefined in body, it passes undefined?
            // Let's assume the controller will pass the Current User ID as a separate arg if needed, 
            // but the original code used logic variables. 
            // Use the passed specialist_id (from body) as the "actor"? No, that's the assignee.
            // Refactoring to Service usually requires explicit "actorId".
            // For now, I'll use data.specialist_id or just fail safe.
            // Actually, best practice: Controller passes `req.user.id` to service methods as `actorId`.
            // But to keep signature simple matching original behavior, I'll leave it as is, 
            // but note that the original code might have been using the Assignee as the Actor (bug?), 
            // OR the frontend sends the current user ID as specialist_id?
            // Let's look at original updateRequest:
            // const { ... specialist_id ... } = req.body;
            // await logHistory(..., specialist_id, ...);
            // This implies the 'specialist_id' in body is the actor.

            await logHistory(id, 'request', specialist_id, 'Изменение', `Данные заявки №${updated.request_number} обновлены.`);

            await client.query('COMMIT');
            emitEvent('request_updated', result.rows[0]);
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
        if (!consumables) return; // Allow empty array to mean "clear consumables"? No, original check was !consumables return.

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

            // 3. Calculate deltas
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

                // 4. Update Stock
                if (delta !== 0) {
                    await client.query(
                        'UPDATE consumables SET consumable_quantity = consumable_quantity + $1, consumable_last_update_at = CURRENT_TIMESTAMP WHERE id = $2',
                        [delta, id]
                    );
                }
            }
        }

        // 5. Update link table
        await client.query('DELETE FROM request_consumables WHERE request_id = $1', [requestId]);
        for (const item of consumables) {
            if (item.quantity > 0) {
                await client.query(
                    'INSERT INTO request_consumables (request_id, consumable_id, quantity_used) VALUES ($1, $2, $3)',
                    [requestId, item.consumable_id, item.quantity]
                );
            }
        }
    }

    /**
     * Bulk Status Update
     */
    async bulkStatusUpdate(ids, statusId) {
        const client = await pool.connect();
        try {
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

            // Emit socket event for real-time updates? 
            // The original controller didn't, but it's good practice. 
            // For now, sticking to parity.

            return { success: true, count: ids.length };
        } finally {
            client.release();
        }
    }
}

module.exports = new RequestService();
