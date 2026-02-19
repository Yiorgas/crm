
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function run() {
  try {
    // Note: ALTER TYPE ... ADD VALUE cannot be executed inside a transaction block
    await pool.query("ALTER TYPE history_target_type ADD VALUE IF NOT EXISTS 'request'");
    console.log('Enum history_target_type updated successfully.');
  } catch (err) {
    if (err.code === '42710') {
        console.log('Value already exists.');
    } else {
        console.error('Failed:', err.message);
    }
  } finally {
    process.exit(0);
  }
}

run();
