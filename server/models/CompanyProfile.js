// Modèle de profil entreprise (simplifié car nous utilisons MySQL directement)
class CompanyProfile {
  constructor(userId, phone, address, description) {
    this.userId = userId;
    this.phone = phone;
    this.address = address;
    this.description = description;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}

module.exports = CompanyProfile;