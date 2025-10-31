const express = require('express');
const router = express.Router();
const { 
  getStudentArchivedReports,
  getAllArchivedReports,
  getAllArchivedReportsForStudents,
  downloadArchivedReport
} = require('../controllers/studentArchivedReportsController');
const { authenticateToken } = require('../middleware/auth');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);

// Routes pour les rapports archivés accessibles par les étudiants
router.get('/my-archived', getStudentArchivedReports);
router.get('/authorized', getAllArchivedReports);
router.get('/all', getAllArchivedReportsForStudents);
router.get('/:reportId/download', downloadArchivedReport);

// Route racine pour vérifier le statut de l'API
router.get('/', (req, res) => {
  res.status(200).json({ message: 'Route des rapports archivés étudiant opérationnelle.' });
});


module.exports = router;