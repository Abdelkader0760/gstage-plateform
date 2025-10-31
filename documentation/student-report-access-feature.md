# Fonctionnalité de demande d'accès aux rapports archivés

## Description
Cette fonctionnalité permet aux étudiants de demander l'accès aux rapports de stage archivés. Les demandes sont soumises à l'approbation de l'administrateur/université.

## Restriction importante
**Un étudiant ne peut faire qu'une seule demande d'accès à un rapport spécifique.** 
Cette restriction a été mise en place pour :
- Éviter les demandes multiples et inutiles pour le même rapport
- Réduire la charge de traitement pour les administrateurs
- Assurer une gestion équitable des demandes

## Workflow

### Pour les étudiants

1. **Accès à la page de demande** :
   - L'étudiant navigue vers la page "Demander l'accès à un rapport archivé"
   - Il peut consulter ses demandes précédentes et leur statut

2. **Soumission d'une demande** :
   - L'étudiant saisit l'ID du rapport concerné
   - Il fournit une raison justifiant sa demande
   - Il soumet le formulaire

3. **Validation côté serveur** :
   - Vérification que le rapport existe et est archivé
   - Vérification qu'aucune demande n'existe déjà pour ce rapport et cet étudiant
   - Si toutes les conditions sont remplies, la demande est enregistrée avec le statut "en_attente"

4. **Notifications** :
   - L'étudiant reçoit une confirmation de soumission
   - L'administrateur reçoit une notification de nouvelle demande

### Pour les administrateurs

1. **Consultation des demandes** :
   - Accès à la liste de toutes les demandes d'accès
   - Tri et filtrage par statut, date, étudiant

2. **Traitement des demandes** :
   - Possibilité d'autoriser ou de refuser une demande
   - Envoi d'une notification par email à l'étudiant

## Structure de la base de données

### Table `demandes_acces`

| Colonne | Type | Description |
|---------|------|-------------|
| id | INT (PK) | Identifiant unique de la demande |
| etudiant_id | INT (FK) | Référence à l'utilisateur étudiant |
| etudiant_nom | VARCHAR | Nom de l'étudiant |
| etudiant_email | VARCHAR | Email de l'étudiant |
| rapport_id | INT (FK) | Référence au rapport concerné |
| motif | TEXT | Raison de la demande |
| titre_rapport | VARCHAR | Titre du rapport (copie) |
| statut | ENUM | 'en_attente', 'acceptee', 'refusee' |
| lien_acces | VARCHAR | Lien de téléchargement (si acceptée) |
| fichier_reponse | VARCHAR | Fichier de réponse (si refusée) |
| date_demande | DATETIME | Date de soumission |

## API Endpoints

### Pour les étudiants
- `POST /reports/access` - Créer une demande d'accès
- `GET /reports/access/student` - Récupérer ses demandes d'accès

### Pour les administrateurs
- `GET /report-access-requests` - Récupérer toutes les demandes
- `PUT /report-access-requests/:id/status` - Mettre à jour le statut d'une demande

## Messages d'erreur

- "Les champs reportId et reason sont requis"
- "Rapport non trouvé ou non archivé"
- "Vous avez déjà soumis une demande d'accès pour ce rapport. Veuillez attendre le traitement de votre demande."

## Tests

Pour tester cette fonctionnalité :
1. Connectez-vous en tant qu'étudiant
2. Accédez à la page de demande d'accès aux rapports
3. Soumettez une demande pour un rapport spécifique
4. Essayez de soumettre une deuxième demande pour le même rapport
5. Vérifiez que le message d'erreur approprié s'affiche