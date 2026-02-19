require('dotenv').config({ path: '../.env' });
const { query, initSettings } = require('./config/db');

async function testHistory() {
    await initSettings();

    // 1. Get an equipment ID
    const equipment = await query('SELECT id, equipment_name FROM equipment LIMIT 1');
    if (equipment.rows.length === 0) {
        console.log('No equipment found');
        process.exit(0);
    }
    const targetId = equipment.rows[0].id;
    console.log(`Testing history for Equipment: ${equipment.rows[0].equipment_name} (${targetId})`);

    // 2. Query history for this ID
    const history = await query(
        `SELECT hl.*, s.specialist_name 
       FROM history_logs hl
       LEFT JOIN specialists s ON hl.specialist_id = s.id
       WHERE hl.target_id = $1 
       ORDER BY hl.timestamp DESC`,
        [targetId]
    );

    console.log(`Found ${history.rows.length} history items by ID match.`);
    history.rows.forEach(h => {
        console.log(`- [${h.target_type}] ${h.action}: ${h.details}`);
    });

    // 3. Query ALL history to compare
    const allHistory = await query('SELECT * FROM history_logs LIMIT 5');
    console.log(`\nSample of ALL history (first 5):`);
    allHistory.rows.forEach(h => {
        console.log(`- [${h.target_type}] ID: ${h.target_id} Action: ${h.action}`);
    });

    process.exit(0);
}

testHistory().catch(e => console.error(e));
