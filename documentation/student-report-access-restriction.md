# Restriction des demandes d'accès aux rapports

## Objectif
Un étudiant ne peut faire qu'une seule demande d'accès à un rapport archivé. Cette restriction est mise en place pour éviter les demandes multiples et inutiles pour le même rapport.

## Implémentation backend

### Contrôleur : studentReportAccessController.js

La logique de restriction est implémentée dans la fonction `createReportAccessRequest` :

1. **Vérification de l'existence d'une demande en attente** :
   - Si un étudiant a déjà une demande en attente pour un rapport spécifique, une nouvelle demande est refusée.
   - Message d'erreur : "Une demande d'accès pour ce rapport est déjà en attente"

2. **Vérification de l'accès déjà autorisé** :
   - Si un étudiant a déjà un accès autorisé pour un rapport spécifique, une nouvelle demande est refusée.
   - Message d'erreur : "Vous avez déjà accès à ce rapport"

3. **Cas des demandes refusées** :
   - Si un étudiant a déjà une demande refusée pour un rapport, il peut en faire une nouvelle.
   - Cela permet aux étudiants de renouveler leur demande si la première a été refusée.

### Requête SQL de vérification
```sql
SELECT id, statut
FROM demandes_acces 
WHERE rapport_id = ? AND etudiant_id = ?
ORDER BY date_demande DESC
LIMIT 1
```

## Implémentation frontend

### Pages : RequestReportAccess.jsx et ArchivedReports.jsx

Le frontend gère les messages d'erreur renvoyés par le backend :
- Affichage des messages d'erreur spécifiques selon le statut de la demande
- Mise à jour de l'interface utilisateur après soumission réussie
- Actualisation de la liste des demandes après soumission

## Flux de traitement

1. Étudiant soumet une demande d'accès via le formulaire
2. Le backend vérifie s'il existe déjà une demande pour ce rapport et cet étudiant
3. Selon le statut de la demande existante :
   - **En attente** : Refus de la nouvelle demande avec message spécifique
   - **Acceptée** : Refus de la nouvelle demande avec message spécifique
   - **Refusée** : Autorisation de la nouvelle demande
4. Si aucune demande n'existe, création d'une nouvelle demande
5. Le frontend affiche le résultat de l'opération avec un message adapté

## Messages d'erreur

- "Une demande d'accès pour ce rapport est déjà en attente"
- "Vous avez déjà accès à ce rapport"
- "Rapport non trouvé ou non archivé"
- "Les champs reportId et reason sont requis"

## Tests

Pour tester cette fonctionnalité :
1. Connectez-vous en tant qu'étudiant
2. Accédez à la page de demande d'accès aux rapports
3. Soumettez une demande pour un rapport spécifique
4. Essayez de soumettre une deuxième demande pour le même rapport
5. Vérifiez que le message d'erreur approprié s'affiche
6. Testez également le cas où une demande est acceptée/refusée