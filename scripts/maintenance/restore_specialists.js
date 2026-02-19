
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function run() {
    try {
        const { rows } = await pool.query('SELECT id, specialist_name, specialist_login FROM specialists WHERE is_deleted = true');
        console.log('Deleted specialists found:', rows.length);
        rows.forEach(r => console.log(`- ${r.specialist_name} (${r.specialist_login}) [ID: ${r.id}]`));

        if (rows.length > 0) {
            const result = await pool.query('UPDATE specialists SET is_deleted = false WHERE is_deleted = true RETURNING *');
            console.log(`Restored ${result.rowCount} specialists.`);
        } else {
            console.log('No specialists to restore.');
        }
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await pool.end();
    }
}

run();
