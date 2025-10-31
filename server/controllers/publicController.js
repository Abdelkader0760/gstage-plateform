const db = require('../config/db');

// Récupérer les statistiques globales pour la page d'accueil
const getGlobalStats = (req, res) => {
  try {
    // Compter le nombre total d'offres de stage
    const offersQuery = 'SELECT COUNT(*) as total FROM offres WHERE statut = ?';
    
    // Compter le nombre total d'entreprises
    const companiesQuery = 'SELECT COUNT(*) as total FROM entreprise_profil';
    
    // Compter le nombre total d'étudiants
    const studentsQuery = 'SELECT COUNT(*) as total FROM users WHERE role = ?';
    
    // Exécuter les requêtes en parallèle
    Promise.all([
      new Promise((resolve, reject) => {
        db.query(offersQuery, ['active'], (err, results) => {
          if (err) reject(err);
          else resolve(results[0].total);
        });
      }),
      new Promise((resolve, reject) => {
        db.query(companiesQuery, (err, results) => {
          if (err) reject(err);
          else resolve(results[0].total);
        });
      }),
      new Promise((resolve, reject) => {
        db.query(studentsQuery, ['etudiant'], (err, results) => {
          if (err) reject(err);
          else resolve(results[0].total);
        });
      })
    ])
    .then(([totalOffers, totalCompanies, totalStudents]) => {
      res.status(200).json({
        totalOffers,
        totalCompanies,
        totalStudents,
        satisfactionRate: 95 // Valeur simulée
      });
    })
    .catch(error => {
      console.error('Erreur lors de la récupération des statistiques:', error);
      res.status(500).json({ 
        message: 'Erreur lors de la récupération des statistiques', 
        error: error.message 
      });
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des statistiques', 
      error: error.message 
    });
  }
};

module.exports = {
  getGlobalStats
};