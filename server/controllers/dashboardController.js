const pool = require('../config/db');

// Récupérer toutes les données du tableau de bord
exports.getDashboardData = async (req, res) => {
    try {
        const companyId = req.user.id;

        // Récupérer les statistiques de base
        const statsQuery = `
            SELECT 
                (SELECT COUNT(*) FROM Offer WHERE company_id = $1 AND status = 'active') as active_offers,
                (SELECT COUNT(*) FROM Application WHERE company_id = $1) as total_applications,
                (SELECT COUNT(*) FROM Application WHERE company_id = $1 AND status = 'pending') as pending_applications,
                (SELECT COUNT(*) FROM StudentProfile WHERE internship_company_id = $1 AND status = 'active') as active_interns
        `;
        
        const stats = await pool.query(statsQuery, [companyId]);

        // Récupérer les candidatures récentes
        const recentApplicationsQuery = `
            SELECT 
                a.id,
                u.first_name || ' ' || u.last_name as candidate_name,
                o.title as offer,
                a.status,
                a.created_at as date,
                u.email
            FROM Application a
            JOIN Users u ON a.student_id = u.id
            JOIN Offer o ON a.offer_id = o.id
            WHERE a.company_id = $1
            ORDER BY a.created_at DESC
            LIMIT 3
        `;

        const recentApplications = await pool.query(recentApplicationsQuery, [companyId]);

        // Récupérer les offres actives
        const activeOffersQuery = `
            SELECT 
                o.id,
                o.title,
                (SELECT COUNT(*) FROM Application WHERE offer_id = o.id) as applications,
                o.views,
                o.status
            FROM Offer o
            WHERE o.company_id = $1 AND o.status = 'active'
            ORDER BY o.created_at DESC
            LIMIT 3
        `;

        const activeOffers = await pool.query(activeOffersQuery, [companyId]);

        // Récupérer les stagiaires actifs
        const internsQuery = `
            SELECT 
                s.id,
                u.first_name || ' ' || u.last_name as name,
                s.position,
                s.start_date,
                s.progress
            FROM StudentProfile s
            JOIN Users u ON s.user_id = u.id
            WHERE s.internship_company_id = $1 AND s.status = 'active'
            ORDER BY s.start_date DESC
            LIMIT 3
        `;

        const interns = await pool.query(internsQuery, [companyId]);

        // Calculer le taux de réponse
        const responseRateQuery = `
            SELECT 
                ROUND(
                    (COUNT(CASE WHEN status != 'pending' THEN 1 END)::NUMERIC / 
                    NULLIF(COUNT(*)::NUMERIC, 0) * 100), 
                    2
                ) as response_rate
            FROM Application
            WHERE company_id = $1
        `;

        const responseRate = await pool.query(responseRateQuery, [companyId]);

        res.json({
            stats: stats.rows[0],
            recentApplications: recentApplications.rows,
            activeOffers: activeOffers.rows,
            interns: interns.rows,
            responseRate: responseRate.rows[0].response_rate || 0
        });

    } catch (error) {
        console.error('Erreur lors de la récupération des données du tableau de bord:', error);
        res.status(500).json({ 
            message: 'Erreur lors de la récupération des données du tableau de bord',
            error: error.message 
        });
    }
};

// Mettre à jour le statut d'une application
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { applicationId, status } = req.body;
        const companyId = req.user.id;

        const updateQuery = `
            UPDATE Application
            SET status = $1,
                updated_at = NOW()
            WHERE id = $2 AND company_id = $3
            RETURNING *
        `;

        const result = await pool.query(updateQuery, [status, applicationId, companyId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Application non trouvée' });
        }

        res.json({ 
            message: 'Statut de la candidature mis à jour avec succès',
            application: result.rows[0] 
        });

    } catch (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
        res.status(500).json({ 
            message: 'Erreur lors de la mise à jour du statut',
            error: error.message 
        });
    }
};

// Mettre à jour la progression d'un stagiaire
exports.updateInternProgress = async (req, res) => {
    try {
        const { internId, progress } = req.body;
        const companyId = req.user.id;

        const updateQuery = `
            UPDATE StudentProfile
            SET progress = $1,
                updated_at = NOW()
            WHERE id = $2 AND internship_company_id = $3
            RETURNING *
        `;

        const result = await pool.query(updateQuery, [progress, internId, companyId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Stagiaire non trouvé' });
        }

        res.json({ 
            message: 'Progression du stagiaire mise à jour avec succès',
            intern: result.rows[0] 
        });

    } catch (error) {
        console.error('Erreur lors de la mise à jour de la progression:', error);
        res.status(500).json({ 
            message: 'Erreur lors de la mise à jour de la progression',
            error: error.message 
        });
    }
};