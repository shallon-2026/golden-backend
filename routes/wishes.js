const express      = require('express');
const router       = express.Router();
const Wish         = require('../models/Wish');
const PendingWish  = require('../models/PendingWish');
const { sendWishEmail } = require('../config/mailer');

const getSessionId = (req) =>
  req.headers['x-session-id'] || req.body?.sessionId || '';

// ── POST send wish ────────────────────────────────────────────
router.post('/send', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const { wish, senderName, recipients } = req.body;

    if (!wish || wish.trim().length < 3) {
      return res.status(400).json({ error: 'Wish must be at least 3 characters' });
    }

    const familyEmails = (
      recipients ||
      (process.env.FAMILY_EMAILS || '').split(',').map(e => e.trim()).filter(Boolean)
    );

    // Save to DB first
    const wishDoc = await Wish.create({
      sessionId,
      senderName: (senderName || 'A Cherished Soul').trim(),
      wish:       wish.trim(),
      recipients: familyEmails,
      status:     'pending',
    });

    // Try to send email
    try {
      await sendWishEmail(familyEmails, wish.trim(), senderName);

      wishDoc.status = 'sent';
      wishDoc.sentAt = new Date();
      await wishDoc.save();

      return res.json({
        success: true,
        offline: false,
        message: 'Your wish has been sent to all family members! 🌟',
        wishId:  wishDoc._id,
      });
    } catch (emailErr) {
      console.warn('Email send failed, queueing offline:', emailErr.message);

      // Queue for retry
      await PendingWish.create({
        sessionId,
        senderName: (senderName || 'A Cherished Soul').trim(),
        wish:       wish.trim(),
        recipients: familyEmails,
      });

      wishDoc.status = 'queued_offline';
      await wishDoc.save();

      return res.json({
        success: true,
        offline: true,
        message: 'Wish saved — will be sent automatically when connection is restored 💫',
        wishId:  wishDoc._id,
      });
    }
  } catch (err) {
    console.error('POST /wishes/send error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── GET wishes for session ────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const wishes = await Wish.find({ sessionId })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, wishes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;