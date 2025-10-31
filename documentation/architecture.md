# Architecture du projet

## Structure générale

```
gstage-plateform/
├── client/           # Application frontend React
├── server/           # API backend Node.js/Express
├── database/         # Scripts et fichiers de base de données
└── documentation/    # Documentation du projet
```

## Flux de navigation

### Étudiant
Connexion → Tableau de bord → Offres de stage → Postulation → Suivi des candidatures

### Entreprise
Connexion → Tableau de bord → Création d'offres → Gestion des candidatures

### Université
Connexion → Administration → Validation des rapports → Gestion des demandes d'accès
