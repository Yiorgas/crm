const express = require('express');
const multer = require('multer');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { ROLES } = require('../config/constants');
const { importRequests } = require('../controllers/importController');

// Use memory storage – file stays in buffer, no need to write to disk
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
    fileFilter: (req, file, cb) => {
        const allowed = [
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/csv'
        ];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Допустимы только файлы Excel (.xls, .xlsx) или CSV'), false);
        }
    }
});

// POST /api/import/requests
router.post(
    '/requests',
    authenticateToken,
    authorizeRoles(ROLES.ADMIN, ROLES.MANAGER),
    upload.single('file'),
    importRequests
);

module.exports = router;
