const express = require('express');
const router = express.Router();
const {
  createOffer,
  getAllOffers,
  getOfferById,
  getOffersByCompany,
  updateOffer,
  deleteOffer,
  searchOffers
} = require('../controllers/offerController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Routes publiques
router.get('/', getAllOffers);
router.get('/search', searchOffers);
router.get('/:id', getOfferById);

// Routes protégées pour les entreprises
router.post('/', authenticateToken, authorizeRoles('entreprise'), createOffer);
router.put('/:id', authenticateToken, authorizeRoles('entreprise'), updateOffer);
router.delete('/:id', authenticateToken, authorizeRoles('entreprise'), deleteOffer);

// Routes pour obtenir les offres d'une entreprise spécifique (publique)
router.get('/company/:companyId', getOffersByCompany);

// Routes pour la gestion des candidatures
const applicationRoutes = require('./application.routes');
router.use('/:offerId/applications', applicationRoutes);

module.exports = router;