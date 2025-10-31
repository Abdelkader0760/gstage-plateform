const db = require('../config/db');
const bcrypt = require('bcrypt');

// Obtenir tous les paramètres de l'étudiant
const getStudentSettings = (req, res) => {
  console.log('🔧 Requête reçue pour getStudentSettings');
  console.log('🔧 Données utilisateur:', req.user);
  
  const studentId = req.user.id;
  console.log('🔧 ID étudiant:', studentId);
  
  // Requête pour obtenir les informations de profil
  const profileQuery = `
    SELECT u.nom, u.prenom, u.email, u.telephone, sp.filiere, sp.annee_etude, sp.cv_path, sp.competences
    FROM users u
    LEFT JOIN etudiant_profil sp ON u.id = sp.user_id
    WHERE u.id = ?
  `;
  
  // Requête pour obtenir les préférences de notification
  const notificationQuery = `
    SELECT email_notifications, in_app_notifications, application_status, offer_recommendations
    FROM etudiant_profil
    WHERE user_id = ?
  `;
  
  console.log('🔧 Exécution de la requête de profil');
  db.query(profileQuery, [studentId], (err, profileResults) => {
    if (err) {
      console.error('❌ Erreur lors de la récupération du profil:', err);
      return res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
    
    console.log('🔧 Résultats du profil:', profileResults);
    
    if (profileResults.length === 0) {
      console.log('❌ Profil étudiant non trouvé pour l\'ID:', studentId);
      return res.status(404).json({ message: 'Profil étudiant non trouvé' });
    }
    
    // Si l'utilisateur existe mais n'a pas de profil étudiant, créer un profil par défaut
    if (!profileResults[0].filiere && !profileResults[0].annee_etude) {
      console.log('🔧 Aucun profil étudiant trouvé, création d\'un profil par défaut');
      
      // Insérer un profil étudiant par défaut
      const insertProfileQuery = `
        INSERT INTO etudiant_profil (user_id, email_notifications, in_app_notifications, application_status, offer_recommendations)
        VALUES (?, 1, 1, 1, 1)
        ON DUPLICATE KEY UPDATE user_id = user_id
      `;
      
      db.query(insertProfileQuery, [studentId], (err, result) => {
        if (err) {
          console.error('❌ Erreur lors de la création du profil par défaut:', err);
        } else {
          console.log('🔧 Profil par défaut créé avec succès');
        }
        
        // Continuer avec les données existantes
        continueWithProfileData();
      });
    } else {
      // Continuer normalement
      continueWithProfileData();
    }
    
    function continueWithProfileData() {
      console.log('🔧 Exécution de la requête de notification');
      db.query(notificationQuery, [studentId], (err, notificationResults) => {
        if (err) {
          console.error('❌ Erreur lors de la récupération des notifications:', err);
          return res.status(500).json({ message: 'Erreur du serveur', error: err.message });
        }
        
        console.log('🔧 Résultats des notifications:', notificationResults);
        
        // Formatage des données pour correspondre au frontend
        const profile = {
          firstName: profileResults[0].prenom || '',
          lastName: profileResults[0].nom || '',
          email: profileResults[0].email || '',
          phone: profileResults[0].telephone || '',
          filiere: profileResults[0].filiere || '',
          anneeEtude: profileResults[0].annee_etude || '',
          cvPath: profileResults[0].cv_path || '',
          competences: profileResults[0].competences || ''
        };
        
        // Préférences de notification (valeurs par défaut si non définies)
        const notifications = notificationResults.length > 0 ? {
          emailNotifications: notificationResults[0].email_notifications !== undefined ? 
            Boolean(notificationResults[0].email_notifications) : true,
          inAppNotifications: notificationResults[0].in_app_notifications !== undefined ? 
            Boolean(notificationResults[0].in_app_notifications) : true,
          applicationStatus: notificationResults[0].application_status !== undefined ? 
            Boolean(notificationResults[0].application_status) : true,
          offerRecommendations: notificationResults[0].offer_recommendations !== undefined ? 
            Boolean(notificationResults[0].offer_recommendations) : true
        } : {
          emailNotifications: true,
          inAppNotifications: true,
          applicationStatus: true,
          offerRecommendations: true
        };
        
        console.log('🔧 Réponse envoyée:', { profile, notifications });
        res.status(200).json({
          profile,
          notifications
        });
      });
    }
  });
};

// Mettre à jour le profil de l'étudiant
const updateStudentProfile = (req, res) => {
  const studentId = req.user.id;
  let { firstName, lastName, email, phone, filiere, anneeEtude, cvPath, competences } = req.body;
  
  // Validation des données
  if (!firstName || !lastName || !email) {
    return res.status(400).json({ message: 'Les champs prénom, nom et email sont requis' });
  }
  
  // Convertir anneeEtude en entier si c'est une chaîne
  if (typeof anneeEtude === 'string') {
    // Extraire le numéro de l'année d'étude
    const match = anneeEtude.match(/^(\d+)/);
    if (match) {
      anneeEtude = parseInt(match[1]);
    } else {
      // Si aucune correspondance n'est trouvée, utiliser une valeur par défaut
      anneeEtude = null;
    }
  } else if (typeof anneeEtude === 'number') {
    // Arrondir si c'est un nombre décimal
    anneeEtude = Math.floor(anneeEtude);
  } else {
    // Si ce n'est ni une chaîne ni un nombre, mettre à null
    anneeEtude = null;
  }
  
  // Mettre à jour les informations dans la table users
  const updateUserQuery = 'UPDATE users SET nom = ?, prenom = ?, email = ?, telephone = ? WHERE id = ?';
  db.query(updateUserQuery, [lastName, firstName, email, phone, studentId], (err, result) => {
    if (err) {
      console.error('Erreur lors de la mise à jour de l\'utilisateur:', err);
      return res.status(500).json({ message: 'Erreur du serveur lors de la mise à jour de l\'utilisateur', error: err.message });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }
    
    // Vérifier si un profil étudiant existe déjà
    const checkProfileQuery = 'SELECT user_id FROM etudiant_profil WHERE user_id = ?';
    db.query(checkProfileQuery, [studentId], (err, results) => {
      if (err) {
        console.error('Erreur lors de la vérification du profil:', err);
        return res.status(500).json({ message: 'Erreur du serveur lors de la vérification du profil', error: err.message });
      }
      
      if (results.length > 0) {
        // Mettre à jour le profil existant
        const updateProfileQuery = `
          UPDATE etudiant_profil 
          SET filiere = ?, annee_etude = ?, cv_path = ?, competences = ?
          WHERE user_id = ?
        `;
        db.query(updateProfileQuery, [filiere, anneeEtude, cvPath, competences, studentId], (err, result) => {
          if (err) {
            console.error('Erreur lors de la mise à jour du profil:', err);
            return res.status(500).json({ message: 'Erreur du serveur lors de la mise à jour du profil', error: err.message });
          }
          
          res.status(200).json({ message: 'Profil mis à jour avec succès' });
        });
      } else {
        // Créer un nouveau profil
        const createProfileQuery = `
          INSERT INTO etudiant_profil (user_id, filiere, annee_etude, cv_path, competences) 
          VALUES (?, ?, ?, ?, ?)
        `;
        db.query(createProfileQuery, [studentId, filiere, anneeEtude, cvPath, competences], (err, result) => {
          if (err) {
            console.error('Erreur lors de la création du profil:', err);
            // Si l'erreur est due à une contrainte de clé étrangère, créons d'abord l'entrée avec des valeurs par défaut
            if (err.code === 'ER_NO_REFERENCED_ROW_2') {
              // Insérer d'abord une ligne avec seulement user_id
              const insertUserIdQuery = 'INSERT INTO etudiant_profil (user_id) VALUES (?)';
              db.query(insertUserIdQuery, [studentId], (insertErr, insertResult) => {
                if (insertErr) {
                  console.error('Erreur lors de l\'insertion de l\'ID utilisateur:', insertErr);
                  return res.status(500).json({ message: 'Erreur du serveur lors de la création du profil', error: insertErr.message });
                }
                
                // Ensuite mettre à jour avec les autres valeurs
                const updateProfileQuery = `
                  UPDATE etudiant_profil 
                  SET filiere = ?, annee_etude = ?, cv_path = ?, competences = ?
                  WHERE user_id = ?
                `;
                db.query(updateProfileQuery, [filiere, anneeEtude, cvPath, competences, studentId], (updateErr, updateResult) => {
                  if (updateErr) {
                    console.error('Erreur lors de la mise à jour du profil après insertion:', updateErr);
                    return res.status(500).json({ message: 'Erreur du serveur lors de la mise à jour du profil', error: updateErr.message });
                  }
                  
                  res.status(200).json({ message: 'Profil créé et mis à jour avec succès' });
                });
              });
            } else {
              return res.status(500).json({ message: 'Erreur du serveur lors de la création du profil', error: err.message });
            }
          } else {
            res.status(200).json({ message: 'Profil créé avec succès' });
          }
        });
      }
    });
  });
};

// Mettre à jour les préférences de notification
const updateNotificationSettings = (req, res) => {
  const studentId = req.user.id;
  const { emailNotifications, inAppNotifications, applicationStatus, offerRecommendations } = req.body;
  
  // Validation des données
  if (emailNotifications === undefined || inAppNotifications === undefined || 
      applicationStatus === undefined || offerRecommendations === undefined) {
    return res.status(400).json({ message: 'Toutes les préférences de notification sont requises' });
  }
  
  // Vérifier si un profil étudiant existe déjà
  const checkProfileQuery = 'SELECT user_id FROM etudiant_profil WHERE user_id = ?';
  db.query(checkProfileQuery, [studentId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la vérification du profil:', err);
      return res.status(500).json({ message: 'Erreur du serveur lors de la vérification du profil', error: err.message });
    }
    
    if (results.length > 0) {
      // Mettre à jour les préférences de notification existantes
      const updateNotificationQuery = `
        UPDATE etudiant_profil 
        SET email_notifications = ?, in_app_notifications = ?, application_status = ?, offer_recommendations = ?
        WHERE user_id = ?
      `;
      db.query(updateNotificationQuery, [
        emailNotifications ? 1 : 0, 
        inAppNotifications ? 1 : 0, 
        applicationStatus ? 1 : 0, 
        offerRecommendations ? 1 : 0,
        studentId
      ], (err, result) => {
        if (err) {
          console.error('Erreur lors de la mise à jour des notifications:', err);
          return res.status(500).json({ message: 'Erreur du serveur lors de la mise à jour des notifications', error: err.message });
        }
        
        if (result.affectedRows === 0) {
          return res.status(404).json({ message: 'Profil non trouvé' });
        }
        
        res.status(200).json({ message: 'Préférences de notification mises à jour avec succès' });
      });
    } else {
      // Créer un nouveau profil avec les préférences de notification
      const createNotificationQuery = `
        INSERT INTO etudiant_profil (
          user_id, email_notifications, in_app_notifications, application_status, offer_recommendations
        ) VALUES (?, ?, ?, ?, ?)
      `;
      db.query(createNotificationQuery, [
        studentId,
        emailNotifications ? 1 : 0, 
        inAppNotifications ? 1 : 0, 
        applicationStatus ? 1 : 0, 
        offerRecommendations ? 1 : 0
      ], (err, result) => {
        if (err) {
          console.error('Erreur lors de la création des notifications:', err);
          // Si l'erreur est due à une contrainte de clé étrangère, créons d'abord l'entrée avec des valeurs par défaut
          if (err.code === 'ER_NO_REFERENCED_ROW_2') {
            // Insérer d'abord une ligne avec seulement user_id
            const insertUserIdQuery = 'INSERT INTO etudiant_profil (user_id) VALUES (?)';
            db.query(insertUserIdQuery, [studentId], (insertErr, insertResult) => {
              if (insertErr) {
                console.error('Erreur lors de l\'insertion de l\'ID utilisateur:', insertErr);
                return res.status(500).json({ message: 'Erreur du serveur lors de la création des notifications', error: insertErr.message });
              }
              
              // Ensuite mettre à jour avec les préférences de notification
              const updateNotificationQuery = `
                UPDATE etudiant_profil 
                SET email_notifications = ?, in_app_notifications = ?, application_status = ?, offer_recommendations = ?
                WHERE user_id = ?
              `;
              db.query(updateNotificationQuery, [
                emailNotifications ? 1 : 0, 
                inAppNotifications ? 1 : 0, 
                applicationStatus ? 1 : 0, 
                offerRecommendations ? 1 : 0,
                studentId
              ], (updateErr, updateResult) => {
                if (updateErr) {
                  console.error('Erreur lors de la mise à jour des notifications après insertion:', updateErr);
                  return res.status(500).json({ message: 'Erreur du serveur lors de la mise à jour des notifications', error: updateErr.message });
                }
                
                res.status(200).json({ message: 'Préférences de notification créées et mises à jour avec succès' });
              });
            });
          } else {
            return res.status(500).json({ message: 'Erreur du serveur lors de la création des notifications', error: err.message });
          }
        } else {
          res.status(200).json({ message: 'Préférences de notification créées avec succès' });
        }
      });
    }
  });
};

// Changer le mot de passe de l'étudiant
const changePassword = async (req, res) => {
  const studentId = req.user.id;
  const { currentPassword, newPassword } = req.body;
  
  // Validation des données
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Le mot de passe actuel et le nouveau mot de passe sont requis' });
  }
  
  try {
    // Vérifier la force du nouveau mot de passe
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 6 caractères' });
    }
    
    // Récupérer le mot de passe actuel de l'utilisateur
    const getUserQuery = 'SELECT password FROM users WHERE id = ?';
    db.query(getUserQuery, [studentId], async (err, results) => {
      if (err) {
        console.error('Erreur lors de la récupération de l\'utilisateur:', err);
        return res.status(500).json({ message: 'Erreur du serveur lors de la récupération de l\'utilisateur', error: err.message });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ message: 'Utilisateur non trouvé' });
      }
      
      const user = results[0];
      
      // Vérifier si le mot de passe actuel est correct
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        return res.status(400).json({ message: 'Mot de passe actuel incorrect' });
      }
      
      // Hacher le nouveau mot de passe
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      // Mettre à jour le mot de passe
      const updatePasswordQuery = 'UPDATE users SET password = ? WHERE id = ?';
      db.query(updatePasswordQuery, [hashedPassword, studentId], (err, result) => {
        if (err) {
          console.error('Erreur lors de la mise à jour du mot de passe:', err);
          return res.status(500).json({ message: 'Erreur du serveur lors de la mise à jour du mot de passe', error: err.message });
        }
        
        if (result.affectedRows === 0) {
          return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }
        
        res.status(200).json({ message: 'Mot de passe mis à jour avec succès' });
      });
    });
  } catch (error) {
    console.error('Erreur lors du changement de mot de passe:', error);
    res.status(500).json({ message: 'Erreur du serveur lors du changement de mot de passe', error: error.message });
  }
};

module.exports = {
  getStudentSettings,
  updateStudentProfile,
  updateNotificationSettings,
  changePassword
};