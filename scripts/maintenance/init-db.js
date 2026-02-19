
const { Pool } = require('pg');
const fs = require('fs');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  try {
    const sql = fs.readFileSync('database.sql', 'utf8');
    await pool.query(sql);
    console.log('Database schema created successfully.');
    
    if (fs.existsSync('insert_mock_data.sql')) {
        const mockSql = fs.readFileSync('insert_mock_data.sql', 'utf8');
        await pool.query(mockSql);
        console.log('Mock data inserted successfully.');
    }
    
    process.exit(0);
  } catch (err) {
    console.error('Initialization failed:', err.message);
    process.exit(1);
  }
}

run();
