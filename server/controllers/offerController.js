const db = require('../config/db');
const Offer = require('../models/Offer');

// Créer une nouvelle offre
const createOffer = (req, res) => {
  try {
    const companyId = req.user.id;
    const {
      titre,
      description,
      responsabilites,
      profil_recherche,
      avantages,
      lieu,
      duree,
      competences,
      remuneration,
      type_offre,
      date_publication,
      date_debut_souhaitee,
      date_expiration,
      contact_email,
      contact_phone
    } = req.body;

    // Validation des champs requis
    if (!titre || !description || !lieu || !duree) {
      return res.status(400).json({
        message: 'Les champs titre, description, lieu et durée sont obligatoires'
      });
    }

    // Préparer les données pour l'insertion
    const query = `
      INSERT INTO offres (
        titre, 
        description, 
        responsabilites,
        profil_recherche,
        avantages,
        lieu,
        duree,
        competences,
        remuneration,
        type_offre,
        date_publication,
        date_debut_souhaitee,
        date_expiration,
        contact_email,
        contact_phone,
        entreprise_id,
        entreprise_nom,
        statut,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', NOW())
    `;

    const values = [
      titre,
      description,
      responsabilites || null,
      profil_recherche || null,
      avantages || null,
      lieu,
      duree,
      competences || null,
      remuneration || null,
      type_offre || 'stage',
      date_publication || null,
      date_debut_souhaitee || null,
      date_expiration || null,
      contact_email || null,
      contact_phone || null,
      companyId,
      req.user.nom || req.user.raisonSociale || 'Entreprise',
      'published'
    ];

    db.query(query, values, (err, result) => {
      if (err) {
        console.error('Erreur lors de la création de l\'offre:', err);
        return res.status(500).json({
          message: 'Erreur lors de la création de l\'offre',
          error: err.message
        });
      }

      res.status(201).json({
        message: 'Offre créée avec succès',
        offerId: result.insertId
      });
    });
  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
};

// Obtenir toutes les offres
const getAllOffers = (req, res) => {
  try {
    const query = `
      SELECT 
        o.*, 
        u.nom as entreprise_nom,
        u.email as entreprise_email
      FROM offres o
      JOIN users u ON o.entreprise_id = u.id
      WHERE o.deleted_at IS NULL
      ORDER BY o.created_at DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Erreur lors de la récupération des offres:', err);
        return res.status(500).json({
          message: 'Erreur lors de la récupération des offres',
          error: err.message
        });
      }

      res.status(200).json(results);
    });
  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
};

// Obtenir une offre par ID
const getOfferById = (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        o.*, 
        u.nom as entreprise_nom,
        u.email as entreprise_email
      FROM offres o
      JOIN users u ON o.entreprise_id = u.id
      WHERE o.id = ? AND o.deleted_at IS NULL
    `;

    db.query(query, [id], (err, results) => {
      if (err) {
        console.error('Erreur lors de la récupération de l\'offre:', err);
        return res.status(500).json({
          message: 'Erreur lors de la récupération de l\'offre',
          error: err.message
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: 'Offre non trouvée'
        });
      }

      res.status(200).json(results[0]);
    });
  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
};

// Obtenir les offres d'une entreprise spécifique
const getOffersByCompany = (req, res) => {
  try {
    const { companyId } = req.params;

    const query = `
      SELECT 
        o.*, 
        u.nom as entreprise_nom
      FROM offres o
      JOIN users u ON o.entreprise_id = u.id
      WHERE o.entreprise_id = ? AND o.deleted_at IS NULL
      ORDER BY o.created_at DESC
    `;

    db.query(query, [companyId], (err, results) => {
      if (err) {
        console.error('Erreur lors de la récupération des offres:', err);
        return res.status(500).json({
          message: 'Erreur lors de la récupération des offres',
          error: err.message
        });
      }

      res.status(200).json(results);
    });
  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
};

// Mettre à jour une offre
const updateOffer = (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.user.id;
    const {
      titre,
      description,
      responsabilites,
      profil_recherche,
      avantages,
      lieu,
      duree,
      competences,
      remuneration,
      type_offre,
      date_publication,
      date_debut_souhaitee,
      date_expiration,
      contact_email,
      contact_phone,
      statut
    } = req.body;

    // Vérifier que l'offre appartient à l'entreprise
    const checkQuery = 'SELECT entreprise_id FROM offres WHERE id = ?';
    db.query(checkQuery, [id], (err, results) => {
      if (err) {
        console.error('Erreur lors de la vérification de l\'offre:', err);
        return res.status(500).json({
          message: 'Erreur lors de la vérification de l\'offre',
          error: err.message
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: 'Offre non trouvée'
        });
      }

      if (results[0].entreprise_id !== companyId) {
        return res.status(403).json({
          message: 'Vous n\'êtes pas autorisé à modifier cette offre'
        });
      }

      // Mettre à jour l'offre
      const updateQuery = `
        UPDATE offres 
        SET 
          titre = ?, 
          description = ?, 
          responsabilites = ?, 
          profil_recherche = ?, 
          avantages = ?, 
          lieu = ?, 
          duree = ?, 
          competences = ?, 
          remuneration = ?, 
          type_offre = ?, 
          date_publication = ?, 
          date_debut_souhaitee = ?, 
          date_expiration = ?, 
          contact_email = ?, 
          contact_phone = ?, 
          statut = ?
        WHERE id = ?
      `;

      const values = [
        titre || null,
        description || null,
        responsabilites || null,
        profil_recherche || null,
        avantages || null,
        lieu || null,
        duree || null,
        competences || null,
        remuneration || null,
        type_offre || 'stage',
        date_publication || null,
        date_debut_souhaitee || null,
        date_expiration || null,
        contact_email || null,
        contact_phone || null,
        statut || 'published',
        id
      ];

      db.query(updateQuery, values, (err, result) => {
        if (err) {
          console.error('Erreur lors de la mise à jour de l\'offre:', err);
          return res.status(500).json({
            message: 'Erreur lors de la mise à jour de l\'offre',
            error: err.message
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: 'Offre non trouvée'
          });
        }

        res.status(200).json({
          message: 'Offre mise à jour avec succès'
        });
      });
    });
  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
};

// Supprimer une offre (soft delete)
const deleteOffer = (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.user.id;

    // Vérifier que l'offre appartient à l'entreprise
    const checkQuery = 'SELECT entreprise_id FROM offres WHERE id = ?';
    db.query(checkQuery, [id], (err, results) => {
      if (err) {
        console.error('Erreur lors de la vérification de l\'offre:', err);
        return res.status(500).json({
          message: 'Erreur lors de la vérification de l\'offre',
          error: err.message
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: 'Offre non trouvée'
        });
      }

      if (results[0].entreprise_id !== companyId) {
        return res.status(403).json({
          message: 'Vous n\'êtes pas autorisé à supprimer cette offre'
        });
      }

      // Supprimer l'offre (soft delete)
      const deleteQuery = 'UPDATE offres SET deleted_at = NOW() WHERE id = ?';
      db.query(deleteQuery, [id], (err, result) => {
        if (err) {
          console.error('Erreur lors de la suppression de l\'offre:', err);
          return res.status(500).json({
            message: 'Erreur lors de la suppression de l\'offre',
            error: err.message
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: 'Offre non trouvée'
          });
        }

        res.status(200).json({
          message: 'Offre supprimée avec succès'
        });
      });
    });
  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
};

// Rechercher des offres par mot-clé
const searchOffers = (req, res) => {
  try {
    const { keyword } = req.query;

    if (!keyword) {
      return res.status(400).json({
        message: 'Le mot-clé de recherche est requis'
      });
    }

    const query = `
      SELECT 
        o.*, 
        u.nom as entreprise_nom
      FROM offres o
      JOIN users u ON o.entreprise_id = u.id
      WHERE o.deleted_at IS NULL AND (o.titre LIKE ? OR o.description LIKE ?)
      ORDER BY o.created_at DESC
    `;

    const searchKeyword = `%${keyword}%`;
    db.query(query, [searchKeyword, searchKeyword], (err, results) => {
      if (err) {
        console.error('Erreur lors de la recherche d\'offres:', err);
        return res.status(500).json({
          message: 'Erreur lors de la recherche d\'offres',
          error: err.message
        });
      }

      res.status(200).json(results);
    });
  } catch (error) {
    console.error('Erreur serveur:', error);
    res.status(500).json({
      message: 'Erreur serveur',
      error: error.message
    });
  }
};

module.exports = {
  createOffer,
  getAllOffers,
  getOfferById,
  getOffersByCompany,
  updateOffer,
  deleteOffer,
  searchOffers
};