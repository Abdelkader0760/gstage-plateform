const db = require('../config/db');

// Obtenir les données du tableau de bord étudiant
const getStudentDashboardData = (req, res) => {
  const studentId = req.user.id;
  
  try {
    // Récupérer les statistiques de base
    const statsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM candidatures WHERE etudiant_id = ?) as applications,
        (SELECT COUNT(*) FROM candidatures WHERE etudiant_id = ? AND statut = 'acceptee') as activeInternships,
        85 as profileComplete
    `;
    
    // Récupérer les candidatures récentes
    const recentApplicationsQuery = `
      SELECT 
        c.id,
        c.offre_id,
        o.titre as title,
        u.nom_entreprise as company,
        c.statut as status,
        c.date_candidature as date
      FROM candidatures c
      LEFT JOIN offres o ON c.offre_id = o.id
      LEFT JOIN entreprise_profil u ON o.entreprise_id = u.user_id
      WHERE c.etudiant_id = ?
      ORDER BY c.date_candidature DESC
      LIMIT 3
    `;
    
    // Récupérer les échéances à venir (simulées pour l'instant)
    const upcomingDeadlinesQuery = `
      SELECT 
        '1' as id,
        'Entretien chez TechBurkina' as title,
        '2025-10-14' as date,
        'entretien' as type
      LIMIT 1
    `;
    
    // Exécuter les requêtes
    Promise.all([
      new Promise((resolve, reject) => {
        db.query(statsQuery, [studentId, studentId], (err, results) => {
          if (err) reject(err);
          else resolve(results[0]);
        });
      }),
      new Promise((resolve, reject) => {
        db.query(recentApplicationsQuery, [studentId], (err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      }),
      new Promise((resolve, reject) => {
        db.query(upcomingDeadlinesQuery, (err, results) => {
          if (err) reject(err);
          else resolve(results);
        });
      })
    ])
    .then(([stats, recentApplications, upcomingDeadlines]) => {
      res.status(200).json({
        stats,
        recentApplications,
        upcomingDeadlines
      });
    })
    .catch(error => {
      console.error('Erreur lors de la récupération des données du tableau de bord:', error);
      res.status(500).json({ 
        message: 'Erreur lors de la récupération des données du tableau de bord',
        error: error.message 
      });
    });
    
  } catch (error) {
    console.error('Erreur lors de la récupération des données du tableau de bord:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la récupération des données du tableau de bord',
      error: error.message 
    });
  }
};

module.exports = {
  getStudentDashboardData
};