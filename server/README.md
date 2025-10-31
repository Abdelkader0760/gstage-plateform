# API de la Plateforme de Gestion de Stages

## Introduction
Cette API permet de gérer les offres de stage, les candidatures, les profils utilisateurs et autres fonctionnalités de la plateforme.

## Authentification
La plupart des endpoints nécessitent une authentification via un token JWT. Le token doit être inclus dans l'en-tête `Authorization` de la requête :

```
Authorization: Bearer <token>
```

## Endpoints des Offres de Stage

### Créer une offre de stage
**POST** `/api/offers`

Crée une nouvelle offre de stage. Nécessite une authentification en tant qu'entreprise.

#### Corps de la requête
```json
{
  "title": "Développeur Web Frontend",
  "description": "Rejoignez notre équipe pour un stage de développement web moderne",
  "location": "Ouagadougou",
  "duration": "3 mois",
  "requirements": "Connaissance en React et JavaScript",
  "salary": "50000 FCFA / mois",
  "type": "Informatique",
  "startDate": "2025-11-01",
  "endDate": "2026-01-31",
  "contactEmail": "contact@entreprise.com",
  "contactPhone": "+226 XX XX XX XX"
}
```

#### Réponse
```json
{
  "message": "Offre créée avec succès",
  "offerId": 123
}
```

### Obtenir toutes les offres
**GET** `/api/offers`

Récupère toutes les offres de stage, triées par date de création (les plus récentes en premier).

#### Réponse
```json
[
  {
    "id": 1,
    "titre": "Développeur Web Frontend",
    "description": "Rejoignez notre équipe pour un stage de développement web moderne",
    "entreprise_id": 45,
    "date_publication": "2025-10-15T08:30:00.000Z",
    "date_debut_souhaitee": "2025-11-01",
    "duree": "3 mois",
    "statut": "ouverte",
    "created_at": "2025-10-15T08:30:00.000Z",
    "entreprise_nom": "TechBurkina SARL",
    "entreprise_email": "contact@techburkina.bf"
  }
]
```

### Obtenir une offre par ID
**GET** `/api/offers/:id`

Récupère une offre de stage spécifique par son ID.

#### Réponse
```json
{
  "id": 1,
  "titre": "Développeur Web Frontend",
  "description": "Rejoignez notre équipe pour un stage de développement web moderne",
  "entreprise_id": 45,
  "date_publication": "2025-10-15T08:30:00.000Z",
  "date_debut_souhaitee": "2025-11-01",
  "duree": "3 mois",
  "statut": "ouverte",
  "created_at": "2025-10-15T08:30:00.000Z",
  "entreprise_nom": "TechBurkina SARL",
  "entreprise_email": "contact@techburkina.bf"
}
```

### Obtenir les offres d'une entreprise
**GET** `/api/offers/company/:companyId`

Récupère toutes les offres d'une entreprise spécifique.

#### Réponse
```json
[
  {
    "id": 1,
    "titre": "Développeur Web Frontend",
    "description": "Rejoignez notre équipe pour un stage de développement web moderne",
    "entreprise_id": 45,
    "date_publication": "2025-10-15T08:30:00.000Z",
    "date_debut_souhaitee": "2025-11-01",
    "duree": "3 mois",
    "statut": "ouverte",
    "created_at": "2025-10-15T08:30:00.000Z",
    "entreprise_nom": "TechBurkina SARL"
  }
]
```

### Mettre à jour une offre
**PUT** `/api/offers/:id`

Met à jour une offre de stage existante. Nécessite une authentification en tant qu'entreprise propriétaire de l'offre.

#### Corps de la requête
```json
{
  "title": "Développeur Web Frontend - Mis à jour",
  "description": "Rejoignez notre équipe pour un stage de développement web moderne",
  "duration": "4 mois",
  "status": "ouverte"
}
```

#### Réponse
```json
{
  "message": "Offre mise à jour avec succès"
}
```

### Supprimer une offre
**DELETE** `/api/offers/:id`

Supprime une offre de stage existante. Nécessite une authentification en tant qu'entreprise propriétaire de l'offre.

#### Réponse
```json
{
  "message": "Offre supprimée avec succès"
}
```

### Rechercher des offres
**GET** `/api/offers/search?keyword=:keyword`

Recherche des offres de stage par mot-clé dans le titre ou la description.

#### Réponse
```json
[
  {
    "id": 1,
    "titre": "Développeur Web Frontend",
    "description": "Rejoignez notre équipe pour un stage de développement web moderne",
    "entreprise_id": 45,
    "date_publication": "2025-10-15T08:30:00.000Z",
    "date_debut_souhaitee": "2025-11-01",
    "duree": "3 mois",
    "statut": "ouverte",
    "created_at": "2025-10-15T08:30:00.000Z",
    "entreprise_nom": "TechBurkina SARL"
  }
]
```

## Codes d'erreur
- `200`: Succès
- `201`: Création réussie
- `400`: Requête invalide
- `401`: Non authentifié
- `403`: Non autorisé
- `404`: Ressource non trouvée
- `500`: Erreur interne du serveur