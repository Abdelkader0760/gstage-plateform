# Plateforme de Gestion de Stages

## Introduction
Cette plateforme permet de gérer les offres de stage, les candidatures, les profils utilisateurs et autres fonctionnalités pour faciliter la mise en relation entre étudiants et entreprises.

## Architecture du projet
```
gstage-plateform/
├── client/          # Application frontend React
├── server/          # API backend Node.js/Express
├── database/        # Scripts de base de données
└── docker-compose.yml  # Configuration Docker
```

## Prérequis
- Node.js (version 14 ou supérieure)
- MySQL (version 5.7 ou supérieure)
- Docker et Docker Compose (optionnel)

## Installation

### 1. Configuration de la base de données
1. Créez une base de données MySQL nommée `gestion_stage`
2. Exécutez le script SQL `database/gestion_stage.sql` pour créer la structure

### 2. Configuration du backend
```bash
cd server
npm install
```

Créez un fichier `.env` dans le dossier `server/` avec les variables suivantes :
```
PORT=5000
DB_HOST=localhost
DB_USER=votre_utilisateur_mysql
DB_PASSWORD=votre_mot_de_passe_mysql
DB_NAME=gestion_stage
JWT_SECRET=votre_clé_secrète_pour_jwt
```

### 3. Configuration du frontend
```bash
cd client
npm install
```

Créez un fichier `.env.local` dans le dossier `client/` avec les variables suivantes :
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
```

## Démarrage de l'application

### Méthode 1 : Avec Docker (recommandé)
```bash
docker compose up -d
```

L'application sera accessible à :
- Frontend : http://localhost:3000
- Backend API : http://localhost:5000

### Méthode 2 : Manuellement
1. Démarrez le backend :
```bash
cd server
npm start
```

2. Démarrez le frontend :
```bash
cd client
npm start
```

L'application sera accessible à :
- Frontend : http://localhost:3000
- Backend API : http://localhost:5000

## Rôles utilisateurs
- **Étudiant** : Peut consulter les offres de stage et postuler
- **Entreprise** : Peut publier des offres de stage et gérer les candidatures
- **Administrateur** : Peut gérer les utilisateurs et les rapports

## Technologies utilisées
- **Frontend** : React, Bootstrap, Axios
- **Backend** : Node.js, Express, MySQL
- **Authentification** : JWT (JSON Web Tokens)
- **Déploiement** : Docker, Docker Compose

## Structure des API
Consultez le fichier `server/README.md` pour la documentation complète de l'API.

## Dépannage
### Problèmes courants
1. **Erreur de connexion à la base de données** : Vérifiez les paramètres dans le fichier `.env` du backend
2. **Erreurs CORS** : Assurez-vous que le frontend pointe vers la bonne URL du backend
3. **Erreurs d'authentification** : Vérifiez que le `JWT_SECRET` est correctement configuré

### Environnement de développement
Le projet est configuré pour fonctionner en mode développement avec des données de démonstration.

## Contribution
1. Forkez le projet
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/ma-fonctionnalité`)
3. Commitez vos modifications (`git commit -am 'Ajout de ma fonctionnalité'`)
4. Poussez la branche (`git push origin feature/ma-fonctionnalité`)
5. Ouvrez une Pull Request

## Licence
Ce projet est sous licence MIT.