const express = require('express');
const router = express.Router();
const { 
  getCompanyProfile,
  updateCompanyProfile,
  evaluateIntern,
  generateCertificate,
  getCertificates
} = require('../controllers/companyController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Appliquer l'authentification et l'autorisation pour les entreprises
router.use(authenticateToken, authorizeRoles('entreprise'));

// Routes pour la gestion du profil
router.get('/profile', getCompanyProfile);
router.put('/profile', upload.single('logo'), updateCompanyProfile);

// Routes pour l'évaluation des stagiaires
router.post('/interns/evaluate', evaluateIntern);
router.post('/certificates/generate', generateCertificate);
router.get('/certificates', getCertificates);

module.exports = router;