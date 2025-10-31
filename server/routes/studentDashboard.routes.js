const express = require('express');
const router = express.Router();
const { getStudentDashboardData } = require('../controllers/studentDashboardController');
const { authenticateToken } = require('../middleware/auth');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);

// Route pour obtenir les données du tableau de bord étudiant
router.get('/', getStudentDashboardData);

module.exports = router;