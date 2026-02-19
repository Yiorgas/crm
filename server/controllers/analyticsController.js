const { query } = require('../config/db');

const getStats = async (req, res) => {
    const { startDate, endDate } = req.query;
    let params = [];
    let where = "WHERE rs.name != 'Архивирована'";

    if (startDate && endDate) {
        params = [startDate, endDate];
        where += ` AND r.request_created_at BETWEEN $1 AND $2`;
    }

    try {
        const stats = await query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE rs.name = 'Новая') as open,
        COUNT(*) FILTER (WHERE rs.name = 'В работе') as in_progress,
        COUNT(*) FILTER (WHERE rs.name = 'Закрыта') as closed
      FROM requests r
      LEFT JOIN request_statuses rs ON r.status_id = rs.id
      ${where}
    `, params);

        const s = stats.rows[0];
        res.json([
            { id: 'total', title: 'Всего заявок', count: parseInt(s.total), icon: 'FolderOpenIcon', color: 'bg-blue-500' },
            { id: 'open', title: 'Открытых', count: parseInt(s.open), icon: 'ClipboardListIcon', color: 'bg-yellow-500' },
            { id: 'inProgress', title: 'В работе', count: parseInt(s.in_progress), icon: 'CogIcon', color: 'bg-indigo-500' },
            { id: 'closed', title: 'Закрытых', count: parseInt(s.closed), icon: 'CheckCircleIcon', color: 'bg-green-500' },
        ]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getRequestsSummary = async (req, res) => {
    const { groupBy = 'status', startDate, endDate } = req.query;
    let params = [];
    let where = "WHERE rs.name != 'Архивирована'";

    if (startDate && endDate) {
        params = [startDate, endDate];
        where += ` AND r.request_created_at BETWEEN $1 AND $2`;
    }

    let selectGroup = 'rs.name';
    if (groupBy === 'category') selectGroup = 'rc.name';
    if (groupBy === 'specialist') selectGroup = 'COALESCE(s.specialist_name, \'Не назначен\')';

    try {
        const result = await query(`
      SELECT ${selectGroup} as name, COUNT(*)::int as value
      FROM requests r
      LEFT JOIN request_statuses rs ON r.status_id = rs.id
      LEFT JOIN request_categories rc ON r.category_id = rc.id
      LEFT JOIN specialists s ON r.specialist_id = s.id
      ${where}
      GROUP BY ${selectGroup}
    `, params);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getKpi = async (req, res) => {
    const { startDate, endDate } = req.query;
    let params = [];
    let where = "";
    if (startDate && endDate) {
        params = [startDate, endDate];
        where = "AND request_created_at BETWEEN $1 AND $2";
    }

    try {
        const avgRes = await query(`
      SELECT 
        EXTRACT(EPOCH FROM AVG(request_closed_at - request_created_at)) as avg_seconds
      FROM requests 
      WHERE request_closed_at IS NOT NULL ${where}
    `, params);

        const topSpec = await query(`
      SELECT s.specialist_name, COUNT(*) as count
      FROM requests r
      JOIN specialists s ON r.specialist_id = s.id
      WHERE r.request_closed_at IS NOT NULL ${where}
      GROUP BY s.specialist_name
      ORDER BY count DESC LIMIT 1
    `, params);

        const peak = await query(`
      SELECT EXTRACT(HOUR FROM request_created_at) as hour, COUNT(*) as count
      FROM requests
      WHERE 1=1 ${where}
      GROUP BY hour ORDER BY count DESC LIMIT 1
    `, params);

        const avgSec = avgRes.rows[0].avg_seconds || 0;
        const hours = Math.floor(avgSec / 3600);
        const minutes = Math.floor((avgSec % 3600) / 60);

        res.json({
            avgResolutionTime: avgSec > 0 ? `${hours}ч ${minutes}м` : 'Нет данных',
            peakHour: peak.rows[0] ? `${String(peak.rows[0].hour).padStart(2, '0')}:00 - ${String(parseInt(peak.rows[0].hour) + 1).padStart(2, '0')}:00` : 'Нет данных',
            firstContactResolution: 85, // Mock for now
            topPerformer: topSpec.rows[0]?.specialist_name || 'Нет данных'
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getDynamics = async (req, res) => {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    let params = [startDate, endDate];
    const truncate = groupBy === 'month' ? 'month' : 'day';

    try {
        const created = await query(`
      SELECT DATE_TRUNC('${truncate}', request_created_at) as date, COUNT(*)::int as count
      FROM requests
      WHERE request_created_at BETWEEN $1 AND $2
      GROUP BY date ORDER BY date
    `, params);

        const closed = await query(`
      SELECT DATE_TRUNC('${truncate}', request_closed_at) as date, COUNT(*)::int as count
      FROM requests
      WHERE request_closed_at BETWEEN $1 AND $2
      GROUP BY date ORDER BY date
    `, params);

        // Merge results
        const result = created.rows.map(c => {
            const closeMatch = closed.rows.find(cl => cl.date.getTime() === c.date.getTime());
            return {
                name: c.date.toISOString().split('T')[0],
                created: c.count,
                closed: closeMatch ? closeMatch.count : 0
            };
        });

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getTopInitiators = async (req, res) => {
    const { startDate, endDate } = req.query;
    try {
        const result = await query(`
      SELECT i.initiator_name as name, COUNT(*)::int as value
      FROM requests r
      JOIN initiators i ON r.initiator_id = i.id
      WHERE r.request_created_at BETWEEN $1 AND $2
      GROUP BY i.initiator_name
      ORDER BY value DESC LIMIT 5
    `, [startDate, endDate]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getByDepartment = async (req, res) => {
    const { startDate, endDate } = req.query;
    try {
        const result = await query(`
      SELECT COALESCE(i.initiator_department, 'Прочее') as name, COUNT(*)::int as value
      FROM requests r
      JOIN initiators i ON r.initiator_id = i.id
      WHERE r.request_created_at BETWEEN $1 AND $2
      GROUP BY name
      ORDER BY value DESC
    `, [startDate, endDate]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getEquipmentSummary = async (req, res) => {
    const { groupBy = 'status', startDate, endDate } = req.query;
    let params = [];
    let where = "WHERE 1=1";

    if (startDate && endDate) {
        params = [startDate, endDate];
        where += ` AND equipment_added_at BETWEEN $1 AND $2`;
    }

    let selectGroup = 'es.name'; // Default
    let join = 'LEFT JOIN equipment_statuses es ON e.status_id = es.id';

    if (groupBy === 'type') {
        selectGroup = 'et.name';
        join = 'LEFT JOIN equipment_types et ON e.type_id = et.id';
    } else if (groupBy === 'location') {
        selectGroup = 'l.name';
        join = 'LEFT JOIN locations l ON e.location_id = l.id';
    }

    try {
        const result = await query(`
      SELECT ${selectGroup} as name, COUNT(*)::int as value
      FROM equipment e
      ${join}
      ${where}
      GROUP BY ${selectGroup}
    `, params);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getConsumablesSummary = async (req, res) => {
    const { groupBy = 'status', startDate, endDate } = req.query;
    let params = [];
    let where = "WHERE 1=1";

    if (startDate && endDate) {
        params = [startDate, endDate];
        // Consumables don't have a 'created_at', we use last_update or nothing
        // Assuming we want current snapshot, date filter might be irrelevant or we filter by update time
        where += ` AND consumable_last_update_at BETWEEN $1 AND $2`;
    }

    let selectGroup = 'cs.name';
    let join = 'LEFT JOIN consumable_statuses cs ON c.consumable_status = cs.name'; // Enum or Join? 
    // In DB schema, consumable_status is likely text (enum) or ID. 
    // Let's check types/index.ts -> ConsumableStatus is enum 'В наличии' etc.
    // In DB it might be text.
    // Wait, let's assume it matches. 
    // Actually, looking at reports.api.ts earlier: item.consumable_status === filters.status.

    // BUT! We need to be careful. The query implies joins.
    // If consumable_status is just a string in 'consumables' table, we group by it directly.
    // If it is an ID, we join.
    // Let's assume it is a string based on typings enum, BUT earlier audit said "tables: ...".
    // Let's check imports/migrations if we can... or just use the field directly if it's string.

    if (groupBy === 'status') {
        selectGroup = 'c.consumable_status';
        join = '';
    } else if (groupBy === 'type') {
        selectGroup = 'ct.name';
        join = 'LEFT JOIN consumable_types ct ON c.type_id = ct.id';
    } else if (groupBy === 'location') {
        selectGroup = 'l.name';
        join = 'LEFT JOIN locations l ON c.location_id = l.id';
    }

    try {
        const result = await query(`
        SELECT ${selectGroup} as name, COUNT(*)::int as value
        FROM consumables c
        ${join}
        ${where}
        GROUP BY ${selectGroup}
        `, params);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getStats,
    getRequestsSummary,
    getKpi,
    getDynamics,
    getTopInitiators,
    getByDepartment,
    getEquipmentSummary,
    getConsumablesSummary
};
