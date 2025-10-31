const db = require('../config/db');
const bcrypt = require('bcrypt');

// Obtenir tous les paramètres de l'administrateur
const getAdminSettings = (req, res) => {
  const adminId = req.user.id;
  
  // Requête pour obtenir les informations de profil
  const profileQuery = `
    SELECT u.nom, u.prenom, u.email, u.telephone
    FROM users u
    WHERE u.id = ?
  `;
  
  db.query(profileQuery, [adminId], (err, profileResults) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (profileResults.length === 0) {
      return res.status(404).json({ message: 'Profil administrateur non trouvé' });
    }
    
    // Formatage des données pour correspondre au frontend
    const profile = {
      firstName: profileResults[0].prenom || '',
      lastName: profileResults[0].nom || '',
      email: profileResults[0].email || '',
      phone: profileResults[0].telephone || ''
    };
    
    res.status(200).json({
      profile
    });
  });
};

// Mettre à jour le profil de l'administrateur
const updateAdminProfile = (req, res) => {
  const adminId = req.user.id;
  const { firstName, lastName, email, phone } = req.body;
  
  // Mettre à jour les informations dans la table users
  const updateUserQuery = 'UPDATE users SET nom = ?, prenom = ?, email = ?, telephone = ? WHERE id = ?';
  db.query(updateUserQuery, [lastName, firstName, email, phone, adminId], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    res.status(200).json({ message: 'Profil mis à jour avec succès' });
  });
};

// Changer le mot de passe de l'administrateur
const changePassword = async (req, res) => {
  const adminId = req.user.id;
  const { currentPassword, newPassword } = req.body;
  
  try {
    // Récupérer le mot de passe actuel de l'utilisateur
    const getUserQuery = 'SELECT mot_de_passe FROM users WHERE id = ?';
    db.query(getUserQuery, [adminId], async (err, results) => {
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
      db.query(updatePasswordQuery, [hashedPassword, adminId], (err, result) => {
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
  getAdminSettings,
  updateAdminProfile,
  changePassword
};