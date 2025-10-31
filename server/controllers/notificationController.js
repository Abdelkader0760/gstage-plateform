const db = require('../config/db');

// Récupérer les notifications non lues pour un utilisateur
const getUnreadNotifications = (req, res) => {
  const userId = req.user.id;
  
  const query = `
    SELECT id, titre as title, message, date_creation as createdAt, lu as isRead, type
    FROM notifications 
    WHERE utilisateur_id = ? AND lu = 0
    ORDER BY date_creation DESC
  `;
  
  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des notifications:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la récupération des notifications', 
        error: err.message 
      });
    }
    
    res.status(200).json(results);
  });
};

// Marquer une notification comme lue
const markNotificationAsRead = (req, res) => {
  const { notificationId } = req.params;
  const userId = req.user.id;
  
  const query = `
    UPDATE notifications 
    SET lu = 1, date_lecture = CURRENT_TIMESTAMP
    WHERE id = ? AND utilisateur_id = ?
  `;
  
  db.query(query, [notificationId, userId], (err, result) => {
    if (err) {
      console.error('Erreur lors de la mise à jour de la notification:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la mise à jour de la notification', 
        error: err.message 
      });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        message: 'Notification non trouvée' 
      });
    }
    
    res.status(200).json({ 
      message: 'Notification marquée comme lue',
      notificationId: notificationId
    });
  });
};

// Marquer toutes les notifications comme lues
const markAllNotificationsAsRead = (req, res) => {
  const userId = req.user.id;
  
  const query = `
    UPDATE notifications 
    SET lu = 1, date_lecture = CURRENT_TIMESTAMP
    WHERE utilisateur_id = ? AND lu = 0
  `;
  
  db.query(query, [userId], (err, result) => {
    if (err) {
      console.error('Erreur lors de la mise à jour des notifications:', err);
      return res.status(500).json({ 
        message: 'Erreur lors de la mise à jour des notifications', 
        error: err.message 
      });
    }
    
    res.status(200).json({ 
      message: `${result.affectedRows} notifications marquées comme lues`,
      count: result.affectedRows
    });
  });
};

// Créer une notification (utilisé par le système)
const createNotification = (userId, title, message, type = 'info') => {
  const query = `
    INSERT INTO notifications (utilisateur_id, titre, message, type)
    VALUES (?, ?, ?, ?)
  `;
  
  db.query(query, [userId, title, message, type], (err, result) => {
    if (err) {
      console.error('Erreur lors de la création de la notification:', err);
      return;
    }
    
    // Envoyer la notification via WebSocket si le service est disponible
    if (global.notificationService) {
      const notification = {
        id: result.insertId,
        title,
        message,
        type,
        createdAt: new Date().toISOString(),
        isRead: false
      };
      
      global.notificationService.sendNotificationToUser(userId, notification);
    }
  });
};

module.exports = {
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  createNotification
};