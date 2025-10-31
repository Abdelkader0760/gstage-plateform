const express = require('express');
const router = express.Router();
const { 
  getAdminSettings,
  updateAdminProfile,
  changePassword
} = require('../controllers/adminSettingsController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);
router.use(authorizeRoles('admin', 'universite'));

// Route pour obtenir tous les paramètres de l'administrateur
router.get('/', getAdminSettings);

// Route pour mettre à jour le profil de l'administrateur
router.put('/profile', updateAdminProfile);

// Route pour changer le mot de passe
router.put('/change-password', changePassword);

module.exports = router;