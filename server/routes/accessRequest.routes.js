const express = require('express');
const router = express.Router();
const accessRequestController = require('../controllers/accessRequestController');
const { authenticateToken } = require('../middleware/auth');

// Route pour créer une nouvelle demande d'accès (étudiant)
router.post('/create', authenticateToken, accessRequestController.createRequest);

// Route pour traiter une demande (université)
router.put('/process/:id', authenticateToken, accessRequestController.processRequest);

// Route pour lister les demandes (université)
router.get('/university-requests', authenticateToken, accessRequestController.getUniversityRequests);

// Route pour lister les demandes d'un étudiant
router.get('/student-requests', authenticateToken, accessRequestController.getStudentRequests);

module.exports = router;