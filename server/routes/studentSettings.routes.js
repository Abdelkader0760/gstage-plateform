const express = require('express');
const router = express.Router();
const { 
  getStudentSettings,
  updateStudentProfile,
  updateNotificationSettings,
  changePassword
} = require('../controllers/studentSettingsController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);
router.use(authorizeRoles('etudiant'));

// Route pour obtenir tous les paramètres de l'étudiant
router.get('/', getStudentSettings);

// Route pour mettre à jour le profil de l'étudiant
router.put('/profile', updateStudentProfile);

// Route pour mettre à jour les préférences de notification
router.put('/notifications', updateNotificationSettings);

// Route pour changer le mot de passe
router.put('/change-password', changePassword);

module.exports = router;