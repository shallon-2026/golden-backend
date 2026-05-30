const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const sendWishEmail = async (toEmails, wish, senderName) => {
  const familyEmails = toEmails || process.env.FAMILY_EMAILS?.split(',').map(e => e.trim()) || [];
  
  if (familyEmails.length === 0) {
    throw new Error('No recipient emails configured');
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { 
          background: #0B0B0D; 
          color: #F3E5AB; 
          font-family: Georgia, serif; 
          margin: 0; 
          padding: 0; 
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          padding: 40px 20px; 
        }
        .header { 
          text-align: center; 
          border-bottom: 1px solid #D4AF37; 
          padding-bottom: 30px; 
          margin-bottom: 30px; 
        }
        .title { 
          font-size: 32px; 
          color: #D4AF37; 
          margin: 0; 
          letter-spacing: 3px; 
        }
        .subtitle { 
          font-size: 14px; 
          color: #AA7C11; 
          letter-spacing: 2px; 
          margin-top: 8px; 
        }
        .wish-box { 
          background: rgba(212, 175, 55, 0.05); 
          border: 1px solid rgba(212, 175, 55, 0.3); 
          border-radius: 12px; 
          padding: 30px; 
          margin: 20px 0; 
          text-align: center; 
        }
        .wish-text { 
          font-size: 22px; 
          color: #F3E5AB; 
          font-style: italic; 
          line-height: 1.6; 
        }
        .sender { 
          color: #D4AF37; 
          font-size: 12px; 
          letter-spacing: 2px; 
          margin-top: 20px; 
        }
        .footer { 
          text-align: center; 
          color: #555; 
          font-size: 11px; 
          margin-top: 40px; 
          border-top: 1px solid #222; 
          padding-top: 20px; 
        }
        .crown { 
          font-size: 40px; 
          margin-bottom: 10px; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="crown">👑</div>
          <h1 class="title">A Birthday Wish</h1>
          <p class="subtitle">THE GOLDEN SOVEREIGNTY CELEBRATION</p>
        </div>
        
        <div class="wish-box">
          <p class="wish-text">"${wish}"</p>
          <p class="sender">— With Love, ${senderName || 'A Cherished Soul'}</p>
        </div>
        
        <p style="text-align: center; color: #888; font-size: 13px; line-height: 1.8;">
          This heartfelt wish has been sent from the Golden Sovereignty Birthday Experience.<br>
          May it bring warmth, love, and golden blessings to all who receive it. 🌟
        </p>
        
        <div class="footer">
          <p>© 2026 Golden Sovereignty — Crafted with Golden Intentions</p>
          <p>${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: familyEmails.join(', '),
    subject: `🎂 A Golden Birthday Wish from ${senderName || 'Your Loved One'}`,
    html: htmlContent,
    text: `Birthday Wish from ${senderName}: "${wish}"`,
  });

  return info;
};

const verifyConnection = async () => {
  try {
    await transporter.verify();
    console.log('✅ SMTP Connection verified');
    return true;
  } catch (error) {
    console.warn('⚠️ SMTP verification failed:', error.message);
    return false;
  }
};

module.exports = { sendWishEmail, verifyConnection, transporter };