const express = require('express');
const router = express.Router();
const { 
  getCompanyApplications,
  updateApplicationStatus,
  getApplicationDetails,
  sendResponseToCandidate
} = require('../controllers/applicationController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Appliquer l'authentification et l'autorisation pour les entreprises
router.use(authenticateToken, authorizeRoles('entreprise'));

// Routes pour la gestion des candidatures
router.get('/', getCompanyApplications);
router.get('/:applicationId', getApplicationDetails);
router.put('/status', updateApplicationStatus);
router.post('/response', sendResponseToCandidate);

module.exports = router;