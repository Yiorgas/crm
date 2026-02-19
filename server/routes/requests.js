const express = require('express');
const router = express.Router();
const { authorizeRoles, authenticateToken } = require('../middleware/auth');
const { validate, requestSchema } = require('../middleware/validation');
const { ROLES } = require('../config/constants');
const requestsController = require('../controllers/requestsController');

// GET all requests
router.get('/', authenticateToken, requestsController.getRequests);

// GET request by ID
router.get('/:id', authenticateToken, requestsController.getRequestById);

// POST create request
router.post('/', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(requestSchema), requestsController.createRequest);

// PUT update request
router.put('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), validate(requestSchema.partial()), requestsController.updateRequest);

// DELETE request
router.delete('/:id', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.MANAGER), requestsController.deleteRequest);

// PATCH bulk status update
router.patch('/bulk-status', authenticateToken, authorizeRoles(ROLES.ADMIN, ROLES.SPEC, ROLES.MANAGER), requestsController.bulkStatusUpdate);

module.exports = router;
