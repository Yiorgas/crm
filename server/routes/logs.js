const express = require('express');
const { writeLog, FRONT_ERR_LOG } = require('../utils/logger');

const router = express.Router();

// POST /api/logs/frontend — receive client-side error reports
// Used by navigator.sendBeacon in index.tsx (no auth required — fires before login)
router.post('/frontend', express.text({ type: '*/*' }), (req, res) => {
    try {
        const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
        writeLog(FRONT_ERR_LOG, body);
        res.sendStatus(204);
    } catch {
        res.sendStatus(500);
    }
});

module.exports = router;
