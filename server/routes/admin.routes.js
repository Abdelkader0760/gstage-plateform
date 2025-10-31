const express = require('express');
const router = express.Router();
const { 
  getReportStats,
  getAllReports,
  archiveReport,
  unarchiveReport,
  getReportDetails,
  createReport
} = require('../controllers/adminController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Appliquer l'authentification et les autorisations admin à toutes les routes
router.use(authenticateToken);
router.use(authorizeRoles('admin', 'universite'));

// Routes pour la gestion des rapports
router.get('/reports/stats', getReportStats);
router.get('/reports', getAllReports);
router.get('/reports/:reportId', getReportDetails);
router.post('/reports/create', upload.single('report'), createReport);
router.put('/reports/archive', archiveReport);
router.put('/reports/unarchive', unarchiveReport);

module.exports = router;