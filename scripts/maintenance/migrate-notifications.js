
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function migrate() {
  console.log('Starting notifications migration...');
  
  try {
    // 1. Get all request notifications with old links
    const { rows: notifications } = await pool.query(`
      SELECT id, message, title 
      FROM notifications 
      WHERE link = '/requests' OR link IS NULL OR link = ''
    `);

    console.log(`Found ${notifications.length} potential notifications to update.`);

    let updatedCount = 0;

    for (const note of notifications) {
      // Extract request number like 2025-001
      const match = note.message.match(/(\d{4}-\d{3,4})/);
      if (match) {
        const reqNumber = match[1];
        
        // Find request ID
        const { rows: requests } = await pool.query(
          'SELECT id FROM requests WHERE request_number = $1',
          [reqNumber]
        );

        if (requests.length > 0) {
          const requestId = requests[0].id;
          const newLink = `/requests?viewId=${requestId}`;
          
          await pool.query(
            'UPDATE notifications SET link = $1 WHERE id = $2',
            [newLink, note.id]
          );
          updatedCount++;
        }
      }
    }

    // 2. Also try to fix maintenance notifications if any
    const { rows: maintNotes } = await pool.query(`
        SELECT id, message FROM notifications 
        WHERE (link = '/maintenance' OR link IS NULL) AND message ILIKE '%задача%'
    `);
    
    let maintUpdated = 0;
    for (const note of maintNotes) {
        // This is trickier as tasks might not have unique numbers in message, 
        // but often the title is mentioned. Let's try matching by title if it's simple.
        // For now, focus on requests as they are confirmed.
    }

    console.log(`Migration finished. Updated ${updatedCount} request notifications.`);
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await pool.end();
  }
}

migrate();
