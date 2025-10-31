const db = require('../config/db');

/**
 * Obtenir toutes les candidatures pour les offres de l'entreprise connectée
 */
const getCompanyApplications = (req, res) => {
  const companyId = req.user.id;

  const query = `
    SELECT 
      c.id AS candidature_id,
      c.statut AS candidature_statut,
      c.date_candidature,
      c.disponibilite,
      u.id AS etudiant_id,
      u.nom AS etudiant_nom,
      u.prenom AS etudiant_prenom,
      u.email AS etudiant_email,
      u.telephone AS etudiant_telephone,
      ep.filiere AS etudiant_filiere,
      o.id AS offre_id,
      o.titre AS offre_titre,
      c.lettre_motivation,
      c.cv_path AS cv_chemin,
      c.cv AS cv_nom
    FROM candidatures c
    JOIN users u ON c.etudiant_id = u.id
    LEFT JOIN etudiant_profil ep ON u.id = ep.user_id
    JOIN offres o ON c.offre_id = o.id
    WHERE o.entreprise_id = ?
    ORDER BY c.date_candidature DESC
  `;

  db.query(query, [companyId], (err, results) => {
    if (err) {
      console.error('❌ Erreur dans getCompanyApplications :', err);
      return res.status(500).json({ message: 'Erreur serveur lors du chargement des candidatures' });
    }
    res.status(200).json(results);
  });
};

/**
 * Mettre à jour le statut d'une candidature
 */
const updateApplicationStatus = (req, res) => {
  const { applicationId, status } = req.body;
  const companyId = req.user.id;

  const validStatuses = ['en attente', 'accepté', 'refusé', 'entretien'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message: 'Statut invalide',
      validValues: validStatuses
    });
  }

  const id = Number(applicationId);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ message: 'ID de candidature invalide' });
  }

  const checkQuery = `
    SELECT c.id
    FROM candidatures c
    JOIN offres o ON c.offre_id = o.id
    WHERE c.id = ? AND o.entreprise_id = ?
  `;

  db.query(checkQuery, [id, companyId], (err, results) => {
    if (err) {
      console.error('❌ Erreur vérification statut :', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Candidature introuvable ou non autorisée' });
    }

    const updateQuery = 'UPDATE candidatures SET statut = ? WHERE id = ?';
    db.query(updateQuery, [status, id], (err) => {
      if (err) {
        console.error('❌ Erreur mise à jour :', err);
        return res.status(500).json({ message: 'Échec de la mise à jour' });
      }
      res.status(200).json({ message: 'Statut mis à jour avec succès' });
    });
  });
};

/**
 * Obtenir les détails d'une candidature spécifique
 */
const getApplicationDetails = (req, res) => {
  const { applicationId } = req.params;
  const companyId = req.user.id;

  const id = Number(applicationId);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ message: 'ID de candidature invalide' });
  }

  const query = `
    SELECT 
      c.id AS candidature_id,
      c.statut AS candidature_statut,
      c.date_candidature,
      c.disponibilite,
      c.lettre_motivation,
      c.cv_path AS cv_chemin,
      c.cv AS cv_nom,
      u.id AS etudiant_id,
      u.nom AS etudiant_nom,
      u.prenom AS etudiant_prenom,
      u.email AS etudiant_email,
      u.telephone AS etudiant_telephone,
      ep.filiere AS etudiant_filiere,
      ep.annee_etude,
      ep.competences,
      o.id AS offre_id,
      o.titre AS offre_titre,
      o.description AS offre_description,
      o.duree AS duree_offre,
      o.statut AS statut_offre
    FROM candidatures c
    JOIN users u ON c.etudiant_id = u.id
    LEFT JOIN etudiant_profil ep ON u.id = ep.user_id
    JOIN offres o ON c.offre_id = o.id
    WHERE c.id = ? AND o.entreprise_id = ?
  `;

  db.query(query, [id, companyId], (err, results) => {
    if (err) {
      console.error('❌ Erreur dans getApplicationDetails :', err);
      return res.status(500).json({ message: 'Erreur serveur lors du chargement des détails' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Candidature introuvable ou accès non autorisé' });
    }
    res.status(200).json(results[0]);
  });
};

/**
 * Envoyer une réponse personnalisée à un candidat
 */
const sendResponseToCandidate = (req, res) => {
  const { applicationId, message, responseType } = req.body;
  const companyId = req.user.id;

  const validTypes = ['acceptation', 'rejet', 'information'];
  if (!validTypes.includes(responseType)) {
    return res.status(400).json({ message: 'Type de réponse invalide', validTypes });
  }
  if (!message?.trim()) {
    return res.status(400).json({ message: 'Le message ne peut pas être vide' });
  }

  const id = Number(applicationId);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ message: 'ID de candidature invalide' });
  }

  // Vérifier que la candidature existe et appartient à l'entreprise
  const checkQuery = `
    SELECT 
      u.email AS student_email,
      CONCAT(u.prenom, ' ', u.nom) AS student_name,
      o.titre AS offer_title
    FROM candidatures c
    JOIN users u ON c.etudiant_id = u.id
    JOIN offres o ON c.offre_id = o.id
    WHERE c.id = ? AND o.entreprise_id = ?
  `;

  db.query(checkQuery, [id, companyId], (err, results) => {
    if (err) {
      console.error('❌ Erreur vérification réponse :', err);
      return res.status(500).json({ message: 'Erreur serveur' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Candidature non trouvée ou non autorisée' });
    }

    const { student_email, student_name, offer_title } = results[0];

    // 🔔 Simuler l'envoi d'email (remplacez par Nodemailer en production)
    console.log(`📧 [EMAIL SIMULÉ] À: ${student_email}`);
    console.log(`   Sujet: Réponse à votre candidature - "${offer_title}"`);
    console.log(`   Type: ${responseType}`);
    console.log(`   Message: ${message}`);

    // ⚠️ Cette table DOIT exister : reponses_candidatures
    const insertQuery = `
      INSERT INTO reponses_candidatures (candidature_id, type_reponse, message, envoye_par)
      VALUES (?, ?, ?, ?)
    `;

    db.query(insertQuery, [id, responseType, message, companyId], (err, result) => {
      if (err) {
        console.error('❌ ERREUR CRITIQUE (reponses_candidatures) :', err);
        return res.status(500).json({
          message: 'Impossible d’enregistrer la réponse',
          error: err.message // visible en dev
        });
      }

      res.status(201).json({
        message: 'Réponse envoyée avec succès',
        responseId: result.insertId
      });
    });
  });
};

module.exports = {
  getCompanyApplications,
  updateApplicationStatus,
  getApplicationDetails,
  sendResponseToCandidate
};