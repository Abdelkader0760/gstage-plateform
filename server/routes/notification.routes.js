const express = require('express');
const router = express.Router();
const { 
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} = require('../controllers/notificationController');
const { authenticateToken } = require('../middleware/auth');

// Appliquer l'authentification à toutes les routes
router.use(authenticateToken);

// Récupérer les notifications non lues
router.get('/unread', getUnreadNotifications);

// Marquer une notification comme lue
router.put('/:notificationId/read', markNotificationAsRead);

// Marquer toutes les notifications comme lues
router.put('/read-all', markAllNotificationsAsRead);

module.exports = router;