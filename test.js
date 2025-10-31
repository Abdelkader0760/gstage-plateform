const axios = require('axios');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Configuration de l'API
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Générer un token JWT pour un utilisateur université
const generateTestToken = () => {
  const user = {
    id: 13, // ID d'un utilisateur université existant
    email: 'camilleduvane@gmail.com',
    role: 'universite'
  };
  
  // Utiliser le même secret que dans votre configuration
  const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '1h' });
  return token;
};

// Test du workflow complet
const testFrontendWorkflow = async () => {
  try {
    console.log('=== Test du workflow frontend ===\n');
    
    // 1. Générer un token d'authentification
    console.log('1. Génération du token d\'authentification...');
    const token = generateTestToken();
    console.log('✅ Token généré avec succès');
    
    // 2. Créer une demande d'accès directement dans la base de données
    console.log('\n2. Création d\'une demande d\'accès dans la base de données...');
    const db = require('./config/db');
    
    const insertQuery = `
      INSERT INTO demandes_acces 
      (etudiant_id, etudiant_nom, etudiant_email, rapport_id, motif, titre_rapport, statut) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [
      14, // etudiant_id (Camille Duvane)
      'Camille Duvane', // etudiant_nom
      'rabiatounikiema2@gmail.com', // etudiant_email
      57, // rapport_id
      'Demande d\'accès pour test frontend', // motif
      'Rapport de test frontend', // titre_rapport
      'en_attente' // statut
    ];
    
    db.query(insertQuery, values, async (err, result) => {
      if (err) {
        console.error('❌ Erreur lors de la création de la demande:', err);
        db.end();
        return;
      }
      
      const requestId = result.insertId;
      console.log('✅ Demande d\'accès créée avec succès');
      console.log('ID de la demande:', requestId);
      
      // 3. Autoriser la demande d'accès via l'API
      console.log('\n3. Autorisation de la demande d\'accès via l\'API...');
      
      try {
        const authData = {
          demande_id: requestId,
          decision: 'accepter',
          message: 'Demande approuvée pour test frontend'
        };
        
        const authResponse = await api.put(`/access-requests/process/${requestId}`, authData, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        console.log('✅ Demande d\'accès autorisée avec succès');
        console.log('Message:', authResponse.data.message);
        
        console.log('\n🎉 Workflow terminé avec succès !');
        console.log('Un email devrait être envoyé à camilleduvane@gmail.com');
        
        db.end();
      } catch (apiError) {
        console.error('❌ Erreur lors de l\'autorisation de la demande:');
        if (apiError.response) {
          console.error('Status:', apiError.response.status);
          console.error('Data:', apiError.response.data);
        } else {
          console.error('Message:', apiError.message);
        }
        db.end();
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur lors du test du workflow:');
    console.error('Message:', error.message);
  }
};

// Exécuter le test
testFrontendWorkflow();