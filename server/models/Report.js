// Modèle de rapport (simplifié car nous utilisons MySQL directement)
class Report {
  constructor(studentId, title, content, filePath, status = 'pending') {
    this.studentId = studentId;
    this.title = title;
    this.content = content;
    this.filePath = filePath;
    this.status = status;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}

module.exports = Report;