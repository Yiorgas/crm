const express = require('express');
const rateLimit = require('express-rate-limit');
const { writeLog, FRONT_ERR_LOG } = require('../utils/logger');

const router = express.Router();

// Rate limit frontend error logging to prevent DoS via disk filling
const logLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // max 100 log entries per IP per window
    standardHeaders: true,
    legacyHeaders: false,
});

// POST /api/logs/frontend — receive client-side error reports
// Used by navigator.sendBeacon in index.tsx (no auth required — fires before login)
router.post('/frontend', logLimiter, express.text({ type: '*/*' }), (req, res) => {
    try {
        const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
        writeLog(FRONT_ERR_LOG, body);
        res.sendStatus(204);
    } catch {
        res.sendStatus(500);
    }
});

module.exports = router;

