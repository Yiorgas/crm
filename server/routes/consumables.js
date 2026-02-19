const express = require('express');
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { validate, consumableSchema } = require('../middleware/validation');
const { ROLES } = require('../config/constants');
const consumablesService = require('../services/consumablesService');

const router = express.Router();

router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const consumable = await consumablesService.getConsumableById(req.params.id);
        if (!consumable) return res.status(404).json({ error: 'Consumable not found' });
        res.json(consumable);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', authenticateToken, async (req, res) => {
    try {
        const result = await consumablesService.getConsumables(req.query);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(consumableSchema), async (req, res) => {
    const { specialist_id } = req.body;
    try {
        const newConsumable = await consumablesService.createConsumable(req.body, specialist_id);
        res.status(201).json(newConsumable);
    } catch (err) {
        if (err.message.includes('уже существует') || err.message.includes('не существует')) {
            return res.status(400).json({ error: err.message });
        }
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(consumableSchema.partial()), async (req, res) => {
    const { specialist_id } = req.body;
    try {
        const updated = await consumablesService.updateConsumable(req.params.id, req.body, specialist_id);
        res.json(updated);
    } catch (err) {
        if (err.message === 'Consumable not found') return res.status(404).json({ error: err.message });
        if (err.message.includes('уже существует') || err.message.includes('не существует')) {
            return res.status(400).json({ error: err.message });
        }
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER), async (req, res) => {
    try {
        await consumablesService.deleteConsumable(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Bulk Status Update (P1-01)
router.patch('/bulk-status', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), async (req, res) => {
    const { ids, consumable_status } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'No IDs provided' });
    }
    if (!consumable_status) {
        return res.status(400).json({ error: 'Status is required' });
    }

    try {
        const result = await consumablesService.bulkStatusUpdate(ids, consumable_status);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
