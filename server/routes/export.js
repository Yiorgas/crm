const express = require('express');
const { query } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/:table', async (req, res) => {
    const { table } = req.params;
    const { status, priority, category, type, location } = req.query;

    let queryStr = '';
    let params = [];
    let headers = [];

    if (table === 'requests') {
        headers = ['Номер', 'Тема', 'Заявитель', 'Исполнитель', 'Категория', 'Статус', 'Создана'];
        queryStr = `
      SELECT 
        r.request_number, r.request_theme, i.initiator_name, s.specialist_name, 
        rc.name as category, rs.name as status, r.request_created_at
      FROM requests r
      LEFT JOIN initiators i ON r.initiator_id = i.id
      LEFT JOIN specialists s ON r.specialist_id = s.id
      LEFT JOIN request_categories rc ON r.category_id = rc.id
      LEFT JOIN request_statuses rs ON r.status_id = rs.id
      WHERE 1=1
    `;
        if (status && status !== 'Все') { params.push(status); queryStr += ` AND rs.name = $${params.length}`; }
    } else if (table === 'equipment') {
        headers = ['Инв. номер', 'Наименование', 'Тип', 'Статус', 'Локация', 'Ответственный'];
        queryStr = `
      SELECT 
        e.equipment_inv_number, e.equipment_name, et.name as type, 
        es.name as status, l.name as location, COALESCE(s.specialist_name, i.initiator_name) as responsible
      FROM equipment e
      LEFT JOIN equipment_types et ON e.type_id = et.id
      LEFT JOIN equipment_statuses es ON e.status_id = es.id
      LEFT JOIN locations l ON e.location_id = l.id
      LEFT JOIN specialists s ON e.responsible_id = s.id
      LEFT JOIN initiators i ON e.responsible_id = i.id
      WHERE 1=1
    `;
        if (status && status !== 'Все') { params.push(status); queryStr += ` AND es.name = $${params.length}`; }
    } else {
        return res.status(400).json({ error: 'Invalid table for export' });
    }

    try {
        const result = await query(queryStr, params);
        const csvRows = [headers.join(',')];

        for (const row of result.rows) {
            const values = Object.values(row).map(val => {
                const str = String(val || '');
                return `"${str.replace(/"/g, '""')}"`;
            });
            csvRows.push(values.join(','));
        }

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=export_${table}.csv`);
        res.send('\uFEFF' + csvRows.join('\n'));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
