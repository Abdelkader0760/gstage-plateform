const db = require('../config/db');
const { sendAccessGrantedEmail, sendAccessDeniedEmail } = require('../utils/emailService');
const crypto = require('crypto');
require('dotenv').config();

// Fonction utilitaire pour générer un token unique
const generateToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

const accessRequestController = {
    // Créer une nouvelle demande d'accès
    createRequest: async (req, res) => {
        const { etudiant_id, rapport_id, motif } = req.body;
        
        try {
            // Vérifier si le rapport existe et est archivé
            const rapportQuery = 'SELECT r.*, u.email as universite_email FROM rapports r JOIN users u ON r.entreprise_id = u.id WHERE r.id = ? AND r.statut = "archivé"';
            db.query(rapportQuery, [rapport_id], (err, rapports) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                if (rapports.length === 0) {
                    return res.status(404).json({ error: "Rapport non trouvé ou non archivé" });
                }

                // Récupérer les informations de l'étudiant
                const userQuery = 'SELECT nom, prenom, email FROM users WHERE id = ?';
                db.query(userQuery, [etudiant_id], (err, users) => {
                    if (err || users.length === 0) {
                        return res.status(500).json({ error: "Erreur lors de la récupération des informations de l'étudiant" });
                    }

                    const etudiant = users[0];
                    const rapport = rapports[0];

                    // Créer la demande d'accès
                    const insertQuery = `
                        INSERT INTO demandes_acces 
                        (etudiant_id, etudiant_nom, etudiant_email, rapport_id, motif, titre_rapport, statut) 
                        VALUES (?, ?, ?, ?, ?, ?, 'en_attente')`;

                    db.query(insertQuery, [
                        etudiant_id,
                        etudiant.nom + ' ' + etudiant.prenom,
                        etudiant.email,
                        rapport_id,
                        motif,
                        rapport.titre
                    ], (err, result) => {
                        if (err) {
                            return res.status(500).json({ error: err.message });
                        }

                        // Note: Pour l'instant, on ne fait qu'enregistrer la demande
                        // L'email à l'université pourrait être implémenté séparément
                        res.status(201).json({ 
                            message: 'Demande d\'accès créée avec succès',
                            requestId: result.insertId 
                        });
                    });
                });
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Traiter une demande d'accès (accepter ou refuser)
    processRequest: async (req, res) => {
        const { demande_id, decision, message } = req.body;
        const statut = decision === 'accepter' ? 'acceptee' : 'refusee';

        try {
            // Récupérer les informations de la demande
            const getRequestQuery = `
                SELECT da.*, r.fichier_pdf, u.email as etudiant_email 
                FROM demandes_acces da 
                JOIN rapports r ON da.rapport_id = r.id 
                JOIN users u ON da.etudiant_id = u.id 
                WHERE da.id = ?`;

            db.query(getRequestQuery, [demande_id], async (err, requests) => {
                if (err || requests.length === 0) {
                    return res.status(404).json({ error: "Demande non trouvée" });
                }

                const request = requests[0];
                let lien_acces = null;

                if (statut === 'acceptee') {
                    // Générer un lien d'accès unique et temporaire
                    lien_acces = `${process.env.BASE_URL}/download/${request.rapport_id}?token=${generateToken()}`;
                }

                // Mettre à jour le statut de la demande
                const updateQuery = 'UPDATE demandes_acces SET statut = ?, lien_acces = ? WHERE id = ?';
                db.query(updateQuery, [statut, lien_acces, demande_id], async (err) => {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }

                    // Envoyer l'email à l'étudiant via Brevo
                    try {
                        if (statut === 'acceptee') {
                            const downloadLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/student/archived-reports`;
                            await sendAccessGrantedEmail(
                                request.etudiant_email,
                                request.etudiant_nom,
                                request.titre_rapport,
                                downloadLink
                            );
                        } else {
                            await sendAccessDeniedEmail(
                                request.etudiant_email,
                                request.etudiant_nom,
                                request.titre_rapport,
                                message || 'Votre demande ne correspond pas aux critères requis.'
                            );
                        }
                        
                        res.json({ message: `Demande ${statut === 'acceptee' ? 'acceptée' : 'refusée'} avec succès` });
                    } catch (emailError) {
                        console.error('Erreur lors de l\'envoi de l\'email:', emailError);
                        // On continue malgré l'erreur d'email
                        res.json({ 
                            message: `Demande ${statut === 'acceptee' ? 'acceptée' : 'refusée'} avec succès (email non envoyé)`,
                            emailError: emailError.message
                        });
                    }
                });
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // Lister les demandes d'accès pour une université
    getUniversityRequests: async (req, res) => {
        const universite_id = req.user.id;
        
        const query = `SELECT da.*, r.titre as rapport_titre 
            FROM demandes_acces da 
            JOIN rapports r ON da.rapport_id = r.id 
            WHERE r.entreprise_id = ? 
            ORDER BY da.date_demande DESC`;

        db.query(query, [universite_id], (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json(results);
        });
    },

    // Lister les demandes d'accès d'un étudiant
    getStudentRequests: async (req, res) => {
        const etudiant_id = req.user.id;
        
        const query = `SELECT * FROM demandes_acces 
            WHERE etudiant_id = ? 
            ORDER BY date_demande DESC`;

        db.query(query, [etudiant_id], (err, results) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json(results);
        });
    }
};

module.exports = accessRequestController;