const brevo = require('@getbrevo/brevo');
const nodemailer = require('nodemailer');
require('dotenv').config();

// Configuration du client Brevo
const emailAPI = new brevo.TransactionalEmailsApi();
emailAPI.authentications.apiKey.apiKey = process.env.EMAIL_PASS || "xkeysib-xxxxxxxxxxxxxxxxxxxxx";

// Configuration du transporteur Gmail de secours
const gmailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  }
});

/**
 * Template HTML amélioré pour les emails
 */
const getEmailTemplate = (content) => `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Notification Gestion Stage</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fa; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
          <!-- En-tête -->
          <tr>
            <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -0.5px;">
                📚 Gestion Stage
              </h1>
            </td>
          </tr>
          
          <!-- Contenu principal -->
          <tr>
            <td style="padding: 40px 30px;">
              ${content}
            </td>
          </tr>
          
          <!-- Pied de page -->
          <tr>
            <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
              <p style="margin: 0 0 10px 0; color: #6c757d; font-size: 14px;">
                Cet email a été envoyé automatiquement, merci de ne pas y répondre.
              </p>
              <p style="margin: 0; color: #6c757d; font-size: 13px;">
                © ${new Date().getFullYear()} Gestion Stage. Tous droits réservés.
              </p>
            </td>
          </tr>
        </table>
        
        <!-- Note supplémentaire -->
        <table width="600" cellpadding="0" cellspacing="0" style="margin-top: 20px;">
          <tr>
            <td style="text-align: center; color: #6c757d; font-size: 12px; padding: 0 20px;">
              Vous recevez cet email car vous avez effectué une demande d'accès à un rapport de stage.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

/**
 * Envoyer un email de notification pour une demande d'accès acceptée
 * @param {string} studentEmail - Email de l'étudiant
 * @param {string} studentName - Nom de l'étudiant
 * @param {string} reportTitle - Titre du rapport
 * @param {string} downloadLink - Lien de téléchargement du rapport
 */
const sendAccessGrantedEmail = async (studentEmail, studentName, reportTitle, downloadLink) => {
  const content = `
    <div style="text-align: center; margin-bottom: 30px;">
      <div style="display: inline-block; background-color: #d4edda; border-radius: 50%; padding: 20px; margin-bottom: 20px;">
        <span style="font-size: 48px;">✅</span>
      </div>
      <h2 style="color: #28a745; margin: 0; font-size: 24px; font-weight: 600;">
        Demande acceptée !
      </h2>
    </div>
    
    <p style="color: #495057; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
      Bonjour <strong>${studentName}</strong>,
    </p>
    
    <p style="color: #495057; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
      Nous avons le plaisir de vous informer que votre demande d'accès au rapport de stage a été <strong style="color: #28a745;">approuvée</strong>.
    </p>
    
    <div style="background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin: 25px 0; border-radius: 4px;">
      <p style="margin: 0; color: #495057; font-size: 15px;">
        <strong style="color: #667eea;">📄 Rapport concerné :</strong><br>
        <span style="font-size: 16px; color: #212529;">${reportTitle}</span>
      </p>
    </div>
    
    <p style="color: #495057; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
      Vous pouvez dès maintenant télécharger le document en cliquant sur le bouton ci-dessous :
    </p>
    
    <div style="text-align: center; margin: 35px 0;">
      <a href="${downloadLink}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); transition: transform 0.2s;">
        📥 Télécharger le rapport
      </a>
    </div>
    
    <div style="background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 8px; padding: 15px; margin: 25px 0;">
      <p style="margin: 0; color: #856404; font-size: 14px; line-height: 1.5;">
        <strong>💡 Le bouton ne fonctionne pas ?</strong><br>
        Copiez et collez ce lien dans votre navigateur :<br>
        <a href="${downloadLink}" style="color: #667eea; word-break: break-all;">${downloadLink}</a>
      </p>
    </div>
    
    <p style="color: #6c757d; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0;">
      Bonne lecture !<br><br>
      <strong style="color: #495057;">L'équipe Gestion Stage</strong>
    </p>
  `;

  try {
    // Création du message
    let message = new brevo.SendSmtpEmail();
    message.subject = '✅ Accès au rapport approuvé - Téléchargement disponible';
    message.sender = { 
      name: "Gestion Stage", 
      email: process.env.EMAIL_FROM ? process.env.EMAIL_FROM.split('<')[1].replace('>', '') : (process.env.EMAIL_USER || "no-reply@gestionstage.com")
    };
    message.to = [{ email: studentEmail, name: studentName }];
    message.htmlContent = getEmailTemplate(content);
    
    const response = await emailAPI.sendTransacEmail(message);
    console.log('✅ Email d\'accès accepté envoyé: %s', response.body.messageId);
    return response.body;
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'email d\'accès accepté via Brevo:', error);
    
    // Mécanisme de secours avec Gmail
    try {
      console.log('🔄 Tentative d\'envoi via Gmail de secours...');
      const mailOptions = {
        from: process.env.EMAIL_FROM || `"Gestion Stage" <${process.env.GMAIL_USER}>`,
        to: studentEmail,
        subject: '✅ Accès au rapport approuvé - Téléchargement disponible',
        html: getEmailTemplate(content)
      };
      
      const info = await gmailTransporter.sendMail(mailOptions);
      console.log('✅ Email d\'accès accepté envoyé via Gmail: %s', info.messageId);
      return { messageId: info.messageId };
    } catch (gmailError) {
      console.error('❌ Erreur lors de l\'envoi de l\'email d\'accès accepté via Gmail:', gmailError);
      throw gmailError;
    }
  }
};

/**
 * Envoyer un email de notification pour une demande d'accès refusée
 * @param {string} studentEmail - Email de l'étudiant
 * @param {string} studentName - Nom de l'étudiant
 * @param {string} reportTitle - Titre du rapport
 * @param {string} reason - Raison du refus
 */
const sendAccessDeniedEmail = async (studentEmail, studentName, reportTitle, reason) => {
  const content = `
    <div style="text-align: center; margin-bottom: 30px;">
      <div style="display: inline-block; background-color: #f8d7da; border-radius: 50%; padding: 20px; margin-bottom: 20px;">
        <span style="font-size: 48px;">❌</span>
      </div>
      <h2 style="color: #dc3545; margin: 0; font-size: 24px; font-weight: 600;">
        Demande refusée
      </h2>
    </div>
    
    <p style="color: #495057; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
      Bonjour <strong>${studentName}</strong>,
    </p>
    
    <p style="color: #495057; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
      Nous regrettons de vous informer que votre demande d'accès au rapport de stage n'a pas pu être approuvée.
    </p>
    
    <div style="background-color: #f8f9fa; border-left: 4px solid #dc3545; padding: 20px; margin: 25px 0; border-radius: 4px;">
      <p style="margin: 0 0 15px 0; color: #495057; font-size: 15px;">
        <strong style="color: #dc3545;">📄 Rapport concerné :</strong><br>
        <span style="font-size: 16px; color: #212529;">${reportTitle}</span>
      </p>
      <p style="margin: 0; color: #495057; font-size: 15px;">
        <strong style="color: #dc3545;">📝 Motif du refus :</strong><br>
        <span style="font-size: 15px; color: #212529; font-style: italic;">${reason}</span>
      </p>
    </div>
    
    <div style="background-color: #e7f3ff; border: 1px solid #0dcaf0; border-radius: 8px; padding: 20px; margin: 25px 0;">
      <p style="margin: 0 0 10px 0; color: #055160; font-size: 15px; font-weight: 600;">
        ℹ️ Besoin d'aide ?
      </p>
      <p style="margin: 0; color: #055160; font-size: 14px; line-height: 1.5;">
        Si vous avez des questions concernant cette décision ou si vous souhaitez obtenir plus d'informations, n'hésitez pas à contacter l'administrateur de la plateforme.
      </p>
    </div>
    
    <p style="color: #6c757d; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0;">
      Nous vous remercions de votre compréhension.<br><br>
      <strong style="color: #495057;">L'équipe Gestion Stage</strong>
    </p>
  `;

  try {
    // Création du message
    let message = new brevo.SendSmtpEmail();
    message.subject = '❌ Demande d\'accès au rapport - Décision';
    message.sender = { 
      name: "Gestion Stage", 
      email: process.env.EMAIL_FROM ? process.env.EMAIL_FROM.split('<')[1].replace('>', '') : (process.env.EMAIL_USER || "no-reply@gestionstage.com")
    };
    message.to = [{ email: studentEmail, name: studentName }];
    message.htmlContent = getEmailTemplate(content);
    
    const response = await emailAPI.sendTransacEmail(message);
    console.log('✅ Email d\'accès refusé envoyé: %s', response.body.messageId);
    return response.body;
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'email d\'accès refusé via Brevo:', error);
    
    // Mécanisme de secours avec Gmail
    try {
      console.log('🔄 Tentative d\'envoi via Gmail de secours...');
      const mailOptions = {
        from: process.env.EMAIL_FROM || `"Gestion Stage" <${process.env.GMAIL_USER}>`,
        to: studentEmail,
        subject: '❌ Demande d\'accès au rapport - Décision',
        html: getEmailTemplate(content)
      };
      
      const info = await gmailTransporter.sendMail(mailOptions);
      console.log('✅ Email d\'accès refusé envoyé via Gmail: %s', info.messageId);
      return { messageId: info.messageId };
    } catch (gmailError) {
      console.error('❌ Erreur lors de l\'envoi de l\'email d\'accès refusé via Gmail:', gmailError);
      throw gmailError;
    }
  }
};

module.exports = {
  sendAccessGrantedEmail,
  sendAccessDeniedEmail
};