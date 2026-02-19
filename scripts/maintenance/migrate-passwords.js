
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('Starting password migration...');
    
    const { rows: specialists } = await client.query('SELECT id, specialist_password_hash FROM specialists');
    
    for (const spec of specialists) {
      // Check if already hashed (bcrypt hashes start with $2a$, $2b$, or $2y$ and are 60 chars long)
      if (spec.specialist_password_hash.startsWith('$2') && spec.specialist_password_hash.length === 60) {
        console.log(`Skipping ${spec.id} (already hashed)`);
        continue;
      }

      const hash = await bcrypt.hash(spec.specialist_password_hash, 10);
      await client.query('UPDATE specialists SET specialist_password_hash = $1 WHERE id = $2', [hash, spec.id]);
      console.log(`Migrated password for ${spec.id}`);
    }
    
    console.log('Migration complete.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

migrate();
