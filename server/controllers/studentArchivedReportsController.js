const db = require('../config/db');
const fs = require('fs');
const path = require('path');

// Obtenir les rapports archivés de l'étudiant
const getStudentArchivedReports = (req, res) => {
  const studentId = req.user.id;
  console.log(`Récupération des rapports archivés pour l'étudiant ID: ${studentId}`);
  
  const query = `
    SELECT 
      r.id,
      r.titre as title,
      r.fichier_pdf as file_path,
      r.statut as status,
      r.date_upload as created_at
    FROM rapports r
    WHERE r.stagiaire_id = ? AND r.statut = 'archivé'
    ORDER BY r.date_upload DESC
  `;
  
  db.query(query, [studentId], (err, results) => {
    if (err) {
      console.error('Erreur SQL lors de la récupération des rapports archivés:', err);
      return res.status(500).json({ 
        message: 'Erreur du serveur lors de la récupération des rapports archivés', 
        error: err.message 
      });
    }
    
    console.log(`Rapports archivés trouvés pour l'étudiant ${studentId}:`, results.length);
    res.status(200).json(results);
  });
};

// Obtenir tous les rapports archivés (pour les étudiants - avec autorisation)
const getAllArchivedReports = (req, res) => {
  const studentId = req.user?.id;
  console.log('--- [DEBUG] Vérification des autorisations ---');
  console.log(`Récupération des rapports archivés autorisés pour l'étudiant ID: ${studentId}`);
  console.log('Contenu du token utilisateur (req.user):', req.user);
  
  // Vérifier si l'étudiant a l'autorisation d'accéder à ces rapports
  const checkAuthorizationQuery = `
    SELECT da.rapport_id
    FROM demandes_acces da
    WHERE da.etudiant_id = ? AND da.statut = 'acceptee'
  `;
  
  console.log('Requête SQL de vérification des autorisations:', checkAuthorizationQuery);
  console.log('Paramètres SQL:', [studentId]);
  db.query(checkAuthorizationQuery, [studentId], (err, authorizedReports) => {
    if (err) {
      console.error('❌ [DEBUG] Erreur SQL lors de la vérification des autorisations:', err);
      return res.status(500).json({ 
        message: 'Erreur du serveur lors de la vérification des autorisations', 
        error: err.message,
        sql: checkAuthorizationQuery,
        params: [studentId],
        user: req.user
      });
    }
    
    console.log(`Rapports autorisés trouvés pour l'étudiant ${studentId}:`, authorizedReports.length);
    
    // Créer un tableau des IDs de rapports autorisés
    const authorizedReportIds = authorizedReports.map(report => report.rapport_id);
    console.log('IDs des rapports autorisés:', authorizedReportIds);
    
    // Si aucun rapport autorisé, renvoyer un tableau vide
    if (authorizedReportIds.length === 0) {
      console.log(`[DEBUG] Aucun rapport autorisé trouvé pour l'étudiant ${studentId}`);
      return res.status(200).json([]);
    }
    
    // Récupérer les détails des rapports archivés autorisés
    const placeholders = authorizedReportIds.map(() => '?').join(',');
    const query = `
      SELECT 
        r.id,
        r.titre as title,
        r.fichier_pdf as file_path,
        r.statut as status,
        r.date_upload as created_at,
        CASE 
          WHEN u.id IS NOT NULL THEN CONCAT(u.prenom, ' ', u.nom)
          ELSE 'Stagiaire supprimé'
        END as student_name
      FROM rapports r
      LEFT JOIN users u ON r.stagiaire_id = u.id
      WHERE r.statut = 'archivé' AND r.id IN (${placeholders})
      ORDER BY r.date_upload DESC
    `;
    
    const params = authorizedReportIds;
    
    db.query(query, params, (err, results) => {
      if (err) {
        console.error('❌ [DEBUG] Erreur SQL lors de la récupération des rapports archivés:', err);
        console.log('Requête SQL utilisée:', query);
        console.log('Paramètres SQL:', params);
        return res.status(500).json({ 
          message: 'Erreur du serveur lors de la récupération des rapports archivés', 
          error: err.message,
          sql: query,
          params,
          user: req.user
        });
      }
      
      console.log(`Rapports archivés récupérés pour l'étudiant ${studentId}:`, results.length);
      res.status(200).json(results);
    });
  });
};

// Obtenir TOUS les rapports archivés (nouvelle fonction pour afficher tous les rapports archivés)
const getAllArchivedReportsForStudents = (req, res) => {
  console.log('Récupération de tous les rapports archivés pour les étudiants');
  
  const query = `
    SELECT 
      r.id,
      r.titre as title,
      r.fichier_pdf as file_path,
      r.statut as status,
      r.date_upload as created_at,
      CONCAT(u.prenom, ' ', u.nom) as student_name
    FROM rapports r
    JOIN users u ON r.stagiaire_id = u.id
    WHERE r.statut = 'archivé'
    ORDER BY r.date_upload DESC
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Erreur SQL lors de la récupération de tous les rapports archivés:', err);
      return res.status(500).json({ 
        message: 'Erreur du serveur lors de la récupération des rapports archivés', 
        error: err.message 
      });
    }
    
    console.log(`Tous les rapports archivés récupérés:`, results.length);
    res.status(200).json(results);
  });
};

// Télécharger un rapport archivé autorisé
const downloadArchivedReport = (req, res) => {
  const studentId = req.user.id;
  const reportId = req.params.reportId;
  
  console.log(`Tentative de téléchargement du rapport ID: ${reportId} par l'étudiant ID: ${studentId}`);
  
  // Vérifier si le rapport appartient à l'étudiant (prioritaire sur l'autorisation)
  const checkOwnershipQuery = `
    SELECT r.id
    FROM rapports r
    WHERE r.id = ? AND r.stagiaire_id = ? AND r.statut = 'archivé'
  `;
  
  db.query(checkOwnershipQuery, [reportId, studentId], (err, results) => {
    if (err) {
      console.error('Erreur SQL lors de la vérification de la propriété:', err);
      return res.status(500).json({ 
        message: 'Erreur du serveur lors de la vérification de la propriété', 
        error: err.message 
      });
    }
    
    // Si le rapport appartient à l'étudiant, autoriser le téléchargement
    if (results.length > 0) {
      console.log(`Propriété confirmée: l'étudiant ${studentId} possède le rapport ${reportId}`);
      return getAndSendReport(res, reportId);
    }
    
    // Sinon, vérifier si l'étudiant a l'autorisation d'accéder à ce rapport
    const checkAuthorizationQuery = `
      SELECT da.id
      FROM demandes_acces da
      WHERE da.etudiant_id = ? AND da.rapport_id = ? AND da.statut = 'acceptee'
    `;
    
    db.query(checkAuthorizationQuery, [studentId, reportId], (err, results) => {
      if (err) {
        console.error('Erreur SQL lors de la vérification de l\'autorisation:', err);
        return res.status(500).json({ 
          message: 'Erreur du serveur lors de la vérification de l\'autorisation', 
          error: err.message 
        });
      }
      
      // Si l'étudiant n'a pas l'autorisation, retourner une erreur
      if (results.length === 0) {
        console.log(`Accès refusé: l'étudiant ${studentId} n'a pas l'autorisation pour le rapport ${reportId}`);
        return res.status(403).json({ 
          message: 'Vous n\'avez pas l\'autorisation d\'accéder à ce rapport' 
        });
      }
      
      // Autorisation confirmée, envoyer le rapport
      console.log(`Autorisation confirmée: l'étudiant ${studentId} peut accéder au rapport ${reportId}`);
      getAndSendReport(res, reportId);
    });
  });
};

// Fonction utilitaire pour récupérer et envoyer un rapport
const getAndSendReport = (res, reportId) => {
  // Récupérer les détails du rapport
  const getReportQuery = `
    SELECT 
      r.id,
      r.titre as title,
      r.fichier_pdf as file_path,
      r.statut as status
    FROM rapports r
    WHERE r.id = ? AND r.statut = 'archivé'
  `;
  
  db.query(getReportQuery, [reportId], (err, results) => {
    if (err) {
      console.error('Erreur SQL lors de la récupération du rapport:', err);
      return res.status(500).json({ 
        message: 'Erreur du serveur lors de la récupération du rapport', 
        error: err.message 
      });
    }
    
    if (results.length === 0) {
      console.log(`Rapport non trouvé ou non archivé: ${reportId}`);
      return res.status(404).json({ 
        message: 'Rapport non trouvé ou non archivé' 
      });
    }
    
    const report = results[0];
    
    // Vérifier si le fichier existe
    if (!report.file_path || !fs.existsSync(report.file_path)) {
      console.log(`Fichier du rapport non trouvé: ${report.file_path}`);
      return res.status(404).json({ 
        message: 'Fichier du rapport non trouvé' 
      });
    }
    
    // Envoyer le fichier avec un nom plus descriptif
    const fileName = `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}_${reportId}.pdf`;
    console.log(`Envoi du fichier: ${report.file_path} avec le nom: ${fileName}`);
    res.download(report.file_path, fileName, (err) => {
      if (err) {
        console.error('Erreur lors de l\'envoi du fichier:', err);
        return res.status(500).json({ 
          message: 'Erreur lors de l\'envoi du fichier', 
          error: err.message 
        });
      }
    });
  });
};

module.exports = {
  getStudentArchivedReports,
  getAllArchivedReports,
  getAllArchivedReportsForStudents,
  downloadArchivedReport
};