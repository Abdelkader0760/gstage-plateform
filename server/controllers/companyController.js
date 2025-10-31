const db = require('../config/db');

// Obtenir le profil de l'entreprise
const getCompanyProfile = (req, res) => {
  const userId = req.user.id;
  
  const query = `
    SELECT ep.*, u.nom as company_name, u.email as company_email, u.telephone as company_phone
    FROM entreprise_profil ep
    JOIN users u ON ep.user_id = u.id
    WHERE ep.user_id = ?
  `;
  
  db.query(query, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ message: 'Profil non trouvé' });
    }
    
    // Mapper les champs de la base de données aux noms attendus par le frontend
    const profileData = {
      // Champs de la table entreprise_profil
      user_id: results[0].user_id,
      nom_entreprise: results[0].nom_entreprise,
      secteur: results[0].secteur,
      adresse: results[0].adresse,
      responsable_rh: results[0].responsable_rh,
      telephone: results[0].telephone,
      description: results[0].description,
      
      // Champs de la table users
      company_name: results[0].company_name,
      company_email: results[0].company_email,
      company_phone: results[0].company_phone,
      
      // Mapping pour le frontend
      companyName: results[0].company_name || results[0].nom_entreprise || '',
      companyEmail: results[0].company_email || '',
      phone: results[0].responsable_rh || results[0].telephone || '',
      address: results[0].adresse || '',
      sector: results[0].secteur || '',
      description: results[0].description || ''
    };
    
    res.status(200).json(profileData);
  });
};

// Mettre à jour le profil de l'entreprise
const updateCompanyProfile = (req, res) => {
  const userId = req.user.id;
  const { phone, address, description, sector } = req.body;
  const logoPath = req.file ? req.file.path : null;
  
  // Vérifier si le profil existe déjà
  const checkQuery = 'SELECT user_id FROM entreprise_profil WHERE user_id = ?';
  
  db.query(checkQuery, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      // Créer un nouveau profil
      const insertQuery = `
        INSERT INTO entreprise_profil (user_id, secteur, adresse, description, telephone)
        VALUES (?, ?, ?, ?, ?)
      `;
      
      db.query(insertQuery, [userId, sector, address, description, phone], (err, result) => {
        if (err) {
          return res.status(500).json({ message: 'Erreur du serveur', error: err });
        }
        
        res.status(201).json({ message: 'Profil créé avec succès' });
      });
    } else {
      // Mettre à jour le profil existant
      const updateQuery = `
        UPDATE entreprise_profil 
        SET secteur = ?, adresse = ?, description = ?, telephone = ?
        WHERE user_id = ?
      `;
      
      db.query(updateQuery, [sector, address, description, phone, userId], (err, result) => {
        if (err) {
          return res.status(500).json({ message: 'Erreur du serveur', error: err });
        }
        
        res.status(200).json({ message: 'Profil mis à jour avec succès' });
      });
    }
  });
};

// Évaluer un stagiaire
const evaluateIntern = (req, res) => {
  const { internshipId, rating, comment } = req.body;
  const companyId = req.user.id;
  
  // Vérifier que l'entreprise est associée à ce stage
  const checkQuery = `
    SELECT i.id
    FROM internships i
    JOIN offers o ON i.offer_id = o.id
    WHERE i.id = ? AND o.entreprise_id = ?
  `;
  
  db.query(checkQuery, [internshipId, companyId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(403).json({ message: 'Vous n\'êtes pas l\'entreprise associée à ce stage' });
    }
    
    // Ajouter l'évaluation
    const insertQuery = `
      INSERT INTO evaluations (internship_id, evaluator_id, type, rating, comment)
      VALUES (?, ?, 'company', ?, ?)
    `;
    
    db.query(insertQuery, [internshipId, companyId, rating, comment], (err, result) => {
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

// Générer une attestation de fin de stage
const generateCertificate = (req, res) => {
  const { internshipId } = req.body;
  const companyId = req.user.id;
  
  // Vérifier que l'entreprise est associée à ce stage
  const checkQuery = `
    SELECT i.id, i.student_id
    FROM internships i
    JOIN offers o ON i.offer_id = o.id
    WHERE i.id = ? AND o.entreprise_id = ?
  `;
  
  db.query(checkQuery, [internshipId, companyId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(403).json({ message: 'Vous n\'êtes pas l\'entreprise associée à ce stage' });
    }
    
    const internship = results[0];
    
    // Marquer le stage comme terminé
    const updateInternshipQuery = `
      UPDATE internships 
      SET status = 'completed', updated_at = NOW()
      WHERE id = ?
    `;
    
    db.query(updateInternshipQuery, [internshipId], (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      // Générer l'attestation (simulation)
      const certificatePath = `/certificates/certificate_${internshipId}_${internship.student_id}.pdf`;
      
      // Enregistrer l'attestation dans la base de données
      const insertQuery = `
        INSERT INTO certificates (internship_id, student_id, company_id, file_path)
        VALUES (?, ?, ?, ?)
      `;
      
      db.query(insertQuery, [internshipId, internship.student_id, companyId, certificatePath], (err, result) => {
        if (err) {
          return res.status(500).json({ message: 'Erreur du serveur', error: err });
        }
        
        res.status(201).json({ 
          message: 'Attestation générée avec succès',
          certificatePath: certificatePath,
          certificateId: result.insertId
        });
      });
    });
  });
};

// Obtenir les attestations générées
const getCertificates = (req, res) => {
  const companyId = req.user.id;
  
  const query = `
    SELECT c.*, u.nom as student_name, i.start_date, i.end_date
    FROM certificates c
    JOIN users u ON c.student_id = u.id
    JOIN internships i ON c.internship_id = i.id
    JOIN offers o ON i.offer_id = o.id
    WHERE o.entreprise_id = ?
    ORDER BY c.created_at DESC
  `;
  
  db.query(query, [companyId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    res.status(200).json(results);
  });
};

module.exports = {
  getCompanyProfile,
  updateCompanyProfile,
  evaluateIntern,
  generateCertificate,
  getCertificates
};