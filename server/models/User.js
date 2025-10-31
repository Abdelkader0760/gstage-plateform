// Modèle d'utilisateur (simplifié car nous utilisons MySQL directement)
class User {
  constructor(id, name, email, password, role, status = 'active') {
    this.id = id;
    this.name = name;
    this.email = email;
    this.password = password;
    this.role = role;
    this.status = status;
    this.createdAt = new Date();
  }

  // Méthode pour vérifier le mot de passe (sera implémentée avec bcrypt)
  async comparePassword(password) {
    // Cette méthode sera implémentée dans le contrôleur avec bcrypt
    return false;
  }

  // Méthode pour masquer le mot de passe lors de la sérialisation
  toJSON() {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }
}

module.exports = User;