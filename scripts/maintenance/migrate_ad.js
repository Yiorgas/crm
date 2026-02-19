const { Client } = require('pg');
require('dotenv').config();

async function migrate() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL
    });

    try {
        await client.connect();
        console.log('Connected to database');
        await client.query('ALTER TABLE initiators ADD COLUMN IF NOT EXISTS initiator_location VARCHAR(100);');
        console.log('Column initiator_location added successfully');
    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

migrate();
