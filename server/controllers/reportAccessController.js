const db = require('../config/db');
const { sendAccessGrantedEmail, sendAccessDeniedEmail } = require('../utils/emailService');
const { createNotification } = require('./notificationController');

// Récupérer toutes les demandes d'accès aux rapports
const getAllReportAccessRequests = (req, res) => {
  const query = `
    SELECT 
      da.id,
      da.rapport_id as report_id,
      da.etudiant_id as student_id,
      da.motif as reason,
      da.statut as status,
      da.date_demande as created_at,
      da.date_demande as updated_at,
      CONCAT(da.etudiant_nom) as student_name,
      da.titre_rapport as report_title,
      da.etudiant_email as student_email
    FROM demandes_acces da
    ORDER BY da.date_demande DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des demandes d\'accès:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la récupération des demandes d\'accès', 
        error: err.message 
      });
    }

    // Formatage des données pour le frontend
    const formattedRequests = results.map(request => ({
      id: request.id,
      reportId: request.report_id,
      studentId: request.student_id,
      reason: request.reason,
      status: request.status,
      createdAt: request.created_at,
      updatedAt: request.updated_at,
      studentName: request.student_name,
      reportTitle: request.report_title,
      studentEmail: request.student_email
    }));

    res.status(200).json(formattedRequests);
  });
};

// Autoriser l'accès à un rapport
const authorizeReportAccess = (req, res) => {
  const { requestId } = req.params;
  const adminId = req.user.id;

  // Vérifier que la demande existe
  const checkQuery = `
    SELECT da.id, da.rapport_id, da.etudiant_id, da.statut, da.motif,
           da.etudiant_email, da.etudiant_nom,
           da.titre_rapport
    FROM demandes_acces da
    WHERE da.id = ?
  `;

  db.query(checkQuery, [requestId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la vérification de la demande:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la vérification de la demande', 
        error: err.message 
      });
    }

    if (results.length === 0) {
      return res.status(404).json({ 
        message: 'Demande d\'accès non trouvée' 
      });
    }

    const request = results[0];

    // Vérifier que le rapport est en attente
    if (request.statut !== 'en_attente') {
      return res.status(400).json({ 
        message: 'Cette demande ne peut pas être autorisée' 
      });
    }

    // Mettre à jour le statut de la demande
    const updateQuery = `
      UPDATE demandes_acces 
      SET statut = 'acceptee'
      WHERE id = ?
    `;

    db.query(updateQuery, [requestId], (err, result) => {
      if (err) {
        console.error('Erreur lors de l\'autorisation de la demande:', err);
        return res.status(500).json({ 
          message: 'Erreur lors de l\'autorisation de la demande', 
          error: err.message 
        });
      }

      // Envoyer une notification par email à l'étudiant
      const downloadLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/student/archived-reports?reportId=${request.rapport_id}`;
      
      // Utiliser then/catch pour ne pas bloquer la réponse
      sendAccessGrantedEmail(
        request.etudiant_email,
        request.etudiant_nom,
        request.titre_rapport,
        downloadLink
      )
      .then(() => {
        console.log('Email d\'accès autorisé envoyé avec succès à', request.etudiant_email);
      })
      .catch(error => {
        console.error('Erreur lors de l\'envoi de l\'email d\'accès autorisé:', error);
      });

      // Créer une notification pour l'étudiant
      createNotification(
        request.etudiant_id,
        'Accès au rapport accepté',
        `Votre demande d'accès au rapport "${request.titre_rapport}" a été acceptée. Vous pouvez maintenant le télécharger.`,
        'success'
      );

      res.status(200).json({ 
        message: 'Accès autorisé avec succès',
        requestId: requestId
      });
    });
  });
};

// Refuser l'accès à un rapport
const rejectReportAccess = (req, res) => {
  const { requestId } = req.params;
  const { reason } = req.body;
  const adminId = req.user.id;

  // Vérifier que la demande existe
  const checkQuery = `
    SELECT da.id, da.rapport_id, da.etudiant_id, da.statut, da.motif,
           da.etudiant_email, da.etudiant_nom,
           da.titre_rapport
    FROM demandes_acces da
    WHERE da.id = ?
  `;

  db.query(checkQuery, [requestId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la vérification de la demande:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la vérification de la demande', 
        error: err.message 
      });
    }

    if (results.length === 0) {
      return res.status(404).json({ 
        message: 'Demande d\'accès non trouvée' 
      });
    }

    const request = results[0];

    // Vérifier que le rapport est en attente
    if (request.statut !== 'en_attente') {
      return res.status(400).json({ 
        message: 'Cette demande ne peut pas être refusée' 
      });
    }

    // Mettre à jour le statut de la demande
    const updateQuery = `
      UPDATE demandes_acces 
      SET statut = 'refusee'
      WHERE id = ?
    `;

    db.query(updateQuery, [requestId], (err, result) => {
      if (err) {
        console.error('Erreur lors du refus de la demande:', err);
        return res.status(500).json({ 
          message: 'Erreur lors du refus de la demande', 
          error: err.message 
        });
      }

      // Envoyer une notification par email à l'étudiant
      // Utiliser then/catch pour ne pas bloquer la réponse
      sendAccessDeniedEmail(
        request.etudiant_email,
        request.etudiant_nom,
        request.titre_rapport,
        reason
      )
      .then(() => {
        console.log('Email de refus d\'accès envoyé avec succès à', request.etudiant_email);
      })
      .catch(error => {
        console.error('Erreur lors de l\'envoi de l\'email de refus d\'accès:', error);
      });

      // Créer une notification pour l'étudiant
      createNotification(
        request.etudiant_id,
        'Accès au rapport refusé',
        `Votre demande d'accès au rapport "${request.titre_rapport}" a été refusée. Raison : ${reason}`,
        'error'
      );

      res.status(200).json({ 
        message: 'Accès refusé avec succès',
        requestId: requestId
      });
    });
  });
};

// Mettre à jour le statut d'une demande
const updateRequestStatus = (req, res) => {
  const { requestId } = req.params;
  const { status } = req.body;

  // Vérifier que le statut est valide
  if (!['en_attente', 'acceptee', 'refusee'].includes(status)) {
    return res.status(400).json({ 
      message: 'Statut invalide' 
    });
  }

  // Vérifier que la demande existe
  const checkQuery = `
    SELECT da.id, da.rapport_id, da.etudiant_id, da.statut, da.motif,
           da.etudiant_email, da.etudiant_nom,
           da.titre_rapport
    FROM demandes_acces da
    WHERE da.id = ?
  `;

  db.query(checkQuery, [requestId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la vérification de la demande:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la vérification de la demande', 
        error: err.message 
      });
    }

    if (results.length === 0) {
      return res.status(404).json({ 
        message: 'Demande d\'accès non trouvée' 
      });
    }

    const request = results[0];

    // Mettre à jour le statut de la demande
    const updateQuery = `
      UPDATE demandes_acces 
      SET statut = ?
      WHERE id = ?
    `;

    db.query(updateQuery, [status, requestId], (err, result) => {
      if (err) {
        console.error('Erreur lors de la mise à jour du statut:', err);
        return res.status(500).json({ 
          message: 'Erreur lors de la mise à jour du statut', 
          error: err.message 
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ 
          message: 'Demande d\'accès non trouvée' 
        });
      }

      // Envoyer l'email et créer la notification selon le statut
      if (status === 'acceptee') {
        // Envoyer une notification par email à l'étudiant
        const downloadLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/student/archived-reports?reportId=${request.rapport_id}`;
        
        // Utiliser then/catch pour ne pas bloquer la réponse
        sendAccessGrantedEmail(
          request.etudiant_email,
          request.etudiant_nom,
          request.titre_rapport,
          downloadLink
        )
        .then(() => {
          console.log('Email d\'accès autorisé envoyé avec succès à', request.etudiant_email);
        })
        .catch(error => {
          console.error('Erreur lors de l\'envoi de l\'email d\'accès autorisé:', error);
        });

        // Créer une notification pour l'étudiant
        createNotification(
          request.etudiant_id,
          'Accès au rapport accepté',
          `Votre demande d'accès au rapport "${request.titre_rapport}" a été acceptée. Vous pouvez maintenant le télécharger.`,
          'success'
        );
      } else if (status === 'refusee') {
        // Envoyer une notification par email à l'étudiant
        // Utiliser then/catch pour ne pas bloquer la réponse
        sendAccessDeniedEmail(
          request.etudiant_email,
          request.etudiant_nom,
          request.titre_rapport,
          'Votre demande a été refusée par l\'administrateur.'
        )
        .then(() => {
          console.log('Email de refus d\'accès envoyé avec succès à', request.etudiant_email);
        })
        .catch(error => {
          console.error('Erreur lors de l\'envoi de l\'email de refus d\'accès:', error);
        });

        // Créer une notification pour l'étudiant
        createNotification(
          request.etudiant_id,
          'Accès au rapport refusé',
          `Votre demande d'accès au rapport "${request.titre_rapport}" a été refusée.`,
          'error'
        );
      }

      res.status(200).json({ 
        message: 'Statut mis à jour avec succès',
        requestId: requestId,
        status: status
      });
    });
  });
};

module.exports = {
  getAllReportAccessRequests,
  authorizeReportAccess,
  rejectReportAccess,
  updateRequestStatus
};