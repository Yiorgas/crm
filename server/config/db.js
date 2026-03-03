const { Pool } = require('pg');
require('dotenv').config();
const logger = require('./logger');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// Helper for DB queries
const query = (text, params) => pool.query(text, params);

// Initialize system settings table
const initSettings = async () => {
    try {
        await query(`
      CREATE TABLE IF NOT EXISTS system_settings (
        id INTEGER PRIMARY KEY DEFAULT 1,
        settings JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // Migration: Add position to specialists if missing
        await query('ALTER TABLE specialists ADD COLUMN IF NOT EXISTS specialist_position VARCHAR(100)');

        // Check if default settings exist
        const { rows } = await query('SELECT count(*) FROM system_settings WHERE id = 1');
        if (parseInt(rows[0].count) === 0) {
            const defaultSettings = {
                ldap: {
                    ldapUrl: 'ldap://localhost:389',
                    baseDn: 'DC=example,DC=com',
                    bindDn: 'cn=admin,dc=example,dc=com',
                    ldapPassword: '',
                    syncSchedule: 'manual',
                    ldapTimeout: '10000',
                    useSsl: false,
                    enableAdIntegration: false,
                },
                smtp: {
                    enableSmtp: false,
                    smtpServer: 'smtp.example.com',
                    smtpPort: '587',
                    smtpUser: '',
                    smtpPassword: '',
                    smtpFrom: 'ServiceDesk <notifications@example.com>',
                    smtpEncryption: 'TLS',
                },
                notifications: {
                    email: { newRequest: true, statusChange: true, responsibleAssigned: true, commentAdded: true, requestClosed: true },
                    system: { newRequest: true, statusChange: true, responsibleAssigned: true, commentAdded: true, requestClosed: true }
                },
                guestVisibility: {
                    '/': true,
                    '/requests': false,
                    '/equipment': false,
                    '/consumables': false,
                    '/reports': false,
                    '/initiators': false,
                    '/instructions': true,
                    '/settings': false,
                    '/architecture': true,
                    '/database': true,
                    '/database-data': true,
                    '/profile': true,
                    '/network-map': false,
                }
            };
            await query('INSERT INTO system_settings (id, settings) VALUES (1, $1)', [defaultSettings]);
            logger.info('Default system settings initialized');
        }
    } catch (err) {
        logger.error('Failed to initialize settings table:', err);
    }
};

module.exports = {
    pool,
    query,
    initSettings
};
