const express = require('express');
const router = express.Router();
const { 
  getStudentProfile, 
  updateStudentProfile, 
  getOffers, 
  applyToOffer, 
  getStudentApplications 
} = require('../controllers/studentController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);
router.use(authorizeRoles('etudiant'));

// Routes pour le profil étudiant
router.get('/profile', getStudentProfile);
router.put('/profile', updateStudentProfile);

// Routes pour les offres de stage
router.get('/offers', getOffers);
router.post('/apply', applyToOffer);

// Routes pour les candidatures
router.get('/applications', getStudentApplications);

module.exports = router;