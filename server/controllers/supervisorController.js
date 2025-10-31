const db = require('../config/db');

// Obtenir les stagiaires suivis par l'encadrant
const getSupervisedStudents = (req, res) => {
  const supervisorId = req.user.id;
  
  const query = `
    SELECT 
      i.id as internship_id,
      i.start_date,
      i.end_date,
      i.status as internship_status,
      u.id as student_id,
      u.name as student_name,
      u.email as student_email,
      sp.phone as student_phone,
      sp.school as student_school,
      sp.major as student_major,
      sp.year as student_year,
      o.title as offer_title,
      o.company_id,
      c.name as company_name
    FROM internships i
    JOIN users u ON i.student_id = u.id
    JOIN student_profiles sp ON u.id = sp.user_id
    JOIN offers o ON i.offer_id = o.id
    JOIN users c ON o.company_id = c.id
    WHERE i.supervisor_id = ?
    ORDER BY i.created_at DESC
  `;
  
  db.query(query, [supervisorId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    res.status(200).json(results);
  });
};

// Obtenir les journaux de bord d'un stagiaire
const getStudentDiaries = (req, res) => {
  const { studentId } = req.params;
  const supervisorId = req.user.id;
  
  // Vérifier que l'étudiant est suivi par cet encadrant
  const checkQuery = `
    SELECT i.id 
    FROM internships i
    WHERE i.student_id = ? AND i.supervisor_id = ?
  `;
  
  db.query(checkQuery, [studentId, supervisorId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(403).json({ message: 'Vous n\'êtes pas l\'encadrant de cet étudiant' });
    }
    
    // Récupérer les journaux de bord
    const query = `
      SELECT d.*, u.name as student_name
      FROM diaries d
      JOIN users u ON d.student_id = u.id
      WHERE d.student_id = ? AND d.internship_id = ?
      ORDER BY d.date DESC
    `;
    
    db.query(query, [studentId, results[0].id], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      res.status(200).json(results);
    });
  });
};

// Obtenir les rapports d'un stagiaire
const getStudentReports = (req, res) => {
  const { studentId } = req.params;
  const supervisorId = req.user.id;
  
  // Vérifier que l'étudiant est suivi par cet encadrant
  const checkQuery = `
    SELECT i.id 
    FROM internships i
    WHERE i.student_id = ? AND i.supervisor_id = ?
  `;
  
  db.query(checkQuery, [studentId, supervisorId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(403).json({ message: 'Vous n\'êtes pas l\'encadrant de cet étudiant' });
    }
    
    // Récupérer les rapports
    const query = `
      SELECT r.*, u.name as student_name
      FROM rapports r
      JOIN users u ON r.student_id = u.id
      WHERE r.student_id = ? AND r.internship_id = ?
      ORDER BY r.created_at DESC
    `;
    
    db.query(query, [studentId, results[0].id], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      res.status(200).json(results);
    });
  });
};

// Ajouter un commentaire à un journal de bord
const addDiaryComment = (req, res) => {
  const { diaryId, comment } = req.body;
  const supervisorId = req.user.id;
  
  // Vérifier que le journal de bord appartient à un stagiaire suivi
  const checkQuery = `
    SELECT d.id
    FROM diaries d
    JOIN internships i ON d.internship_id = i.id
    WHERE d.id = ? AND i.supervisor_id = ?
  `;
  
  db.query(checkQuery, [diaryId, supervisorId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(403).json({ message: 'Vous n\'avez pas les permissions nécessaires' });
    }
    
    // Mettre à jour le statut et ajouter le commentaire
    const updateQuery = `
      UPDATE diaries 
      SET status = 'validated', comment = ?, updated_at = NOW()
      WHERE id = ?
    `;
    
    db.query(updateQuery, [comment, diaryId], (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Journal de bord non trouvé' });
      }
      
      res.status(200).json({ message: 'Commentaire ajouté avec succès' });
    });
  });
};

// Valider un rapport
const validateReport = (req, res) => {
  const { reportId } = req.body;
  const supervisorId = req.user.id;
  
  // Vérifier que le rapport appartient à un stagiaire suivi
  const checkQuery = `
    SELECT r.id
    FROM rapports r
    JOIN internships i ON r.internship_id = i.id
    WHERE r.id = ? AND i.supervisor_id = ?
  `;
  
  db.query(checkQuery, [reportId, supervisorId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(403).json({ message: 'Vous n\'avez pas les permissions nécessaires' });
    }
    
    // Mettre à jour le statut du rapport
    const updateQuery = `
      UPDATE reports 
      SET status = 'validated', updated_at = NOW()
      WHERE id = ?
    `;
    
    db.query(updateQuery, [reportId], (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Rapport non trouvé' });
      }
      
      res.status(200).json({ message: 'Rapport validé avec succès' });
    });
  });
};

// Ajouter une évaluation pour un stagiaire
const addStudentEvaluation = (req, res) => {
  const { internshipId, rating, comment } = req.body;
  const supervisorId = req.user.id;
  
  // Vérifier que l'encadrant suit ce stage
  const checkQuery = `
    SELECT i.id
    FROM internships i
    WHERE i.id = ? AND i.supervisor_id = ?
  `;
  
  db.query(checkQuery, [internshipId, supervisorId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(403).json({ message: 'Vous n\'êtes pas l\'encadrant de ce stage' });
    }
    
    // Ajouter l'évaluation
    const insertQuery = `
      INSERT INTO evaluations (internship_id, evaluator_id, type, rating, comment)
      VALUES (?, ?, 'supervisor', ?, ?)
    `;
    
    db.query(insertQuery, [internshipId, supervisorId, rating, comment], (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      res.status(201).json({ 
        message: 'Évaluation ajoutée avec succès',
        evaluationId: result.insertId
      });
    });
  });
};

module.exports = {
  getSupervisedStudents,
  getStudentDiaries,
  getStudentReports,
  addDiaryComment,
  validateReport,
  addStudentEvaluation
};