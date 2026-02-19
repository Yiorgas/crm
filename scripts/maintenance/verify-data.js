
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function verify() {
  try {
    const specs = await pool.query('SELECT count(*) FROM specialists');
    const reqs = await pool.query('SELECT count(*) FROM requests');
    console.log(`Specialists count: ${specs.rows[0].count}`);
    console.log(`Requests count: ${reqs.rows[0].count}`);
    
    if (reqs.rows[0].count > 0) {
        const sampleReqs = await pool.query('SELECT request_number, request_theme FROM requests LIMIT 2');
        console.log('Sample requests:', sampleReqs.rows);
    }
    
    process.exit(0);
  } catch (err) {
    console.error('Verification failed:', err.message);
    process.exit(1);
  }
}

verify();
