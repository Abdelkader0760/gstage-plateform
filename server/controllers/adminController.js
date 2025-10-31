const db = require('../config/db');

// Récupérer les statistiques des rapports
const getReportStats = (req, res) => {
  const query = `
    SELECT 
      SUM(CASE WHEN statut = 'soumis' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN statut = 'validé' THEN 1 ELSE 0 END) as validated,
      SUM(CASE WHEN statut = 'rejeté' THEN 1 ELSE 0 END) as rejected,
      SUM(CASE WHEN statut = 'archivé' THEN 1 ELSE 0 END) as archived
    FROM rapports
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des statistiques:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la récupération des statistiques', 
        error: err.message 
      });
    }
    
    const stats = results[0] || { pending: 0, validated: 0, rejected: 0, archived: 0 };
    
    res.status(200).json(stats);
  });
};

// Récupérer tous les rapports avec pagination
const getAllReports = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const status = req.query.status || 'all';
  const offset = (page - 1) * limit;
  
  // Utiliser l'ID de l'utilisateur connecté pour filtrer les rapports
  const userId = req.user.id;

  let query = `
    SELECT 
      r.id,
      r.titre as title,
      r.statut as status,
      r.date_upload as created_at,
      NULL as archived_at,
      CONCAT(u.prenom, ' ', u.nom) as student_name,
      u.email as student_email
    FROM rapports r
    LEFT JOIN users u ON r.stagiaire_id = u.id
    WHERE r.entreprise_id = ?
  `;
  
  const params = [userId];
  
  if (status !== 'all') {
    query += ' AND r.statut = ?';
    params.push(status);
  }
  
  query += ' ORDER BY r.date_upload DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);
  
  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des rapports:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la récupération des rapports', 
        error: err.message 
      });
    }
    
    // Compter le nombre total de rapports pour l'utilisateur
    let countQuery = 'SELECT COUNT(*) as total FROM rapports WHERE entreprise_id = ?';
    const countParams = [userId];
    
    if (status !== 'all') {
      countQuery += ' AND statut = ?';
      countParams.push(status);
    }
    
    db.query(countQuery, countParams, (countErr, countResults) => {
      if (countErr) {
        console.error('Erreur lors du comptage des rapports:', countErr);
        return res.status(500).json({ 
          message: 'Erreur lors du comptage des rapports', 
          error: countErr.message 
        });
      }
      
      const total = countResults[0].total;
      const totalPages = Math.ceil(total / limit);
      
      res.status(200).json({
        reports: results,
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalItems: total,
          itemsPerPage: limit
        }
      });
    });
  });
};

// Archiver un rapport (nouvelle fonctionnalité principale)
const archiveReport = (req, res) => {
  const { reportId } = req.body;
  const adminId = req.user.id; // ID de l'administrateur qui archive le rapport
  
  // Vérifier que le rapport existe
  const checkQuery = 'SELECT id FROM rapports WHERE id = ?';
  
  db.query(checkQuery, [reportId], (checkErr, checkResults) => {
    if (checkErr) {
      console.error('Erreur lors de la vérification du rapport:', checkErr);
      return res.status(500).json({ 
        message: 'Erreur lors de la vérification du rapport', 
        error: checkErr.message 
      });
    }
    
    if (checkResults.length === 0) {
      return res.status(404).json({ 
        message: 'Rapport non trouvé' 
      });
    }
    
    const query = `
      UPDATE rapports 
      SET statut = 'archivé'
      WHERE id = ?
    `;
    
    db.query(query, [reportId], (err, result) => {
      if (err) {
        console.error('Erreur lors de l\'archivage du rapport:', err);
        return res.status(500).json({ 
          message: 'Erreur lors de l\'archivage du rapport', 
          error: err.message 
        });
      }
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ 
          message: 'Rapport non trouvé' 
        });
      }
      
      res.status(200).json({ 
        message: 'Rapport archivé avec succès',
        reportId: reportId,
        status: 'archived'
      });
    });
  });
};

// Désarchiver un rapport (permet de revenir à l'état précédent)
const unarchiveReport = (req, res) => {
  const { reportId } = req.body;
  
  // Vérifier que le rapport existe
  const checkQuery = 'SELECT id FROM rapports WHERE id = ? AND statut = ?';
  
  db.query(checkQuery, [reportId, 'archivé'], (checkErr, checkResults) => {
    if (checkErr) {
      console.error('Erreur lors de la vérification du rapport:', checkErr);
      return res.status(500).json({ 
        message: 'Erreur lors de la vérification du rapport', 
        error: checkErr.message 
      });
    }
    
    if (checkResults.length === 0) {
      return res.status(404).json({ 
        message: 'Rapport non trouvé ou non archivé' 
      });
    }
    
    // On remet le statut à 'soumis' par défaut lors de la désarchivage
    const query = `
      UPDATE rapports 
      SET statut = 'soumis'
      WHERE id = ? AND statut = 'archivé'
    `;
    
    db.query(query, [reportId], (err, result) => {
      if (err) {
        console.error('Erreur lors de la désarchivage du rapport:', err);
        return res.status(500).json({ 
          message: 'Erreur lors de la désarchivage du rapport', 
          error: err.message 
        });
      }
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ 
          message: 'Rapport non trouvé ou non archivé' 
        });
      }
      
      res.status(200).json({ 
        message: 'Rapport désarchivé avec succès',
        reportId: reportId,
        status: 'soumis'
      });
    });
  });
};

// Récupérer les détails d'un rapport
const getReportDetails = (req, res) => {
  const { reportId } = req.params;
  
  const query = `
    SELECT 
      r.id,
      r.titre as title,
      '' as content,
      r.fichier_pdf as file_path,
      r.statut as status,
      r.date_upload as created_at,
      NULL as archived_at,
      CONCAT(u.prenom, ' ', u.nom) as student_name,
      u.email as student_email,
      sp.school,
      sp.major
    FROM rapports r
    JOIN users u ON r.stagiaire_id = u.id
    LEFT JOIN student_profiles sp ON u.id = sp.user_id
    WHERE r.id = ?
  `;
  
  db.query(query, [reportId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des détails du rapport:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la récupération des détails du rapport', 
        error: err.message 
      });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ 
        message: 'Rapport non trouvé ou non lié à un stage' 
      });
    }
    
    res.status(200).json(results[0]);
  });
};

// Créer un rapport (réservé à l'administrateur/université)
const createReport = (req, res) => {
  console.log('Données reçues dans req.body:', req.body);
  console.log('Fichier reçu dans req.file:', req.file);
  
  // Extraire les données du formulaire
  const title = req.body.title || req.body['title'];
  const annee_academique = req.body.annee_academique || req.body['annee_academique'] || '';
  const content = req.body.content || req.body['content'];
  
  console.log('Données extraites:', { title, annee_academique, content });
  
  // Vérifier que le titre est présent (seul champ requis)
  if (!title || title.trim() === '') {
    console.log('Titre manquant ou vide. Données reçues:', { title, annee_academique, content });
    return res.status(400).json({ message: 'Le champ title est requis' });
  }
  
  // Utiliser l'ID de l'utilisateur connecté
  const userId = req.user.id;
  
  // Préparer les données du rapport
  const reportData = {
      titre: title.trim(),
      filiere: '',
      annee_academique: annee_academique.trim(),
      stagiaire_id: userId,  // Utiliser l'ID de l'utilisateur connecté
      entreprise_id: userId,  // Utiliser l'ID de l'utilisateur connecté
      statut: 'soumis',
      date_upload: new Date()
  };
  
  // Si un fichier a été uploadé
  if (req.file) {
    reportData.fichier_pdf = req.file.path;
  }
  
  const query = 'INSERT INTO rapports SET ?';
  
  db.query(query, reportData, (err, result) => {
    if (err) {
      console.error('Erreur lors de l\'insertion du rapport:', err);
      return res.status(500).json({ message: 'Erreur du serveur lors de la création du rapport', error: err.message });
    }
    
    res.status(201).json({ 
      message: 'Rapport créé avec succès.', 
      reportId: result.insertId 
    });
  });
};

module.exports = {
  getReportStats,
  getAllReports,
  archiveReport,
  unarchiveReport,
  getReportDetails,
  createReport
};