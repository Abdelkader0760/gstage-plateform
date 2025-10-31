const db = require('../config/db');
const bcrypt = require('bcrypt');

// Obtenir tous les paramètres de l'entreprise
const getCompanySettings = (req, res) => {
  const companyId = req.user.id;
  
  // Requête pour obtenir les informations de profil
  const profileQuery = `
    SELECT u.nom as companyName, u.email as companyEmail, u.telephone, cp.nom_entreprise, cp.secteur, 
           cp.adresse, cp.responsable_rh
    FROM users u
    LEFT JOIN entreprise_profil cp ON u.id = cp.user_id
    WHERE u.id = ?
  `;
  
  db.query(profileQuery, [companyId], (err, profileResults) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (profileResults.length === 0) {
      return res.status(404).json({ message: 'Profil entreprise non trouvé' });
    }
    
    // Formatage des données pour correspondre au frontend
    const profile = {
      companyName: profileResults[0].companyName || '',
      companyEmail: profileResults[0].companyEmail || '',
      telephone: profileResults[0].telephone || '',
      phone: profileResults[0].telephone || profileResults[0].responsable_rh || '',
      address: profileResults[0].adresse || '',
      sector: profileResults[0].secteur || '',
      description: '', // Champ non présent dans la table actuelle
      nomEntreprise: profileResults[0].nom_entreprise || '',
      secteur: profileResults[0].secteur || '',
      adresse: profileResults[0].adresse || '',
      responsableRh: profileResults[0].responsable_rh || ''
    };
    
    res.status(200).json({
      profile
    });
  });
};

// Mettre à jour le profil de l'entreprise
const updateCompanyProfile = (req, res) => {
  const companyId = req.user.id;
  const { companyName, companyEmail, telephone, nomEntreprise, secteur, adresse, responsableRh } = req.body;
  const logoPath = req.file ? req.file.path : null;
  
  // Mettre à jour les informations dans la table users
  const updateUserQuery = 'UPDATE users SET nom = ?, email = ?, telephone = ? WHERE id = ?';
  db.query(updateUserQuery, [companyName, companyEmail, telephone, companyId], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    // Vérifier si un profil entreprise existe déjà
    const checkProfileQuery = 'SELECT user_id as id FROM entreprise_profil WHERE user_id = ?';
    db.query(checkProfileQuery, [companyId], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      if (results.length > 0) {
        // Mettre à jour le profil existant
        let updateProfileQuery = `
          UPDATE entreprise_profil 
          SET nom_entreprise = ?, secteur = ?, adresse = ?, responsable_rh = ?
          WHERE user_id = ?
        `;
        
        let queryParams = [nomEntreprise, secteur, adresse, responsableRh, companyId];
        
        // Si un logo est fourni, l'inclure dans la mise à jour
        if (logoPath) {
          updateProfileQuery = `
            UPDATE entreprise_profil 
            SET nom_entreprise = ?, secteur = ?, adresse = ?, responsable_rh = ?
            WHERE user_id = ?
          `;
          queryParams = [nomEntreprise, secteur, adresse, responsableRh, companyId];
        }
        
        db.query(updateProfileQuery, queryParams, (err, result) => {
          if (err) {
            return res.status(500).json({ message: 'Erreur du serveur', error: err });
          }
          
          res.status(200).json({ message: 'Profil mis à jour avec succès' });
        });
      } else {
        // Créer un nouveau profil
        const createProfileQuery = `
          INSERT INTO entreprise_profil (user_id, nom_entreprise, secteur, adresse, responsable_rh) 
          VALUES (?, ?, ?, ?, ?)
        `;
        db.query(createProfileQuery, [companyId, nomEntreprise, secteur, adresse, responsableRh], (err, result) => {
          if (err) {
            return res.status(500).json({ message: 'Erreur du serveur', error: err });
          }
          
          res.status(200).json({ message: 'Profil créé avec succès' });
        });
      }
    });
  });
};

// Changer le mot de passe de l'entreprise
const changePassword = async (req, res) => {
  const companyId = req.user.id;
  const { currentPassword, newPassword } = req.body;
  
  try {
    // Récupérer le mot de passe actuel de l'utilisateur
    const getUserQuery = 'SELECT mot_de_passe FROM users WHERE id = ?';
    db.query(getUserQuery, [companyId], async (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }
      
      const user = results[0];
      
      // Vérifier si le mot de passe actuel est correct
      const isPasswordValid = await bcrypt.compare(currentPassword, user.mot_de_passe);
      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Mot de passe actuel incorrect' });
      }
      
      // Hacher le nouveau mot de passe
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      // Mettre à jour le mot de passe
      const updatePasswordQuery = 'UPDATE users SET mot_de_passe = ? WHERE id = ?';
      db.query(updatePasswordQuery, [hashedPassword, companyId], (err, result) => {
        if (err) {
          return res.status(500).json({ message: 'Erreur du serveur', error: err });
        }
        
        res.status(200).json({ message: 'Mot de passe mis à jour avec succès' });
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur du serveur', error: error.message });
  }
};

module.exports = {
  getCompanySettings,
  updateCompanyProfile,
  changePassword
};