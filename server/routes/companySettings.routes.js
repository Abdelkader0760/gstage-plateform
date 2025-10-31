const express = require('express');
const router = express.Router();
const { 
  getCompanySettings,
  updateCompanyProfile,
  changePassword
} = require('../controllers/companySettingsController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);
router.use(authorizeRoles('entreprise'));

// Route pour obtenir tous les paramètres de l'entreprise
router.get('/', getCompanySettings);

// Route pour mettre à jour le profil de l'entreprise
router.put('/profile', updateCompanyProfile);

// Route pour changer le mot de passe
router.put('/change-password', changePassword);

module.exports = router;