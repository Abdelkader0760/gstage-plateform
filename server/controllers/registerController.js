const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();

// Fonction d'inscription étendue pour différents types d'utilisateurs
const registerUser = (req, res) => {
  const {
    email,
    telephone,
    password,
    typeUtilisateur,
    nom,
    prenom,
    raisonSociale,
    nomEtablissement
  } = req.body;

  // Vérifier si l'utilisateur existe déjà
  const checkUserQuery = 'SELECT * FROM users WHERE email = ?';
  db.query(checkUserQuery, [email], (err, results) => {
    if (err) {
      console.error('Erreur de vérification utilisateur:', err);
      return res.status(500).json({
        message: 'Erreur du serveur',
        success: false,
        error: err.message
      });
    }
    
    if (results.length > 0) {
      // L'email existe déjà, on renvoie une erreur
      return res.status(400).json({
        message: 'Un utilisateur avec cet email existe déjà',
        success: false
      });
    }
    
    // Hacher le mot de passe
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        console.error('Erreur de hachage du mot de passe:', err);
        return res.status(500).json({
          message: 'Erreur lors du hachage du mot de passe',
          success: false,
          error: err.message
        });
      }
      
      // Déterminer le rôle selon le type d'utilisateur
      let role = 'etudiant';
      if (typeUtilisateur === 'entreprise') {
        role = 'entreprise';
      } else if (typeUtilisateur === 'universite') {
        role = 'universite';
      }
      
      // Insérer le nouvel utilisateur
      // Utilisation de la structure réelle de la table users
      const insertUserQuery = 'INSERT INTO users (nom, prenom, email, telephone, password, role) VALUES (?, ?, ?, ?, ?, ?)';
      
      // Déterminer le nom et prénom à utiliser selon le type d'utilisateur
      let userNom = '';
      let userPrenom = '';
      if (typeUtilisateur === 'etudiant') {
        userNom = nom;
        userPrenom = prenom;
      } else if (typeUtilisateur === 'entreprise') {
        userNom = raisonSociale;
        userPrenom = ''; // Pas de prénom pour une entreprise
      } else if (typeUtilisateur === 'universite') {
        userNom = nomEtablissement;
        userPrenom = ''; // Pas de prénom pour une université
      }
      
      db.query(insertUserQuery, [userNom, userPrenom, email, telephone, hashedPassword, role], (err, result) => {
        if (err) {
          console.error('Erreur lors de la création de l\'utilisateur:', err);
          // En mode démo, vérifier si c'est une erreur de colonne inexistante
          if (err.message.includes('Unknown column \'telephone\'')) {
            // Réessayer sans la colonne telephone
            const insertUserQueryWithoutPhone = 'INSERT INTO users (nom, prenom, email, password, role) VALUES (?, ?, ?, ?, ?)';
            db.query(insertUserQueryWithoutPhone, [userNom, userPrenom, email, hashedPassword, role], (err2, result2) => {
              if (err2) {
                console.error('Erreur lors de la création de l\'utilisateur (deuxième tentative):', err2);
                return res.status(500).json({
                  message: 'Erreur lors de la création de l\'utilisateur',
                  success: false,
                  error: err2.message
                });
              }
              
              // Créer un token JWT
              const token = jwt.sign(
                { id: result2.insertId, nom: userNom, prenom: userPrenom, email, role },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
              );
              
              res.status(201).json({
                message: 'Utilisateur créé avec succès',
                success: true,
                token,
                user: { id: result2.insertId, nom: userNom, prenom: userPrenom, email, role }
              });
            });
          } else {
            return res.status(500).json({
              message: 'Erreur lors de la création de l\'utilisateur',
              success: false,
              error: err.message
            });
          }
        }
        
        // Créer un token JWT
        const token = jwt.sign(
          { id: result.insertId, nom: userNom, prenom: userPrenom, email, telephone, role },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );
        
        res.status(201).json({
          message: 'Utilisateur créé avec succès',
          success: true,
          token,
          user: { id: result.insertId, nom: userNom, prenom: userPrenom, email, telephone, role }
        });
      });
    });
  });
};

module.exports = {
  registerUser
};