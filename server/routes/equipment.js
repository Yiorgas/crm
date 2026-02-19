const express = require('express');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { validate, equipmentSchema } = require('../middleware/validation');
const { ROLES } = require('../config/constants');
const equipmentService = require('../services/equipmentService');

const router = express.Router();

router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const asset = await equipmentService.getEquipmentById(req.params.id);
        if (!asset) return res.status(404).json({ error: 'Asset not found' });
        res.json(asset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', authenticateToken, async (req, res) => {
    try {
        const result = await equipmentService.getEquipment(req.query);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(equipmentSchema), async (req, res) => {
    // Note: created_by_id passed in body by frontend logic? Or should use req.user.id?
    // Original used passed created_by_id. We'll stick to body to minimize frontend changes, but usually req.user.id is improved security.
    // However, EquipmentPage sends created_by_id = specialist.id. So it matches.
    try {
        const newAsset = await equipmentService.createEquipment(req.body, req.body.created_by_id);
        res.status(201).json(newAsset);
    } catch (err) {
        if (err.message.includes('существует')) return res.status(400).json({ error: err.message });
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(equipmentSchema.partial()), async (req, res) => {
    const { specialist_id } = req.body;
    try {
        const updated = await equipmentService.updateEquipment(req.params.id, req.body, specialist_id);
        res.json(updated);
    } catch (err) {
        if (err.message === 'Equipment not found') return res.status(404).json({ error: err.message });
        if (err.message.includes('существует')) return res.status(400).json({ error: err.message });
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER), async (req, res) => {
    try {
        await equipmentService.deleteEquipment(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Bulk Status Update (P1-01)
router.patch('/bulk-status', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), async (req, res) => {
    const { ids, status_id } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'No IDs provided' });
    }
    if (!status_id) {
        return res.status(400).json({ error: 'Status ID is required' });
    }

    try {
        const result = await equipmentService.bulkStatusUpdate(ids, status_id);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
