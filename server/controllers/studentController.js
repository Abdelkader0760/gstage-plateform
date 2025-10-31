const db = require('../config/db');

// Obtenir le profil de l'étudiant
const getStudentProfile = (req, res) => {
  const studentId = req.user.id;
  
  const query = `
    SELECT u.nom, u.prenom, u.email, u.telephone, sp.school, sp.major, sp.year
    FROM users u
    LEFT JOIN student_profiles sp ON u.id = sp.user_id
    WHERE u.id = ?
  `;
  
  db.query(query, [studentId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ message: 'Profil étudiant non trouvé' });
    }
    
    // Formatage des données pour correspondre au frontend
    const profile = {
      name: results[0].prenom && results[0].nom ? `${results[0].prenom} ${results[0].nom}` : '',
      email: results[0].email,
      phone: results[0].telephone,
      school: results[0].school,
      major: results[0].major,
      year: results[0].year
    };
    
    res.status(200).json(profile);
  });
};

// Mettre à jour le profil de l'étudiant
const updateStudentProfile = (req, res) => {
  const studentId = req.user.id;
  const { name, email, phone, school, major, year } = req.body;
  
  // Séparer le nom complet en prénom et nom
  let firstName = '';
  let lastName = '';
  if (name) {
    const nameParts = name.trim().split(' ');
    firstName = nameParts[0] || '';
    lastName = nameParts.slice(1).join(' ') || '';
  }
  
  // Mettre à jour les informations dans la table users
  const updateUserQuery = 'UPDATE users SET nom = ?, prenom = ?, email = ?, telephone = ? WHERE id = ?';
  db.query(updateUserQuery, [lastName, firstName, email, phone, studentId], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    // Vérifier si un profil étudiant existe déjà
    const checkProfileQuery = 'SELECT id FROM student_profiles WHERE user_id = ?';
    db.query(checkProfileQuery, [studentId], (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur du serveur', error: err });
      }
      
      if (results.length > 0) {
        // Mettre à jour le profil existant
        const updateProfileQuery = `
          UPDATE student_profiles 
          SET school = ?, major = ?, year = ? 
          WHERE user_id = ?
        `;
        db.query(updateProfileQuery, [school, major, year, studentId], (err, result) => {
          if (err) {
            return res.status(500).json({ message: 'Erreur du serveur', error: err });
          }
          
          res.status(200).json({ message: 'Profil mis à jour avec succès' });
        });
      } else {
        // Créer un nouveau profil
        const createProfileQuery = `
          INSERT INTO student_profiles (user_id, school, major, year) 
          VALUES (?, ?, ?, ?)
        `;
        db.query(createProfileQuery, [studentId, school, major, year], (err, result) => {
          if (err) {
            return res.status(500).json({ message: 'Erreur du serveur', error: err });
          }
          
          res.status(200).json({ message: 'Profil créé avec succès' });
        });
      }
    });
  });
};

// Obtenir les offres de stage
const getOffers = (req, res) => {
  const query = `
    SELECT o.*, u.nom_entreprise as entreprise_nom
    FROM offres o
    JOIN entreprise_profil u ON o.entreprise_id = u.user_id
    WHERE o.statut = 'ouverte'
    ORDER BY o.created_at DESC
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur du serveur', error: err });
    }
    
    res.status(200).json(results);
  });
};

// Postuler à une offre de stage
const applyToOffer = (req, res) => {
  console.log('Requête de soumission de candidature reçue');
  console.log('Données reçues:', req.body);
  console.log('Utilisateur authentifié:', req.user);
  
  const studentId = req.user.id;
  const { offerId, fullName, email, phone, coverLetter, motivation, availability } = req.body;
  
  // Vérifier si toutes les données requises sont présentes
  if (!offerId || !fullName || !email || !phone || !motivation || !availability) {
    console.log('Données manquantes:', { offerId, fullName, email, phone, coverLetter, motivation, availability });
    return res.status(400).json({ 
      message: 'Données de candidature incomplètes',
      missingFields: {
        offerId: !offerId,
        fullName: !fullName,
        email: !email,
        phone: !phone,
        motivation: !motivation,
        availability: !availability
      }
    });
  }
  
  // Validation supplémentaire
  if (typeof offerId !== 'number' && typeof offerId !== 'string') {
    return res.status(400).json({ message: 'ID de l\'offre invalide' });
  }
  
  if (typeof fullName !== 'string' || fullName.trim().length === 0) {
    return res.status(400).json({ message: 'Nom complet invalide' });
  }
  
  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ message: 'Email invalide' });
  }
  
  if (typeof phone !== 'string' || phone.trim().length === 0) {
    return res.status(400).json({ message: 'Numéro de téléphone invalide' });
  }
  
  if (typeof motivation !== 'string' || motivation.trim().length === 0) {
    return res.status(400).json({ message: 'Lettre de motivation invalide' });
  }
  
  if (typeof availability !== 'string' || availability.trim().length === 0) {
    return res.status(400).json({ message: 'Disponibilité invalide' });
  }
  
  console.log('Vérification de l\'existence d\'une candidature pour:', { studentId, offerId });
  
  // Vérifier si l'étudiant a déjà postulé à cette offre
  const checkApplicationQuery = 'SELECT * FROM candidatures WHERE etudiant_id = ? AND offre_id = ?';
  db.query(checkApplicationQuery, [studentId, offerId], (err, results) => {
    if (err) {
      console.error('Erreur SQL lors de la vérification:', err);
      return res.status(500).json({ message: 'Erreur du serveur', error: err.message });
    }
    
    if (results.length > 0) {
      console.log('Candidature déjà existante');
      return res.status(400).json({ message: 'Vous avez déjà postulé à cette offre' });
    }
    
    console.log('Création d\'une nouvelle candidature');
    console.log('Données à insérer:', { studentId, offerId, fullName, email, phone, coverLetter, motivation, availability });
    
    // Créer la candidature avec toutes les informations
    // Note : coverLetter est facultatif, donc on l'insère dans la colonne cv
    const createApplicationQuery = `
      INSERT INTO candidatures (etudiant_id, offre_id, nom_complet, email, telephone, cv, lettre_motivation, disponibilite) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const queryValues = [studentId, offerId, fullName, email, phone, coverLetter || null, motivation, availability];
    console.log('Requête SQL:', createApplicationQuery);
    console.log('Valeurs de la requête:', queryValues);
    
    db.query(createApplicationQuery, queryValues, (err, result) => {
      if (err) {
        console.error('Erreur SQL lors de la création:', err);
        console.error('Code erreur:', err.code);
        console.error('Message erreur:', err.message);
        return res.status(500).json({ message: 'Erreur du serveur', error: err.message });
      }
      
      console.log('Candidature créée avec succès, ID:', result.insertId);
      res.status(201).json({ message: 'Candidature soumise avec succès', applicationId: result.insertId });
    });
  });
};

// Obtenir les candidatures de l'étudiant
const getStudentApplications = (req, res) => {
  const studentId = req.user.id;
  
  // Requête corrigée avec des alias appropriés
  const query = `
    SELECT 
      c.id,
      c.etudiant_id,
      c.offre_id,
      c.cv_path,
      c.lettre_motivation,
      c.date_candidature,
      c.statut,
      c.nom_complet,
      c.email,
      c.telephone,
      c.cv,
      c.disponibilite,
      o.titre as offer_title,
      u.nom as entreprise_nom,
      o.statut as offer_status
    FROM candidatures c
    LEFT JOIN offres o ON c.offre_id = o.id
    LEFT JOIN users u ON o.entreprise_id = u.id
    WHERE c.etudiant_id = ?
    ORDER BY c.date_candidature DESC
  `;
  
  db.query(query, [studentId], (err, results) => {
    if (err) {
      console.error('Erreur SQL lors de la récupération des candidatures:', err);
      return res.status(500).json({ 
        message: 'Erreur du serveur lors de la récupération des candidatures', 
        error: err.message 
      });
    }
    
    // Vérifier si les données sont valides
    if (!Array.isArray(results)) {
      console.error('Résultats invalides:', results);
      return res.status(500).json({ 
        message: 'Format de données invalide retourné par la base de données' 
      });
    }
    
    console.log(`Candidatures récupérées pour l'étudiant ${studentId}:`, results.length);
    res.status(200).json(results);
  });
};

module.exports = {
  getStudentProfile,
  updateStudentProfile,
  getOffers,
  applyToOffer,
  getStudentApplications
};