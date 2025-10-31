# Modèle Logique de Données (MLD) - Plateforme de Gestion de Stages

## Entités et Relations

### 1. Utilisateurs (users)
- id (INT, PK, AUTO_INCREMENT)
- name (VARCHAR(100))
- email (VARCHAR(100), UNIQUE)
- password (VARCHAR(255))
- role (ENUM: 'student', 'company', 'supervisor', 'admin')
- status (ENUM: 'active', 'inactive')
- created_at (TIMESTAMP)

### 2. Profils Étudiants (student_profiles)
- id (INT, PK, AUTO_INCREMENT)
- user_id (INT, FK → users.id)
- phone (VARCHAR(20))
- school (VARCHAR(100))
- major (VARCHAR(100))
- year (VARCHAR(20))
- cv_path (VARCHAR(255))
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 3. Profils Entreprises (company_profiles)
- id (INT, PK, AUTO_INCREMENT)
- user_id (INT, FK → users.id)
- phone (VARCHAR(20))
- address (TEXT)
- description (TEXT)
- logo_path (VARCHAR(255))
- sector (VARCHAR(100))
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 4. Profils Encadrants (supervisor_profiles)
- id (INT, PK, AUTO_INCREMENT)
- user_id (INT, FK → users.id)
- phone (VARCHAR(20))
- department (VARCHAR(100))
- specialization (VARCHAR(100))
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 5. Offres de Stage (offers)
- id (INT, PK, AUTO_INCREMENT)
- company_id (INT, FK → users.id)
- title (VARCHAR(200))
- description (TEXT)
- location (VARCHAR(100))
- duration (VARCHAR(50))
- requirements (TEXT)
- salary (VARCHAR(50))
- status (ENUM: 'draft', 'published', 'closed')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 6. Candidatures (applications)
- id (INT, PK, AUTO_INCREMENT)
- student_id (INT, FK → users.id)
- offer_id (INT, FK → offers.id)
- status (ENUM: 'pending', 'accepted', 'rejected')
- cover_letter (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 7. Stages (internships)
- id (INT, PK, AUTO_INCREMENT)
- student_id (INT, FK → users.id)
- offer_id (INT, FK → offers.id)
- supervisor_id (INT, FK → users.id, NULLABLE)
- start_date (DATE)
- end_date (DATE)
- status (ENUM: 'ongoing', 'completed', 'cancelled')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 8. Rapports de Stage (reports)
- id (INT, PK, AUTO_INCREMENT)
- internship_id (INT, FK → internships.id)
- student_id (INT, FK → users.id)
- title (VARCHAR(200))
- content (TEXT)
- file_path (VARCHAR(255))
- file_name (VARCHAR(255))
- file_type (VARCHAR(10))
- display_type (VARCHAR(20))
- status (ENUM: 'pending', 'validated', 'rejected', 'archived')
- archived_by (INT, FK → users.id, NULLABLE)
- archived_at (TIMESTAMP, NULLABLE)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 9. Évaluations (evaluations)
- id (INT, PK, AUTO_INCREMENT)
- internship_id (INT, FK → internships.id)
- evaluator_id (INT, FK → users.id)
- type (ENUM: 'company', 'supervisor')
- rating (INT)
- comment (TEXT)
- created_at (TIMESTAMP)

### 10. Journaux de Bord (diaries)
- id (INT, PK, AUTO_INCREMENT)
- internship_id (INT, FK → internships.id)
- student_id (INT, FK → users.id)
- date (DATE)
- content (TEXT)
- status (ENUM: 'submitted', 'validated', 'rejected')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 11. Demandes d'Accès aux Rapports (report_access_requests)
- id (INT, PK, AUTO_INCREMENT)
- report_id (INT, FK → reports.id)
- student_id (INT, FK → users.id)
- reason (TEXT)
- status (ENUM: 'pending', 'authorized', 'rejected')
- authorized_by (INT, FK → users.id, NULLABLE)
- authorized_at (TIMESTAMP, NULLABLE)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### 12. Attestations de Stage (certificates)
- id (INT, PK, AUTO_INCREMENT)
- internship_id (INT, FK → internships.id)
- student_id (INT, FK → users.id)
- company_id (INT, FK → users.id)
- file_path (VARCHAR(255))
- issued_at (TIMESTAMP)
- created_at (TIMESTAMP)

### 13. Réponses aux Candidatures (application_responses)
- id (INT, PK, AUTO_INCREMENT)
- application_id (INT, FK → applications.id)
- response_type (ENUM: 'acceptance', 'rejection', 'information')
- message (TEXT)
- sent_by (INT, FK → users.id)
- created_at (TIMESTAMP)

## Relations

1. **Utilisateurs - Profils** (1:1)
   - Un utilisateur a un seul profil (étudiant, entreprise ou encadrant)

2. **Entreprises - Offres** (1:N)
   - Une entreprise peut publier plusieurs offres

3. **Étudiants - Candidatures** (1:N)
   - Un étudiant peut postuler à plusieurs offres

4. **Offres - Candidatures** (1:N)
   - Une offre peut recevoir plusieurs candidatures

5. **Candidatures - Réponses** (1:N)
   - Une candidature peut avoir plusieurs réponses

6. **Étudiants - Stages** (1:N)
   - Un étudiant peut avoir plusieurs stages

7. **Encadrants - Stages** (1:N)
   - Un encadrant peut suivre plusieurs stages

8. **Stages - Rapports** (1:N)
   - Un stage peut avoir plusieurs rapports

9. **Stages - Journaux de Bord** (1:N)
   - Un stage peut avoir plusieurs entrées de journal

10. **Stages - Évaluations** (1:N)
    - Un stage peut avoir plusieurs évaluations

11. **Rapports - Demandes d'Accès** (1:N)
    - Un rapport peut avoir plusieurs demandes d'accès

12. **Stages - Attestations** (1:1)
    - Un stage aboutit à une attestation