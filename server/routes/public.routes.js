const express = require('express');
const router = express.Router();
const { getGlobalStats } = require('../controllers/publicController');

// Route pour récupérer les statistiques globales
router.get('/stats', getGlobalStats);

module.exports = router;