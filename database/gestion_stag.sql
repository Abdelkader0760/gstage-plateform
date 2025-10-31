-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Oct 23, 2025 at 12:49 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `gestion_stag`
--

-- --------------------------------------------------------

--
-- Table structure for table `candidatures`
--

CREATE TABLE `candidatures` (
  `id` int NOT NULL,
  `etudiant_id` int NOT NULL,
  `offre_id` int NOT NULL,
  `cv_path` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `lettre_motivation` text COLLATE utf8mb4_general_ci,
  `date_candidature` datetime DEFAULT CURRENT_TIMESTAMP,
  `statut` enum('en attente','accepté','refusé','entretien') COLLATE utf8mb4_general_ci DEFAULT 'en attente',
  `nom_complet` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `email` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `telephone` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `cv` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `disponibilite` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `candidatures`
--

INSERT INTO `candidatures` (`id`, `etudiant_id`, `offre_id`, `cv_path`, `lettre_motivation`, `date_candidature`, `statut`, `nom_complet`, `email`, `telephone`, `cv`, `disponibilite`) VALUES
(2, 14, 5, NULL, 'm nb', '2025-10-17 19:33:51', 'accepté', 'Abdel Kader Michaïlou Zongo', 'abdelkaderz2002@gmail.com', '+22605281851', NULL, '1 semaine');

-- --------------------------------------------------------

--
-- Table structure for table `demandes_acces`
--

CREATE TABLE `demandes_acces` (
  `id` int NOT NULL,
  `etudiant_id` int DEFAULT NULL,
  `etudiant_nom` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `etudiant_email` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `rapport_id` int DEFAULT NULL,
  `motif` text COLLATE utf8mb4_general_ci,
  `titre_rapport` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `statut` enum('en_attente','acceptee','refusee') COLLATE utf8mb4_general_ci DEFAULT 'en_attente',
  `lien_acces` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `fichier_reponse` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `date_demande` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `demandes_acces`
--

INSERT INTO `demandes_acces` (`id`, `etudiant_id`, `etudiant_nom`, `etudiant_email`, `rapport_id`, `motif`, `titre_rapport`, `statut`, `lien_acces`, `fichier_reponse`, `date_demande`) VALUES
(5, 14, 'Zongo', 'zongoabdelkadermichailou@gmail.com', 62, 'Je souhaite accéder à ce rapport pour mes recherches académiques.', 'vvvvsd', 'acceptee', NULL, NULL, '2025-10-18 02:57:22'),
(6, 14, 'Zongo', 'zongoabdelkadermichailou@gmail.com', 62, 'Je souhaite accéder à ce rapport pour mes recherches académiques.', 'vvvvsd', 'acceptee', NULL, NULL, '2025-10-18 02:59:44'),
(19, 14, 'Zongo', 'zongoabdelkadermichailou@gmail.com', 57, 'Je souhaite accéder à ce rapport pour mes recherches académiques.', 'cxsadqd', 'acceptee', NULL, NULL, '2025-10-21 01:45:56'),
(20, 14, 'Zongo', 'zongoabdelkadermichailou@gmail.com', 57, 'Je souhaite accéder à ce rapport pour mes recherches académiques.', 'cxsadqd', 'acceptee', NULL, NULL, '2025-10-21 01:51:34');

-- --------------------------------------------------------

--
-- Table structure for table `entreprise_profil`
--

CREATE TABLE `entreprise_profil` (
  `user_id` int NOT NULL,
  `nom_entreprise` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `secteur` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `adresse` text COLLATE utf8mb4_general_ci,
  `responsable_rh` varchar(150) COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `etudiant_profil`
--

CREATE TABLE `etudiant_profil` (
  `user_id` int NOT NULL,
  `filiere` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `annee_etude` int DEFAULT NULL,
  `cv_path` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `competences` text COLLATE utf8mb4_general_ci,
  `email_notifications` tinyint(1) DEFAULT '1',
  `in_app_notifications` tinyint(1) DEFAULT '1',
  `application_status` tinyint(1) DEFAULT '1',
  `offer_recommendations` tinyint(1) DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int NOT NULL,
  `expediteur_id` int NOT NULL,
  `destinataire_id` int NOT NULL,
  `contenu` text COLLATE utf8mb4_general_ci NOT NULL,
  `lu` tinyint(1) DEFAULT '0',
  `date_envoi` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int NOT NULL,
  `utilisateur_id` int NOT NULL,
  `titre` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('info','success','warning','error') COLLATE utf8mb4_unicode_ci DEFAULT 'info',
  `lu` tinyint(1) DEFAULT '0',
  `date_creation` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `date_lecture` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `utilisateur_id`, `titre`, `message`, `type`, `lu`, `date_creation`, `date_lecture`) VALUES
(1, 13, 'Bienvenue sur la plateforme', 'Bienvenue sur notre plateforme de gestion de stages. Commencez par explorer les offres disponibles.', 'info', 0, '2025-10-22 10:25:37', NULL),
(2, 13, 'Nouvelle offre de stage', 'Une nouvelle offre de stage en développement web a été publiée.', 'success', 0, '2025-10-22 10:25:37', NULL),
(3, 13, 'Rappel de candidature', 'N\'oubliez pas de suivre l\'état de vos candidatures.', 'warning', 0, '2025-10-22 10:25:37', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `offres`
--

CREATE TABLE `offres` (
  `id` int NOT NULL,
  `titre` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `entreprise_id` int NOT NULL,
  `date_publication` datetime DEFAULT CURRENT_TIMESTAMP,
  `date_debut_souhaitee` date DEFAULT NULL,
  `duree` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `statut` enum('draft','published','closed') COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'published',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `responsabilites` text COLLATE utf8mb4_general_ci,
  `profil_recherche` text COLLATE utf8mb4_general_ci,
  `avantages` text COLLATE utf8mb4_general_ci,
  `type_offre` enum('emploi','stage','alternance','freelance') COLLATE utf8mb4_general_ci DEFAULT 'stage',
  `competences` text COLLATE utf8mb4_general_ci,
  `remuneration` decimal(10,2) DEFAULT NULL,
  `contact_email` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `contact_phone` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `date_expiration` date DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `lieu` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `entreprise_nom` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `offres`
--

INSERT INTO `offres` (`id`, `titre`, `description`, `entreprise_id`, `date_publication`, `date_debut_souhaitee`, `duree`, `statut`, `created_at`, `responsabilites`, `profil_recherche`, `avantages`, `type_offre`, `competences`, `remuneration`, `contact_email`, `contact_phone`, `date_expiration`, `deleted_at`, `lieu`, `entreprise_nom`) VALUES
(2, 'jhvjh', 'lknlknk', 15, '2025-10-16 19:15:39', NULL, 'jknkj', '', '2025-10-16 19:15:39', NULL, NULL, NULL, 'stage', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(3, 'snwkwbjhw', 'smkjmdw', 15, '2025-10-17 16:31:22', NULL, '3 mois', '', '2025-10-17 16:31:22', NULL, NULL, NULL, 'stage', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(4, 'ws,jnjqk', 'hkj', 15, NULL, NULL, 'jb mj,', 'published', '2025-10-17 19:16:03', 'jbkm', 'kjbkj', ',mn ,', 'stage', NULL, NULL, NULL, NULL, NULL, NULL, 'qd,m ,', 'Entreprise'),
(5, 'q,jsn kjq', 'abdel', 15, NULL, NULL, '3 mois', 'published', '2025-10-17 19:20:20', 'qs,m ,qs', 'mqs ,qs', 'q,sm ,s', 'stage', 'qs,m ,q', 50000.00, 'abdelkaderz2002@gmail.com', '05281851', NULL, NULL, 'qjsnkkjqs', 'Entreprise'),
(6, 'Rerum eiusmod tempor', 'Ex quis tempor modi', 15, '2024-12-04 00:00:00', '1972-10-01', 'Id nemo laborum quid', 'published', '2025-10-20 11:20:52', 'In non veniam facer', 'Ut laboriosam adipi', 'Pariatur Cum reicie', 'stage', 'In dolorem a do nost', 500000.00, 'cexyxu@mailinator.com', '+1 (578) 998-7796', '1983-09-26', NULL, 'Atque et quam ex bea', 'Entreprise');

-- --------------------------------------------------------

--
-- Table structure for table `rapports`
--

CREATE TABLE `rapports` (
  `id` int NOT NULL,
  `titre` varchar(200) COLLATE utf8mb4_general_ci NOT NULL,
  `fichier_pdf` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `filiere` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `annee_academique` varchar(9) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `stagiaire_id` int DEFAULT NULL,
  `entreprise_id` int NOT NULL,
  `date_upload` datetime DEFAULT CURRENT_TIMESTAMP,
  `statut` enum('soumis','en attente','validé','rejeté','archivé') COLLATE utf8mb4_general_ci DEFAULT 'soumis'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `rapports`
--

INSERT INTO `rapports` (`id`, `titre`, `fichier_pdf`, `filiere`, `annee_academique`, `stagiaire_id`, `entreprise_id`, `date_upload`, `statut`) VALUES
(57, 'cxsadqd', 'uploads\\reports\\report-1760655559956-319274839.pdf', '', '232324', 13, 13, '2025-10-16 22:59:19', 'archivé'),
(62, 'vvvvsd', 'uploads\\reports\\report-1760656743750-870524985.pdf', '', '467855', 13, 13, '2025-10-16 23:19:03', 'archivé');

-- --------------------------------------------------------

--
-- Table structure for table `reponses_candidatures`
--

CREATE TABLE `reponses_candidatures` (
  `id` int NOT NULL,
  `candidature_id` int NOT NULL,
  `type_reponse` enum('acceptation','rejet','information') COLLATE utf8mb4_general_ci NOT NULL,
  `message` text COLLATE utf8mb4_general_ci NOT NULL,
  `envoye_par` int NOT NULL,
  `date_envoi` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `nom` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `prenom` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_general_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `role` enum('etudiant','entreprise','universite') COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `telephone` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `nom`, `prenom`, `email`, `password`, `role`, `created_at`, `updated_at`, `telephone`) VALUES
(13, 'hdnsnsjk', '', 'camilleduvane@gmail.com', '$2b$10$pPSM5fLPWJbsIabacyzgM.wct1pu1fFdhnhNvU5gVYQ5t5JQhASvy', 'universite', '2025-10-16 17:40:10', '2025-10-16 17:40:10', '+22605281851'),
(14, 'Zongo', 'Abdel Kader Michaïlou', 'zongoabdelkadermichailou@gmail.com', '$2b$10$gs4XEncX6pDvOVM4p36qXelOaXfEk9xyhQXSXiYdL/0ex1ZfRmAPq', 'etudiant', '2025-10-16 19:12:56', '2025-10-16 19:12:56', 'camilleduvane@gmail.'),
(15, 'kjnkjn', '', 'zongoabdelkadermichailo@gmail.com', '$2b$10$OCVyoVIyuO4.h0oAYpQkAu1o1JB3LvxlEhVQaph2q79OzVR64VV0O', 'entreprise', '2025-10-16 19:15:15', '2025-10-16 19:15:15', 'zongoabdelkadermicha'),
(16, 'Admin', 'Test', 'admin@test.com', '$2b$10$grsrTZy4WeWO1p3LC9DNHe8rek0nEV0geipFK6KQ4ZlD5j7fm2DU.', 'universite', '2025-10-16 22:54:36', '2025-10-16 22:54:36', NULL),
(17, 'University', 'Two', 'university2@test.com', '$2b$10$.zVL634E0I9MpRebv58wreiaopyfTXnGFj3WYOBTccENtDCKzgC2a', 'universite', '2025-10-16 23:04:30', '2025-10-16 23:04:30', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `candidatures`
--
ALTER TABLE `candidatures`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_candidature` (`etudiant_id`,`offre_id`),
  ADD KEY `offre_id` (`offre_id`);

--
-- Indexes for table `demandes_acces`
--
ALTER TABLE `demandes_acces`
  ADD PRIMARY KEY (`id`),
  ADD KEY `etudiant_id` (`etudiant_id`),
  ADD KEY `rapport_id` (`rapport_id`);

--
-- Indexes for table `entreprise_profil`
--
ALTER TABLE `entreprise_profil`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `etudiant_profil`
--
ALTER TABLE `etudiant_profil`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `expediteur_id` (`expediteur_id`),
  ADD KEY `destinataire_id` (`destinataire_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_utilisateur_date` (`utilisateur_id`,`date_creation` DESC),
  ADD KEY `idx_non_lues` (`utilisateur_id`,`lu`,`date_creation` DESC);

--
-- Indexes for table `offres`
--
ALTER TABLE `offres`
  ADD PRIMARY KEY (`id`),
  ADD KEY `entreprise_id` (`entreprise_id`),
  ADD KEY `idx_offre_statut` (`statut`),
  ADD KEY `idx_offre_type` (`type_offre`),
  ADD KEY `idx_offre_entreprise` (`entreprise_id`),
  ADD KEY `idx_offre_lieu` (`lieu`);

--
-- Indexes for table `rapports`
--
ALTER TABLE `rapports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `stagiaire_id` (`stagiaire_id`),
  ADD KEY `entreprise_id` (`entreprise_id`);

--
-- Indexes for table `reponses_candidatures`
--
ALTER TABLE `reponses_candidatures`
  ADD PRIMARY KEY (`id`),
  ADD KEY `candidature_id` (`candidature_id`),
  ADD KEY `envoye_par` (`envoye_par`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `candidatures`
--
ALTER TABLE `candidatures`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `demandes_acces`
--
ALTER TABLE `demandes_acces`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `offres`
--
ALTER TABLE `offres`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `rapports`
--
ALTER TABLE `rapports`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT for table `reponses_candidatures`
--
ALTER TABLE `reponses_candidatures`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `candidatures`
--
ALTER TABLE `candidatures`
  ADD CONSTRAINT `fk_candidature_etudiant` FOREIGN KEY (`etudiant_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_candidature_offre` FOREIGN KEY (`offre_id`) REFERENCES `offres` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `demandes_acces`
--
ALTER TABLE `demandes_acces`
  ADD CONSTRAINT `fk_demande_etudiant` FOREIGN KEY (`etudiant_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_demande_rapport` FOREIGN KEY (`rapport_id`) REFERENCES `rapports` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `entreprise_profil`
--
ALTER TABLE `entreprise_profil`
  ADD CONSTRAINT `fk_entreprise_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `etudiant_profil`
--
ALTER TABLE `etudiant_profil`
  ADD CONSTRAINT `fk_etudiant_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `fk_message_destinataire` FOREIGN KEY (`destinataire_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_message_expediteur` FOREIGN KEY (`expediteur_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`utilisateur_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `offres`
--
ALTER TABLE `offres`
  ADD CONSTRAINT `fk_offre_entreprise` FOREIGN KEY (`entreprise_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `rapports`
--
ALTER TABLE `rapports`
  ADD CONSTRAINT `fk_rapport_entreprise` FOREIGN KEY (`entreprise_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_rapport_stagiaire` FOREIGN KEY (`stagiaire_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `reponses_candidatures`
--
ALTER TABLE `reponses_candidatures`
  ADD CONSTRAINT `fk_reponse_candidature` FOREIGN KEY (`candidature_id`) REFERENCES `candidatures` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_reponse_envoyeur` FOREIGN KEY (`envoye_par`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
