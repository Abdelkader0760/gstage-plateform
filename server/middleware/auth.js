const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware pour vérifier le token JWT
const authenticateToken = (req, res, next) => {
  console.log('Headers reçus:', req.headers);
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  console.log('Token extrait:', token);
  console.log('JWT_SECRET du processus:', process.env.JWT_SECRET);

  if (!token) {
    console.log('Aucun token fourni');
    return res.status(401).json({ message: 'Accès refusé. Aucun token fourni.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      console.log('Erreur de vérification du token:', err);
      return res.status(403).json({ message: 'Token invalide.' });
    }
    console.log('Token valide, utilisateur:', user);
    req.user = user;
    next();
  });
};

// Middleware pour vérifier les rôles
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    console.log('Vérification des rôles, utilisateur:', req.user);
    console.log('Rôles autorisés:', roles);
    
    if (!req.user) {
      console.log('Aucun utilisateur dans la requête');
      return res.status(401).json({ message: 'Accès refusé. Authentification requise.' });
    }

    // Permettre aux utilisateurs "universite" d'accéder aux routes admin
    const allowedRoles = roles.includes('admin') 
      ? [...roles, 'universite'] 
      : roles;

    if (!allowedRoles.includes(req.user.role)) {
      console.log('Rôle non autorisé:', req.user.role);
      return res.status(403).json({ message: 'Accès refusé. Permissions insuffisantes.' });
    }

    console.log('Autorisation accordée');
    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeRoles
};