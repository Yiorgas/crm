const { query } = require('../config/db');
const requestService = require('../services/requestService');

// Read-only operations can stay in helper/controller or move to DAO/Service.
// For now, keeping Read logic here as it doesn't involve complex transactions (yet).

const getRequests = async (req, res) => {
    const {
        page = 1, pageSize = 10, status, priority,
        number, theme, initiator, category, specialist,
        creationDateFrom, creationDateTo, closingDateFrom, closingDateTo
    } = req.query;

    const offset = (page - 1) * pageSize;
    const params = [];
    let whereClauses = ['r.is_deleted = false'];

    if (status && status !== 'Все') {
        params.push(status);
        whereClauses.push(`rs.name = $${params.length}`);
    }
    if (priority && priority !== 'Все') {
        params.push(priority);
        whereClauses.push(`rp.name = $${params.length}`);
    }
    if (number) {
        params.push(`%${number}%`);
        whereClauses.push(`r.request_number ILIKE $${params.length}`);
    }
    if (theme) {
        params.push(`%${theme}%`);
        whereClauses.push(`r.request_theme ILIKE $${params.length}`);
    }
    if (initiator) {
        params.push(`%${initiator}%`);
        whereClauses.push(`i.initiator_name ILIKE $${params.length}`);
    }
    if (category && category !== 'Все') {
        params.push(category);
        whereClauses.push(`rc.name = $${params.length}`);
    }
    if (specialist && specialist !== 'Все') {
        params.push(specialist);
        whereClauses.push(`s.specialist_name = $${params.length}`);
    }
    if (creationDateFrom) {
        params.push(creationDateFrom);
        whereClauses.push(`r.request_created_at::date >= $${params.length}::date`);
    }
    if (creationDateTo) {
        params.push(creationDateTo);
        whereClauses.push(`r.request_created_at::date <= $${params.length}::date`);
    }
    if (closingDateFrom) {
        params.push(closingDateFrom);
        whereClauses.push(`r.request_closed_at::date >= $${params.length}::date`);
    }
    if (closingDateTo) {
        params.push(closingDateTo);
        whereClauses.push(`r.request_closed_at::date <= $${params.length}::date`);
    }
    if (req.query.initiatorId) {
        params.push(req.query.initiatorId);
        whereClauses.push(`r.initiator_id = $${params.length}`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    try {
        const countResult = await query(`
        SELECT COUNT(*) 
        FROM requests r
        LEFT JOIN initiators i ON r.initiator_id = i.id
        LEFT JOIN specialists s ON r.specialist_id = s.id
        LEFT JOIN request_categories rc ON r.category_id = rc.id
        LEFT JOIN request_priorities rp ON r.priority_id = rp.id
        LEFT JOIN request_statuses rs ON r.status_id = rs.id
        ${whereSql}
        `, params);

        const totalCount = parseInt(countResult.rows[0].count);

        const dataParams = [...params, pageSize, offset];
        const rowsResult = await query(`
        SELECT 
            r.*,
            i.initiator_name,
            s.specialist_name,
            rc.name as category_name, rc.color as category_color,
            rp.name as priority_name, rp.color as priority_color,
            rs.name as status_name, rs.color as status_color
        FROM requests r
        LEFT JOIN initiators i ON r.initiator_id = i.id
        LEFT JOIN specialists s ON r.specialist_id = s.id
        LEFT JOIN request_categories rc ON r.category_id = rc.id
        LEFT JOIN request_priorities rp ON r.priority_id = rp.id
        LEFT JOIN request_statuses rs ON r.status_id = rs.id
        ${whereSql}
        ORDER BY r.request_created_at DESC
        LIMIT $${params.length + 1} OFFSET $${params.length + 2}
        `, dataParams);

        res.json({
            data: rowsResult.rows,
            totalCount
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getRequestById = async (req, res) => {
    const { id } = req.params;
    try {
        const { rows } = await query(`
        SELECT 
            r.*,
            i.initiator_name,
            s.specialist_name,
            rc.name as category_name, rc.color as category_color,
            rp.name as priority_name, rp.color as priority_color,
            rs.name as status_name, rs.color as status_color
        FROM requests r
        LEFT JOIN initiators i ON r.initiator_id = i.id
        LEFT JOIN specialists s ON r.specialist_id = s.id
        LEFT JOIN request_categories rc ON r.category_id = rc.id
        LEFT JOIN request_priorities rp ON r.priority_id = rp.id
        LEFT JOIN request_statuses rs ON r.status_id = rs.id
        WHERE r.id = $1 AND r.is_deleted = false
        `, [id]);

        if (rows.length === 0) return res.status(404).json({ error: 'Request not found' });

        const attachments = await query('SELECT * FROM request_attachments WHERE request_id = $1', [id]);
        const consumables = await query(
            `SELECT rc.consumable_id, rc.quantity_used, c.consumable_name, c.consumable_unit
        FROM request_consumables rc
        JOIN consumables c ON rc.consumable_id = c.id
        WHERE rc.request_id = $1`,
            [id]
        );

        res.json({
            ...rows[0],
            attachments: attachments.rows,
            consumables: consumables.rows
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const createRequest = async (req, res) => {
    try {
        const newRequest = await requestService.createRequest(req.body);
        res.status(201).json(newRequest);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateRequest = async (req, res) => {
    const { id } = req.params;
    try {
        // Merge body with ID
        const updateData = { ...req.body, id };
        const updatedRequest = await requestService.updateRequest(id, req.body);
        res.json(updatedRequest);
    } catch (err) {
        if (err.message === 'Request not found') return res.status(404).json({ error: err.message });
        res.status(500).json({ error: err.message });
    }
};

const deleteRequest = async (req, res) => {
    const { id } = req.params;
    try {
        await requestService.deleteRequest(id);
        res.json({ success: true });
    } catch (err) {
        if (err.message === 'Request not found') return res.status(404).json({ error: err.message });
        res.status(500).json({ error: err.message });
    }
};

const bulkStatusUpdate = async (req, res) => {
    const { ids, status_id } = req.body;
    if (!Array.isArray(ids) || !ids.length || !status_id) {
        return res.status(400).json({ error: 'Invalid payload' });
    }

    try {
        const result = await requestService.bulkStatusUpdate(ids, status_id);
        res.json(result);
    } catch (err) {
        if (err.message === 'Status not found') return res.status(400).json({ error: err.message });
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getRequests,
    getRequestById,
    createRequest,
    updateRequest,
    deleteRequest,
    bulkStatusUpdate
};
