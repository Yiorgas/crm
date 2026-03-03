const { Pool } = require('pg');
const pool = new Pool({ connectionString: 'postgresql://postgres:Moskva2012@localhost:5432/postgres' });
pool.query("SELECT e.id, e.label, e.type_key, e.category_id, c.name as cat_name, c.slug as cat_slug FROM network_map_elements e JOIN network_map_categories c ON e.category_id = c.id WHERE e.type_key LIKE 'custom_%'").then(res => { console.log(JSON.stringify(res.rows, null, 2)); pool.end(); }).catch(console.error);
