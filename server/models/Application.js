// Modèle de candidature (simplifié car nous utilisons MySQL directement)
class Application {
  constructor(studentId, offerId, status = 'pending') {
    this.studentId = studentId;
    this.offerId = offerId;
    this.status = status;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}

module.exports = Application;