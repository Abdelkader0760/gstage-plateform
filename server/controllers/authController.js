const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();

// Fonction d'inscription
const register = (req, res) => {
  const { name, email, password, role } = req.body;
  
  // Vérifier si l'utilisateur existe déjà
  const checkUserQuery = 'SELECT * FROM users WHERE email = ?';
  db.query(checkUserQuery, [email], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length > 0) {
      return res.status(400).json({ message: 'Un utilisateur avec cet email existe déjà' });
    }
    
    // Hacher le mot de passe
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur lors du hachage du mot de passe', error: err });
      }
      
      // Insérer le nouvel utilisateur
      const insertUserQuery = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
      db.query(insertUserQuery, [name, email, hashedPassword, role], (err, result) => {
        if (err) {
          return res.status(500).json({ message: 'Erreur lors de la création de l\'utilisateur', error: err });
        }
        
        // Créer un token JWT
        const token = jwt.sign(
          { id: result.insertId, name, email, role },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );
        
        res.status(201).json({
          message: 'Utilisateur créé avec succès',
          token,
          user: { id: result.insertId, name, email, role }
        });
      });
    });
  });
};

// Fonction de connexion
const login = (req, res) => {
  const { email, password } = req.body;
  
  // Vérifier si l'utilisateur existe
  const getUserQuery = 'SELECT * FROM users WHERE email = ?';
  db.query(getUserQuery, [email], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
    }
    
    const user = results[0];
    
    // Vérifier le mot de passe
    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur lors de la vérification du mot de passe', error: err });
      }
      
      if (!isMatch) {
        return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
      }
      
      // Créer un token JWT
      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.status(200).json({
        message: 'Connexion réussie',
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    });
  });
};

module.exports = {
  register,
  login
};