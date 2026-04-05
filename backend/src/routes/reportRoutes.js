// routes/reportRoutes.js
const express = require('express');
const router = express.Router();

const ReportController = require('../controllers/reportController');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

// Rutas protegidas (requieren autenticación)
router.get('/dashboard-stats', verifyToken, ReportController.getDashboardStats);
router.get('/users-by-role', verifyToken, ReportController.getUsersByRole);
router.get('/top-documents', verifyToken, ReportController.getTopDocuments);
router.get('/user-activity', verifyToken, verifyRole('admin', 'manager'), ReportController.getUserActivity);
router.get('/contents', verifyToken, ReportController.getContentsReport);
router.get('/audit-log', verifyToken, verifyRole('admin'), ReportController.getAuditLog);
router.get('/storage', verifyToken, ReportController.getStorageReport);

module.exports = router;
