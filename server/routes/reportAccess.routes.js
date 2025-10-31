const express = require('express');
const router = express.Router();
const { 
  getAllReportAccessRequests,
  authorizeReportAccess,
  rejectReportAccess,
  updateRequestStatus
} = require('../controllers/reportAccessController');
const { authenticateToken } = require('../middleware/auth');

// Appliquer le middleware d'authentification à toutes les routes
router.use(authenticateToken);

// Routes pour les demandes d'accès aux rapports
router.get('/', getAllReportAccessRequests);
router.put('/:requestId/authorize', authorizeReportAccess);
router.put('/:requestId/reject', rejectReportAccess);
router.put('/:requestId/status', updateRequestStatus);

module.exports = router;