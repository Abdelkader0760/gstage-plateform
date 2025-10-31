const express = require('express');
const router = express.Router();
const { 
  getStudentReports, 
  getAllReports, 
  createReport,
  updateReportStatus,
  deleteReport,
  archiveReport
} = require('../controllers/reportController');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);

// Routes pour les rapports
router.get('/student', getStudentReports);
router.get('/all', getAllReports);
router.post('/create', upload.single('report'), createReport);
router.put('/status', updateReportStatus);
router.delete('/:id', deleteReport);
router.put('/archive', archiveReport);

// Routes pour l'accès aux rapports archivés
const reportAccessRoutes = require('./reportAccess.routes');
router.use('/access', reportAccessRoutes);

// Routes pour les demandes d'accès aux rapports par les étudiants
const studentReportAccessRoutes = require('./studentReportAccess.routes');
router.use('/access', studentReportAccessRoutes);

module.exports = router;