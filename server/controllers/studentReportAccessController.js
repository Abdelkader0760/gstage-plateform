const db = require('../config/db');

// Créer une demande d'accès à un rapport (pour les étudiants)
const createReportAccessRequest = (req, res) => {
  const studentId = req.user.id;
  const { reportId, reason } = req.body;
  
  // Vérifier que toutes les données requises sont présentes
  if (!reportId || !reason) {
    return res.status(400).json({ 
      message: 'Les champs reportId et reason sont requis' 
    });
  }
  
  // Vérifier que le rapport existe et est archivé
  const checkReportQuery = `
    SELECT id, statut 
    FROM rapports 
    WHERE id = ? AND statut = 'archivé'
  `;
  
  db.query(checkReportQuery, [reportId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la vérification du rapport:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la vérification du rapport', 
        error: err.message 
      });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ 
        message: 'Rapport non trouvé ou non archivé' 
      });
    }
    
    // Vérifier si une demande existe déjà pour ce rapport et cet étudiant
    // MODIFICATION : Renforcer la restriction pour qu'un étudiant ne puisse faire qu'une seule demande
    const checkRequestQuery = `
      SELECT id, statut
      FROM demandes_acces 
      WHERE rapport_id = ? AND etudiant_id = ?
    `;
    
    db.query(checkRequestQuery, [reportId, studentId], (err, results) => {
      if (err) {
        console.error('Erreur lors de la vérification de la demande existante:', err);
        return res.status(500).json({ 
          message: 'Erreur lors de la vérification de la demande existante', 
          error: err.message 
        });
      }
      
      // Vérifier si une demande existe déjà et son statut
      if (results.length > 0) {
        const existingRequest = results[0];
        
        // Si la demande est encore en attente, refuser la nouvelle demande
        if (existingRequest.statut === 'en_attente') {
          return res.status(400).json({ 
            message: 'Une demande d\'accès pour ce rapport est déjà en attente',
            requestStatus: 'pending'
          });
        }
        
        // Si l'accès a déjà été autorisé, refuser la nouvelle demande
        if (existingRequest.statut === 'acceptee') {
          return res.status(400).json({ 
            message: 'Vous avez déjà accès à ce rapport',
            requestStatus: 'authorized'
          });
        }
        
        // Si la demande a été refusée, autoriser une nouvelle demande
        // (continuer l'exécution normale)
      }
      
      // Récupérer les informations de l'étudiant
      const getUserQuery = `
        SELECT nom, email FROM users WHERE id = ?
      `;
      
      db.query(getUserQuery, [studentId], (err, userResults) => {
        if (err) {
          console.error('Erreur lors de la récupération des informations de l\'étudiant:', err);
          return res.status(500).json({ 
            message: 'Erreur lors de la récupération des informations de l\'étudiant', 
            error: err.message 
          });
        }

        // Récupérer les informations du rapport
        const getReportQuery = `
          SELECT titre FROM rapports WHERE id = ?
        `;
        
        db.query(getReportQuery, [reportId], (err, reportResults) => {
          if (err) {
            console.error('Erreur lors de la récupération des informations du rapport:', err);
            return res.status(500).json({ 
              message: 'Erreur lors de la récupération des informations du rapport', 
              error: err.message 
            });
          }

          // Créer la demande d'accès
          const insertQuery = `
            INSERT INTO demandes_acces (
              etudiant_id, 
              etudiant_nom, 
              etudiant_email, 
              rapport_id, 
              motif, 
              titre_rapport, 
              statut, 
              date_demande
            ) VALUES (
              ?, ?, ?, ?, ?, ?, 'en_attente', NOW()
            )
          `;
          
          const values = [
            studentId,
            userResults[0].nom,
            userResults[0].email,
            reportId,
            reason,
            reportResults[0].titre
          ];
          
          db.query(insertQuery, values, (err, result) => {
            if (err) {
              console.error('Erreur lors de la création de la demande d\'accès:', err);
              return res.status(500).json({ 
                message: 'Erreur lors de la création de la demande d\'accès', 
                error: err.message 
              });
            }
            
            res.status(201).json({ 
              message: 'Demande d\'accès soumise avec succès',
              requestId: result.insertId
            });
          });
        });
      });
    });
  });
};

// Récupérer les demandes d'accès d'un étudiant
const getStudentReportAccessRequests = (req, res) => {
  const studentId = req.user.id;
  
  const query = `
    SELECT 
      da.id,
      da.etudiant_id,
      da.etudiant_nom,
      da.etudiant_email,
      da.rapport_id,
      da.motif,
      da.titre_rapport,
      da.statut,
      da.lien_acces,
      da.fichier_reponse,
      DATE_FORMAT(da.date_demande, '%Y-%m-%d') as date_demande
    FROM demandes_acces da
    WHERE da.etudiant_id = ?
    ORDER BY da.date_demande DESC
  `;
  
  db.query(query, [studentId], (err, results) => {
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
      etudiantId: request.etudiant_id,
      etudiantNom: request.etudiant_nom,
      etudiantEmail: request.etudiant_email,
      rapportId: request.rapport_id,
      motif: request.motif,
      titreRapport: request.titre_rapport,
      statut: request.statut,
      lienAcces: request.lien_acces,
      fichierReponse: request.fichier_reponse,
      dateDemande: request.date_demande
    }));
    
    res.status(200).json(formattedRequests);
  });
};

module.exports = {
  createReportAccessRequest,
  getStudentReportAccessRequests
};