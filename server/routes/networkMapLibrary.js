const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { ROLES } = require('../config/constants');
const libraryService = require('../services/networkMapLibraryService');

const router = express.Router();
router.use(authenticateToken);

// --- Icon Upload Config ---
const ICONS_DIR = path.join(__dirname, '../../uploads/network-icons');

// Ensure directory exists
if (!fs.existsSync(ICONS_DIR)) {
    fs.mkdirSync(ICONS_DIR, { recursive: true });
}

const iconStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, ICONS_DIR),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const iconFilter = (req, file, cb) => {
    const allowed = ['image/png', 'image/svg+xml', 'image/webp', 'image/jpeg'];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Разрешены только PNG, SVG, WEBP и JPEG.'), false);
    }
};

const iconUpload = multer({
    storage: iconStorage,
    fileFilter: iconFilter,
    limits: { fileSize: 500 * 1024 } // 500KB
});

// ========================
// CATEGORIES
// ========================

// GET all categories
router.get('/categories', async (req, res) => {
    try {
        const categories = await libraryService.getCategories();
        res.json(categories);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST new category (Admin/Spec)
router.post('/categories', authorizeRoles(ROLES.ADMIN, ROLES.SPEC), async (req, res) => {
    try {
        const { name, slug, icon } = req.body;
        if (!name || !slug) {
            return res.status(400).json({ error: 'Название и slug обязательны' });
        }
        const category = await libraryService.createCategory({ name, slug, icon });
        res.status(201).json(category);
    } catch (err) {
        if (err.code === '23505') { // unique violation
            return res.status(409).json({ error: 'Категория с таким slug уже существует' });
        }
        res.status(500).json({ error: err.message });
    }
});

// PUT update category
router.put('/categories/:id', authorizeRoles(ROLES.ADMIN, ROLES.SPEC), async (req, res) => {
    try {
        const { name, icon } = req.body;
        const updated = await libraryService.updateCategory(req.params.id, { name, icon });
        if (!updated) {
            return res.status(404).json({ error: 'Категория не найдена или является системной' });
        }
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE category
router.delete('/categories/:id', authorizeRoles(ROLES.ADMIN, ROLES.SPEC), async (req, res) => {
    try {
        const deleted = await libraryService.deleteCategory(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Категория не найдена или является системной' });
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ========================
// ELEMENTS
// ========================

// GET all elements (optional filter by categoryId)
router.get('/elements', async (req, res) => {
    try {
        const { categoryId } = req.query;
        const elements = categoryId
            ? await libraryService.getElementsByCategory(categoryId)
            : await libraryService.getAllElements();
        res.json(elements);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST new element with optional icon file upload
router.post('/elements', authorizeRoles(ROLES.ADMIN, ROLES.SPEC), iconUpload.single('icon_file'), async (req, res) => {
    try {
        const { category_id, type_key, label, icon, has_ports, default_width, default_height } = req.body;

        if (!category_id || !type_key || !label) {
            return res.status(400).json({ error: 'category_id, type_key и label обязательны' });
        }

        let custom_icon_url = null;
        if (req.file) {
            custom_icon_url = `/uploads/network-icons/${req.file.filename}`;
        }

        const element = await libraryService.createElement({
            category_id,
            type_key,
            label,
            icon: custom_icon_url ? null : icon, // If custom file, no built-in icon
            custom_icon_url,
            has_ports: has_ports === 'true' || has_ports === true,
            default_width: parseInt(default_width) || 60,
            default_height: parseInt(default_height) || 60,
        });

        res.status(201).json(element);
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Элемент с таким type_key уже существует' });
        }
        res.status(500).json({ error: err.message });
    }
});

// PUT update element
router.put('/elements/:id', authorizeRoles(ROLES.ADMIN, ROLES.SPEC), iconUpload.single('icon_file'), async (req, res) => {
    try {
        const { label, icon, has_ports, default_width, default_height } = req.body;

        let custom_icon_url = undefined; // undefined = don't change
        if (req.file) {
            custom_icon_url = `/uploads/network-icons/${req.file.filename}`;
        }

        const updated = await libraryService.updateElement(req.params.id, {
            label,
            icon,
            custom_icon_url,
            has_ports: has_ports === 'true' || has_ports === true,
            default_width: default_width ? parseInt(default_width) : undefined,
            default_height: default_height ? parseInt(default_height) : undefined,
        });

        if (!updated) {
            return res.status(404).json({ error: 'Элемент не найден' });
        }
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE element
router.delete('/elements/:id', authorizeRoles(ROLES.ADMIN, ROLES.SPEC), async (req, res) => {
    try {
        const deleted = await libraryService.deleteElement(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'Элемент не найден или является системным' });
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
