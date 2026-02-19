const express = require('express');
const cors = require('cors');
const path = require('path');
const { initSettings } = require('./config/db');
require('./utils/logger'); // Initialize logger (overrides console)

const app = express();

// Middleware
app.use(cors({
    origin: (origin, callback) => {
        const allowedOrigins = [process.env.CLIENT_URL || 'http://localhost:3000'];
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        // Check if origin matches allowed list or is a local network IP on port 3000
        if (allowedOrigins.indexOf(origin) !== -1 || /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:3000$/.test(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
}));
const cookieParser = require('cookie-parser');
app.use(express.json());
app.use(cookieParser());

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
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/attachments', require('./routes/attachments'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/history', require('./routes/history'));
app.use('/api/ad', require('./routes/adSync'));
app.use('/api/export', require('./routes/export'));
app.use('/api/logs', require('./routes/logs'));

// Analytics Router - mounts itself as /api/dashboard/... and /api/analytics/...
app.use('/api', require('./routes/analytics'));

// Initialize DB Settings
initSettings().catch(err => console.error('Failed to init settings:', err));

// Error Handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

module.exports = app;
