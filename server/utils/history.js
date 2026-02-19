const { query } = require('../config/db');

const logHistory = async (targetId, targetType, specialistId, action, details, linkedId = null, linkedType = null) => {
    try {
        // If specialistId is null (e.g. mock user), use the Admin ID from mock data (or keep it null if DB allows, but schema says FK)
        // The original code hardcoded a UUID. I'll keep it for compatibility or safer handling.
        const actorId = specialistId || '550e8400-e29b-41d4-a716-446655440101';
        await query(
            `INSERT INTO history_logs (target_id, target_type, specialist_id, action, details, linked_entity_id, linked_entity_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [targetId, targetType, actorId, action, details, linkedId, linkedType]
        );
    } catch (err) {
        console.error('History logging failed:', err.message);
    }
};

module.exports = { logHistory };
