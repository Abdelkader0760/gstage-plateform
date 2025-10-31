const socketIO = require('socket.io');

class NotificationService {
  constructor(server) {
    // Initialiser Socket.IO
    this.io = socketIO(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    });
    
    this.setupConnection();
  }
  
  setupConnection() {
    this.io.on('connection', (socket) => {
      console.log('Nouvelle connexion WebSocket établie:', socket.id);
      
      // Enregistrer l'utilisateur quand il se connecte
      socket.on('register_user', (userId) => {
        socket.userId = userId;
        console.log(`Utilisateur ${userId} enregistré avec socket ID: ${socket.id}`);
      });
      
      socket.on('disconnect', () => {
        console.log('Déconnexion WebSocket:', socket.id);
      });
    });
  }
  
  // Envoyer une notification à un utilisateur spécifique
  sendNotificationToUser(userId, notification) {
    // Trouver le socket de l'utilisateur
    const sockets = Array.from(this.io.sockets.sockets.values());
    const userSocket = sockets.find(socket => socket.userId == userId);
    
    if (userSocket) {
      userSocket.emit('notification', notification);
      console.log(`Notification envoyée à l'utilisateur ${userId}:`, notification);
    } else {
      console.log(`Utilisateur ${userId} non connecté - notification non envoyée`);
    }
  }
  
  // Envoyer une notification à tous les utilisateurs
  broadcastNotification(notification) {
    this.io.emit('notification', notification);
    console.log('Notification diffusée à tous les utilisateurs:', notification);
  }
  
  // Envoyer une notification à un groupe d'utilisateurs
  sendNotificationToGroup(userIds, notification) {
    userIds.forEach(userId => {
      this.sendNotificationToUser(userId, notification);
    });
  }
}

module.exports = NotificationService;