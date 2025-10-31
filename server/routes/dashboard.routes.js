const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');

// Routes pour le tableau de bord de l'entreprise
router.get('/data', auth, dashboardController.getDashboardData);
router.put('/application/status', auth, dashboardController.updateApplicationStatus);
router.put('/intern/progress', auth, dashboardController.updateInternProgress);

module.exports = router;