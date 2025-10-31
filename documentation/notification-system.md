# Système de Notifications en Temps Réel

## Architecture

Le système de notifications utilise WebSocket (Socket.IO) pour fournir des notifications en temps réel aux utilisateurs de l'application.

### Composants Backend

1. **NotificationService** (`server/utils/notificationService.js`)
   - Gère les connexions WebSocket
   - Envoie des notifications aux utilisateurs connectés
   - Maintient une liste des utilisateurs connectés

2. **NotificationController** (`server/controllers/notificationController.js`)
   - Gère les opérations CRUD sur les notifications
   - Interface avec la base de données
   - Envoie des notifications via WebSocket

3. **Routes de Notifications** (`server/routes/notification.routes.js`)
   - API REST pour gérer les notifications
   - Endpoints pour récupérer, marquer comme lues

4. **Base de Données**
   - Table `notifications` pour stocker l'historique
   - Triggers pour créer automatiquement des notifications

### Composants Frontend

1. **NotificationService** (`client/src/services/notificationService.js`)
   - Gère la connexion WebSocket côté client
   - Interface avec l'API REST
   - Fournit des méthodes pour gérer les notifications

2. **Header Component** (`client/src/components/layout/Header.jsx`)
   - Affiche le dropdown des notifications
   - Gère l'interface utilisateur des notifications
   - Connecte/déconnecte le service de notifications

## Fonctionnalités

### Notifications en Temps Réel
- Les utilisateurs reçoivent immédiatement les notifications lorsqu'elles sont créées
- Aucun rechargement de page nécessaire

### Historique des Notifications
- Toutes les notifications sont stockées dans la base de données
- Les utilisateurs peuvent consulter leur historique

### Marquage comme Lues
- Les notifications peuvent être marquées individuellement ou en groupe comme lues
- Compteur de notifications non lues

## Installation

### Backend
```bash
cd server
npm install socket.io
```

### Frontend
```bash
cd client
npm install socket.io-client
```

## Utilisation

### Créer une Notification
```javascript
const { createNotification } = require('./controllers/notificationController');

// Créer une notification pour un utilisateur
createNotification(userId, 'Titre', 'Message de la notification', 'success');
```

### Côté Client
```javascript
import notificationService from '../services/notificationService';

// Connecter le service
notificationService.connect(userId);

// Écouter les notifications
notificationService.addNotificationListener((notification) => {
  console.log('Nouvelle notification:', notification);
});

// Récupérer les notifications non lues
const unreadNotifications = await notificationService.getUnreadNotifications();
```

## Sécurité

- Toutes les communications WebSocket sont sécurisées par l'authentification JWT
- Les utilisateurs ne peuvent accéder qu'à leurs propres notifications
- Les connexions sont automatiquement fermées lors de la déconnexion

## Personnalisation

### Types de Notifications
- `info` - Informations générales
- `success` - Opérations réussies
- `warning` - Avertissements
- `error` - Erreurs

### Extensions Possibles
1. Notifications par email en parallèle
2. Catégorisation des notifications
3. Paramètres de préférences utilisateur
4. Notifications push mobile