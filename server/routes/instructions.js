const express = require('express');
const fs = require('fs');
const path = require('path');
const { pool, query } = require('../config/db');
const upload = require('../middleware/upload');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { instructionSchema, validate } = require('../middleware/validation');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(authenticateToken);

const instructionService = require('../services/instructionService');

router.get('/', async (req, res) => {
    try {
        const result = await instructionService.getAll(req.query);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id/screenshots', async (req, res) => {
    try {
        const screenshots = await instructionService.getScreenshots(req.params.id);
        res.json(screenshots);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(instructionSchema), async (req, res) => {
    try {
        if (!req.body.instruction_title) return res.status(400).json({ error: 'Title is required' });
        const newInstruction = await instructionService.create(req.body);
        res.status(201).json(newInstruction);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(instructionSchema), async (req, res) => {
    try {
        if (!req.body.instruction_title) return res.status(400).json({ error: 'Title is required' });
        const updatedInstruction = await instructionService.update(req.params.id, req.body);
        res.json(updatedInstruction);
    } catch (err) {
        if (err.message === 'Instruction not found') return res.status(404).json({ error: err.message });
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), async (req, res) => {
    try {
        await instructionService.delete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/upload', authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), upload.single('file'), async (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file' });
    res.json({ url: `/uploads/${file.filename}` });
});

module.exports = router;
