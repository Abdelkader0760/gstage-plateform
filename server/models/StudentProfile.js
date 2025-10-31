// Modèle de profil étudiant (simplifié car nous utilisons MySQL directement)
class StudentProfile {
  constructor(userId, phone, school, major, year) {
    this.userId = userId;
    this.phone = phone;
    this.school = school;
    this.major = major;
    this.year = year;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}

module.exports = StudentProfile;