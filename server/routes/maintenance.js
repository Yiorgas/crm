const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { maintenanceSchema, validate } = require('../middleware/validation');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(authenticateToken);

router.get('/', async (req, res) => {
    const {
        page = 1, pageSize = 10, status, specialist,
        category, title, equipment, dateFrom, dateTo
    } = req.query;

    const offset = (page - 1) * pageSize;
    const params = [];
    let whereClauses = ['m.is_deleted = false'];

    if (status && status !== 'Все') {
        params.push(status);
        whereClauses.push(`m.status = $${params.length}`);
    }
    if (specialist && specialist !== 'Все') {
        params.push(specialist);
        whereClauses.push(`s.specialist_name = $${params.length}`);
    }
    if (category && category !== 'Все') {
        params.push(category);
        whereClauses.push(`mc.name = $${params.length}`);
    }
    if (title) {
        params.push(`%${title}%`);
        whereClauses.push(`m.title ILIKE $${params.length}`);
    }
    if (equipment) {
        params.push(`%${equipment}%`);
        whereClauses.push(`e.equipment_name ILIKE $${params.length}`);
    }
    if (dateFrom) {
        params.push(dateFrom);
        whereClauses.push(`m.scheduled_date >= $${params.length}`);
    }
    if (dateTo) {
        params.push(dateTo);
        whereClauses.push(`m.scheduled_date <= $${params.length}`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    try {
        const countResult = await query(`
      SELECT COUNT(*) 
      FROM maintenance m
      LEFT JOIN equipment e ON m.equipment_id = e.id
      LEFT JOIN specialists s ON m.specialist_id = s.id
      LEFT JOIN maintenance_categories mc ON m.category_id = mc.id
      ${whereSql}
    `, params);

        const totalCount = parseInt(countResult.rows[0].count);

        const dataParams = [...params, pageSize, offset];
        const rowsResult = await query(`
      SELECT 
        m.*,
        e.equipment_name, e.equipment_inv_number,
        s.specialist_name,
        mc.name as category_name, mc.color as category_color
      FROM maintenance m
      LEFT JOIN equipment e ON m.equipment_id = e.id
      LEFT JOIN specialists s ON m.specialist_id = s.id
      LEFT JOIN maintenance_categories mc ON m.category_id = mc.id
      ${whereSql}
      ORDER BY m.scheduled_date ASC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, dataParams);

        res.json({
            data: rowsResult.rows,
            totalCount
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { rows } = await query(`
      SELECT 
        m.*,
        e.equipment_name, e.equipment_inv_number,
        s.specialist_name,
        mc.name as category_name, mc.color as category_color
      FROM maintenance m
      LEFT JOIN equipment e ON m.equipment_id = e.id
      LEFT JOIN specialists s ON m.specialist_id = s.id
      LEFT JOIN maintenance_categories mc ON m.category_id = mc.id
      WHERE m.id = $1 AND m.is_deleted = false
    `, [id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(maintenanceSchema), async (req, res) => {
    const {
        title, description, equipment_id, specialist_id,
        category_id, status, scheduled_date, completion_date,
        recurrence_type, recurrence_interval, recurrence_end_date
    } = req.body;

    try {
        const result = await query(
            `INSERT INTO maintenance (
        title, description, equipment_id, specialist_id, 
        category_id, status, scheduled_date, completion_date,
        recurrence_type, recurrence_interval, recurrence_end_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
            [title, description, equipment_id, specialist_id, category_id, status || 'Scheduled', scheduled_date, completion_date, recurrence_type || 'None', recurrence_interval || 1, recurrence_end_date]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(maintenanceSchema), async (req, res) => {
    const { id } = req.params;
    const {
        title, description, equipment_id, specialist_id,
        category_id, status, scheduled_date, completion_date,
        recurrence_type, recurrence_interval, recurrence_end_date
    } = req.body;

    try {
        const result = await query(
            `UPDATE maintenance SET 
        title = $1, description = $2, equipment_id = $3, specialist_id = $4, 
        category_id = $5, status = $6, scheduled_date = $7, completion_date = $8,
        recurrence_type = $9, recurrence_interval = $10, recurrence_end_date = $11
      WHERE id = $12 RETURNING *`,
            [title, description, equipment_id, specialist_id, category_id, status, scheduled_date, completion_date, recurrence_type, recurrence_interval, recurrence_end_date, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), async (req, res) => {
    const { id } = req.params;
    try {
        await query('UPDATE maintenance SET is_deleted = true WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
