const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication to analytics routes
router.use(authenticateToken);

// Dashboard Routes
router.get('/dashboard/stats', analyticsController.getStats);
router.get('/dashboard/requests-summary', analyticsController.getRequestsSummary);
router.get('/dashboard/equipment-summary', analyticsController.getEquipmentSummary);
router.get('/dashboard/consumables-summary', analyticsController.getConsumablesSummary);


// Analytics Routes
router.get('/analytics/kpi', analyticsController.getKpi);
router.get('/analytics/dynamics', analyticsController.getDynamics);
router.get('/analytics/top-initiators', analyticsController.getTopInitiators);
router.get('/analytics/by-department', analyticsController.getByDepartment);

module.exports = router;
