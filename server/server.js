const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Charger les variables d'environnement
dotenv.config();
console.log('JWT_SECRET chargé:', process.env.JWT_SECRET);

// Créer l'application Express
const app = express();
const PORT = process.env.PORT || 5000;

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://10.52.161.30:3000', // ton IP locale actuelle
      'http://192.168.0.100:3000', // exemple d’autre IP
    ];

    // Autoriser les requêtes sans origine (mobile, Postman, etc.)
    if (!origin) {
      return callback(null, true);
    }

    // Vérifie si l’origine est dans la liste ou fait partie d’un sous-réseau local
    if (
      allowedOrigins.includes(origin) ||
      origin.startsWith('http://192.168.') ||
      origin.startsWith('http://10.') ||
      origin.startsWith('http://172.16.') ||
      origin.startsWith('http://172.20.') ||
      origin.startsWith('http://172.31.')
    ) {
      callback(null, true);
    } else {
      console.log('❌ Origine non autorisée par CORS :', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};
app.use(cors(corsOptions));
// Middleware 
//mettre l'adresse ip du pc ici egalement app.use(cors(['http://ip du pc :3000']));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir les fichiers statiques (pour les uploads)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/register', require('./routes/register.routes'));
app.use('/api/student', require('./routes/student.routes'));
app.use('/api/student/dashboard', require('./routes/studentDashboard.routes'));
app.use('/api/student/archived-rapports', require('./routes/studentArchivedReports.routes'));
app.use('/api/student/settings', require('./routes/studentSettings.routes'));
app.use('/api/company', require('./routes/company.routes'));
app.use('/api/company/settings', require('./routes/companySettings.routes'));
app.use('/api/company/applications', require('./routes/application.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/admin/settings', require('./routes/adminSettings.routes'));
app.use('/api/reports', require('./routes/report.routes'));
app.use('/api/offers', require('./routes/offer.routes'));
app.use('/api/report-access-requests', require('./routes/reportAccess.routes'));
app.use('/api/access-requests', require('./routes/accessRequest.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));
app.use('/api/public', require('./routes/public.routes'));

// Route de base pour vérifier que le serveur fonctionne
app.get('/', (req, res) => {
  res.json({ message: 'Serveur de la plateforme de stage démarré !' });
});

// Middleware de gestion d'erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Erreur interne du serveur', error: err.message });
});

// Middleware pour les routes non trouvées
app.use('/api/*', (req, res) => {
  console.log('❌ Route non trouvée :', {
    method: req.method,
    url: req.originalUrl,
    headers: req.headers,
    body: req.body,
    params: req.params,
    query: req.query,
    timestamp: new Date().toISOString()
  });
  res.status(404).json({ 
    message: 'Route API non trouvée',
    path: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString()
  });
});

// Démarrer le serveur
const server = app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});

// Initialiser le service de notifications
const NotificationService = require('./utils/notificationService');
const notificationService = new NotificationService(server);

// Rendre le service de notifications disponible globalement
global.notificationService = notificationService;

module.exports = app;