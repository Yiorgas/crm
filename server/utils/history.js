const { query } = require('../config/db');
const logger = require('../config/logger');

const logHistory = async (targetId, targetType, specialistId, action, details, linkedId = null, linkedType = null) => {
    try {
        await query(
            `INSERT INTO history_logs (target_id, target_type, specialist_id, action, details, linked_entity_id, linked_entity_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [targetId, targetType, specialistId || null, action, details, linkedId, linkedType]
        );
    } catch (err) {
        logger.error('History logging failed:', { error: err.message });
    }
};

module.exports = { logHistory };
