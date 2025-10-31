const express = require('express');
const router = express.Router();
const { 
  createReportAccessRequest,
  getStudentReportAccessRequests
} = require('../controllers/studentReportAccessController');
const { authenticateToken } = require('../middleware/auth');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);

// Routes pour les demandes d'accès aux rapports par les étudiants
router.post('/', createReportAccessRequest);
router.get('/student', getStudentReportAccessRequests);

module.exports = router;