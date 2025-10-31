const db = require('../config/db');

// Obtenir les rapports de l'étudiant connecté
const getStudentReports = (req, res) => {
  const studentId = req.user.id;

  const query = 'SELECT * FROM rapports WHERE stagiaire_id = ? ORDER BY date_upload DESC';

  db.query(query, [studentId], (err, results) => {
    if (err) {
      console.error('❌ Erreur getStudentReports:', err);
      return res.status(500).json({ message: 'Erreur serveur', error: err.message });
    }
    res.status(200).json(results);
  });
};

// Obtenir tous les rapports (pour université ou admin)
// Obtenir les rapports ajoutés par l'université connectée
const getAllReports = (req, res) => {
  if (req.user.role !== 'universite' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Accès non autorisé' });
  }

  const userId = req.user.id;

  const query = `
    SELECT r.*, 
           CONCAT(u.prenom, ' ', u.nom) AS student_name,
           u.email AS student_email
    FROM rapports r
    LEFT JOIN users u ON r.stagiaire_id = u.id
    WHERE r.entreprise_id = ? 
      AND r.stagiaire_id IS NULL
    ORDER BY r.date_upload DESC
  `;

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error('❌ Erreur getAllReports:', err);
      return res.status(500).json({ message: 'Erreur serveur', error: err.message });
    }
    res.status(200).json(results);
  });
};


// Créer un rapport (réservé à l'université ou admin)
const createReport = (req, res) => {
  if (req.user.role !== 'universite' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Seule l\'université peut créer des rapports' });
  }

  const { title } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ message: 'Le titre du rapport est requis' });
  }

  // Récupérer l'ID de l'utilisateur connecté comme fallback pour entreprise_id
  const createdBy = req.user.id;

  // Déterminer le fichier
  const fichier_pdf = req.file ? req.file.path : null;

  // Créer un rapport sans stagiaire associé
  insertReport(res, {
    titre: title.trim(),
    fichier_pdf,
    filiere: '',
    annee_academique: '',
    stagiaire_id: null, // Toujours NULL pour les rapports créés par l'université
    entreprise_id: createdBy,
    statut: 'soumis'
  });
};

// Fonction utilitaire d'insertion
const insertReport = (res, data) => {
  const query = 'INSERT INTO rapports SET ?';

  db.query(query, data, (err, result) => {
    if (err) {
      console.error('❌ Erreur SQL insertion rapport:', err);
      return res.status(500).json({
        message: 'Échec de la création du rapport',
        error: err.message
      });
    }
    res.status(201).json({
      message: 'Rapport créé avec succès',
      reportId: result.insertId
    });
  });
};

// Mettre à jour le statut d'un rapport
const updateReportStatus = (req, res) => {
  if (req.user.role !== 'universite' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Seule l\'université peut modifier les rapports' });
  }

  const { reportId, status } = req.body;

  const validStatuses = ['soumis', 'en attente', 'validé', 'rejeté', 'archivé'];
  if (!reportId || !status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Données invalides', validStatuses });
  }

  const query = 'UPDATE rapports SET statut = ? WHERE id = ?';
  db.query(query, [status, reportId], (err, result) => {
    if (err) {
      console.error('❌ Erreur mise à jour statut:', err);
      return res.status(500).json({ message: 'Erreur serveur', error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Rapport non trouvé' });
    }
    res.status(200).json({ message: 'Statut mis à jour avec succès' });
  });
};

// Supprimer un rapport
const deleteReport = (req, res) => {
  if (req.user.role !== 'universite' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Suppression non autorisée' });
  }

  const { reportId } = req.params;
  if (!reportId) {
    return res.status(400).json({ message: 'ID du rapport requis' });
  }

  // Récupérer le chemin du fichier avant suppression
  const checkQuery = 'SELECT fichier_pdf FROM rapports WHERE id = ?';
  db.query(checkQuery, [reportId], (err, results) => {
    if (err) {
      console.error('❌ Erreur avant suppression:', err);
      return res.status(500).json({ message: 'Erreur serveur', error: err.message });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Rapport non trouvé' });
    }

    const filePath = results[0].fichier_pdf;

    // Supprimer dans la base
    const deleteQuery = 'DELETE FROM rapports WHERE id = ?';
    db.query(deleteQuery, [reportId], (err, result) => {
      if (err) {
        console.error('❌ Erreur suppression DB:', err);
        return res.status(500).json({ message: 'Erreur serveur', error: err.message });
      }

      // Supprimer le fichier physique (optionnel)
      if (filePath) {
        const fs = require('fs');
        fs.unlink(filePath, (unlinkErr) => {
          if (unlinkErr) {
            console.warn('⚠️ Fichier non supprimé:', unlinkErr.message);
          }
        });
      }

      res.status(200).json({ message: 'Rapport supprimé avec succès' });
    });
  });
};

// Archiver un rapport (facultatif, car updateReportStatus suffit)
// Archiver un rapport (l'université ne peut archiver que ses propres rapports)
const archiveReport = (req, res) => {
  if (req.user.role !== 'universite' && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Archivage non autorisé' });
  }

  const { reportId } = req.body;
  const userId = req.user.id;

  if (!reportId) {
    return res.status(400).json({ message: 'ID du rapport requis' });
  }

  // Vérifier que le rapport appartient à l'université
  const checkQuery = 'SELECT id FROM rapports WHERE id = ? AND entreprise_id = ? AND stagiaire_id IS NULL';
  db.query(checkQuery, [reportId, userId], (err, results) => {
    if (err) {
      console.error('❌ Erreur vérification avant archivage:', err);
      return res.status(500).json({ message: 'Erreur serveur', error: err.message });
    }

    if (results.length === 0) {
      return res.status(403).json({ message: 'Vous ne pouvez archiver que vos propres rapports' });
    }

    // Mise à jour du statut
    const updateQuery = 'UPDATE rapports SET statut = "archivé" WHERE id = ?';
    db.query(updateQuery, [reportId], (err, result) => {
      if (err) {
        console.error('❌ Erreur archivage:', err);
        return res.status(500).json({ message: 'Erreur serveur', error: err.message });
      }
      res.status(200).json({ message: 'Rapport archivé avec succès' });
    });
  });
};


module.exports = {
  getStudentReports,
  getAllReports,
  createReport,
  updateReportStatus,
  deleteReport,
  archiveReport
};