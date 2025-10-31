const express = require('express');
const router = express.Router();
const { 
  getSupervisedStudents,
  getStudentDiaries,
  getStudentReports,
  addDiaryComment,
  validateReport,
  addStudentEvaluation
} = require('../controllers/supervisorController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Appliquer l'authentification et l'autorisation pour les encadrants
router.use(authenticateToken, authorizeRoles('supervisor'));

// Routes pour la gestion des stagiaires
router.get('/students', getSupervisedStudents);
router.get('/students/:studentId/diaries', getStudentDiaries);
router.get('/students/:studentId/reports', getStudentReports);

// Routes pour l'évaluation et la validation
router.post('/diaries/comment', addDiaryComment);
router.post('/reports/validate', validateReport);
router.post('/evaluations', addStudentEvaluation);

module.exports = router;