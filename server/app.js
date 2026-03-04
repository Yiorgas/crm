const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const { initSettings } = require('./config/db');
const corsOptions = require('./config/cors');
const loggerMiddleware = require('./middleware/logger');
const logger = require('./config/logger');

const app = express();

// Security Headers
app.use(helmet({
    contentSecurityPolicy: false, // Disabled for SPA compatibility
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' } // frontend :3000 → backend :5000
}));

// Middleware
app.use(cors(corsOptions));
const cookieParser = require('cookie-parser');
app.use(express.json());
app.use(cookieParser());
app.use(loggerMiddleware);

// Static Files
// Serve uploads from root/uploads. 
// __dirname is server/. app.js is in server/.
// We need to point to ../uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/specialists', require('./routes/specialists'));
app.use('/api/directories', require('./routes/directories'));
app.use('/api/initiators', require('./routes/initiators'));
app.use('/api/requests', require('./routes/requests'));
app.use('/api/equipment', require('./routes/equipment'));
app.use('/api/consumables', require('./routes/consumables'));
app.use('/api/maintenance', require('./routes/maintenance'));
app.use('/api/instructions', require('./routes/instructions'));
app.use('/api/network', require('./routes/network'));
app.use('/api/network-library', require('./routes/networkMapLibrary'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/attachments', require('./routes/attachments'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/history', require('./routes/history'));
app.use('/api/ad', require('./routes/adSync'));
app.use('/api/export', require('./routes/export'));
app.use('/api/logs', require('./routes/logs'));
app.use('/api/import', require('./routes/import'));

// Analytics Router - mounts itself as /api/dashboard/... and /api/analytics/...
app.use('/api', require('./routes/analytics'));

// Initialize DB Settings
initSettings().catch(err => logger.error('Failed to init settings:', err));

// Error Handling
app.use((err, req, res, next) => {
    logger.error(err.stack);
    const isDev = process.env.NODE_ENV !== 'production';
    res.status(500).json({ error: 'Internal Server Error', ...(isDev && { details: err.message }) });
});

module.exports = app;
