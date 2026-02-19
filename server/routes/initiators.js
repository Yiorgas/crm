const express = require('express');
const { query } = require('../config/db');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { ROLES } = require('../config/constants');
const { initiatorSchema, validate } = require('../middleware/validation');

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
    const {
        page = 1, pageSize = 10, initiator_name, initiator_email,
        initiator_department, initiator_position, is_archived
    } = req.query;

    const offset = (page - 1) * pageSize;
    const params = [];
    let whereClauses = ['is_deleted = false'];

    if (initiator_name) {
        params.push(`%${initiator_name}%`);
        whereClauses.push(`initiator_name ILIKE $${params.length}`);
    }
    if (initiator_email) {
        params.push(`%${initiator_email}%`);
        whereClauses.push(`initiator_email ILIKE $${params.length}`);
    }
    if (initiator_department) {
        params.push(`%${initiator_department}%`);
        whereClauses.push(`initiator_department ILIKE $${params.length}`);
    }
    if (initiator_position) {
        params.push(`%${initiator_position}%`);
        whereClauses.push(`initiator_position ILIKE $${params.length}`);
    }
    if (is_archived !== undefined) {
        params.push(is_archived === 'true');
        whereClauses.push(`is_archived = $${params.length}`);
    }
    if (req.query.initiator_location) {
        params.push(req.query.initiator_location);
        whereClauses.push(`initiator_location = $${params.length}`);
    }

    const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

    try {
        const countResult = await query(`SELECT COUNT(*) FROM initiators ${whereSql}`, params);
        const totalCount = parseInt(countResult.rows[0].count);

        const dataParams = [...params, pageSize, offset];
        const rowsResult = await query(`
      SELECT * FROM initiators 
      ${whereSql} 
      ORDER BY initiator_name 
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

router.post('/', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(initiatorSchema), async (req, res) => {
    const {
        initiator_name, initiator_email, initiator_phone,
        initiator_department, initiator_position, initiator_city, initiator_location
    } = req.body;

    if (!initiator_name) return res.status(400).json({ error: 'Name is required' });

    try {
        // Duplicate Email Check
        if (initiator_email) {
            const { rows: exists } = await query('SELECT id FROM initiators WHERE initiator_email = $1 AND is_deleted = false', [initiator_email]);
            if (exists.length > 0) return res.status(400).json({ error: 'Email already exists' });
        }

        const result = await query(
            `INSERT INTO initiators (
        initiator_name, initiator_email, initiator_phone, 
        initiator_department, initiator_position, initiator_city, initiator_location, is_deleted
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, false) RETURNING *`,
            [initiator_name, initiator_email, initiator_phone, initiator_department, initiator_position, initiator_city, initiator_location]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(initiatorSchema), async (req, res) => {
    const { id } = req.params;
    const {
        initiator_name, initiator_email, initiator_phone,
        initiator_department, initiator_position, initiator_city, initiator_location, is_archived
    } = req.body;

    try {
        // Duplicate Email Check (exclude current ID)
        if (initiator_email) {
            const { rows: exists } = await query('SELECT id FROM initiators WHERE initiator_email = $1 AND id != $2 AND is_deleted = false', [initiator_email, id]);
            if (exists.length > 0) return res.status(400).json({ error: 'Email already exists' });
        }

        const result = await query(
            `UPDATE initiators SET 
        initiator_name = $1, initiator_email = $2, initiator_phone = $3, 
        initiator_department = $4, initiator_position = $5, initiator_city = $6, 
        initiator_location = $7, is_archived = $8
      WHERE id = $9 AND is_deleted = false RETURNING *`,
            [initiator_name, initiator_email, initiator_phone, initiator_department, initiator_position, initiator_city, initiator_location, is_archived, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Initiator not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER), async (req, res) => {
    const { id } = req.params;
    try {
        // Dependency Check
        const CLOSED_STATUS_NAME = 'Закрыта';
        const { rows: activeRequests } = await query(`
      SELECT count(*) FROM requests r
      LEFT JOIN request_statuses rs ON r.status_id = rs.id
      WHERE r.initiator_id = $1 AND rs.name != $2 AND r.is_deleted = false
    `, [id, CLOSED_STATUS_NAME]);

        if (parseInt(activeRequests[0].count) > 0) {
            return res.status(400).json({ error: 'Cannot delete: Initiator has active requests.' });
        }

        await query('UPDATE initiators SET is_deleted = true WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
