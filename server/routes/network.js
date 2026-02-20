const express = require('express');
const { pool, query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(authenticateToken);

const networkService = require('../services/networkService');

router.get('/', async (req, res) => {
    try {
        const mapData = await networkService.getMap();
        res.json(mapData);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', authorizeRoles(ROLES.ADMIN, ROLES.SPEC), async (req, res) => {
    try {
        await networkService.saveMap(req.body);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
