// Modèle d'offre (simplifié car nous utilisons MySQL directement)
class Offer {
  constructor(entreprise_id, titre, description, lieu, duree, responsabilites, profil_recherche, avantages, competences, remuneration, type_offre, statut = 'published', date_debut_souhaitee = null, date_publication = null, date_expiration = null, contact_email = null, contact_phone = null) {
    this.entreprise_id = entreprise_id;
    this.titre = titre;
    this.description = description;
    this.lieu = lieu;
    this.duree = duree;
    this.responsabilites = responsabilites;
    this.profil_recherche = profil_recherche;
    this.avantages = avantages;
    this.competences = competences;
    this.remuneration = remuneration;
    this.type_offre = type_offre;
    this.statut = statut;
    this.date_debut_souhaitee = date_debut_souhaitee;
    this.date_publication = date_publication;
    this.date_expiration = date_expiration;
    this.contact_email = contact_email;
    this.contact_phone = contact_phone;
    this.deleted_at = null;
    this.created_at = new Date();
    this.updated_at = new Date();
  }
  
  // Méthode pour créer une offre dans la base de données
  static create(db, offerData, callback) {
    const query = `
      INSERT INTO offres (
        titre, 
        description, 
        entreprise_id, 
        lieu,
        duree,
        responsabilites,
        profil_recherche,
        avantages,
        competences,
        remuneration,
        type_offre,
        date_debut_souhaitee, 
        date_publication,
        date_expiration,
        contact_email,
        contact_phone,
        statut,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `;
    
    const values = [
      offerData.titre,
      offerData.description,
      offerData.entreprise_id,
      offerData.lieu,
      offerData.duree,
      offerData.responsabilites || null,
      offerData.profil_recherche || null,
      offerData.avantages || null,
      offerData.competences || null,
      offerData.remuneration || null,
      offerData.type_offre || 'stage',
      offerData.date_debut_souhaitee || null,
      offerData.date_publication || null,
      offerData.date_expiration || null,
      offerData.contact_email || null,
      offerData.contact_phone || null,
      offerData.statut || 'published'
    ];
    
    db.query(query, values, callback);
  }
  
  // Méthode pour obtenir toutes les offres
  static getAll(db, callback) {
    const query = `
      SELECT 
        o.*, 
        u.nom as entreprise_nom,
        u.email as entreprise_email
      FROM offres o
      JOIN users u ON o.entreprise_id = u.id
      WHERE o.deleted_at IS NULL
      ORDER BY o.created_at DESC
    `;
    
    db.query(query, callback);
  }
  
  // Méthode pour obtenir une offre par ID
  static getById(db, id, callback) {
    const query = `
      SELECT 
        o.*, 
        u.nom as entreprise_nom,
        u.email as entreprise_email
      FROM offres o
      JOIN users u ON o.entreprise_id = u.id
      WHERE o.id = ? AND o.deleted_at IS NULL
    `;
    
    db.query(query, [id], callback);
  }
  
  // Méthode pour obtenir les offres d'une entreprise
  static getByCompany(db, entrepriseId, callback) {
    const query = `
      SELECT 
        o.*, 
        u.nom as entreprise_nom
      FROM offres o
      JOIN users u ON o.entreprise_id = u.id
      WHERE o.entreprise_id = ? AND o.deleted_at IS NULL
      ORDER BY o.created_at DESC
    `;
    
    db.query(query, [entrepriseId], callback);
  }
  
  // Méthode pour mettre à jour une offre
  static update(db, id, offerData, entrepriseId, callback) {
    const query = `
      UPDATE offres 
      SET 
        titre = ?, 
        description = ?, 
        lieu = ?, 
        duree = ?, 
        responsabilites = ?, 
        profil_recherche = ?, 
        avantages = ?, 
        competences = ?, 
        remuneration = ?, 
        type_offre = ?, 
        statut = ?,
        date_debut_souhaitee = ?,
        date_publication = ?,
        date_expiration = ?,
        contact_email = ?,
        contact_phone = ?
      WHERE id = ? AND entreprise_id = ?
    `;
    
    const values = [
      offerData.titre || null,
      offerData.description || null,
      offerData.lieu || null,
      offerData.duree || null,
      offerData.responsabilites || null,
      offerData.profil_recherche || null,
      offerData.avantages || null,
      offerData.competences || null,
      offerData.remuneration || null,
      offerData.type_offre || 'stage',
      offerData.statut || 'published',
      offerData.date_debut_souhaitee || null,
      offerData.date_publication || null,
      offerData.date_expiration || null,
      offerData.contact_email || null,
      offerData.contact_phone || null,
      id,
      entrepriseId
    ];
    
    db.query(query, values, callback);
  }
  
  // Méthode pour supprimer une offre (soft delete)
  static delete(db, id, entrepriseId, callback) {
    const query = 'UPDATE offres SET deleted_at = NOW() WHERE id = ? AND entreprise_id = ?';
    db.query(query, [id, entrepriseId], callback);
  }
}

module.exports = Offer;