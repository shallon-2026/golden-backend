const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Session = require('../models/Session');

// ── Create Session ──────────────────────────────────────────
router.post('/create', async (req, res) => {
  try {
    const { username } = req.body;

    if (!username || typeof username !== 'string' || username.trim().length < 2) {
      return res.status(400).json({
        error: 'Username must be at least 2 characters',
      });
    }

    const cleanName = username.trim();
    const sessionId = uuidv4();

    // Create session document
    const session = new Session({
      sessionId,
      username: cleanName,
      metadata: {
        userAgent: req.headers['user-agent'] || 'Unknown',
        startedAt: new Date(),
      },
    });

    await session.save();

    // Sign JWT
    const token = jwt.sign(
      { sessionId, username: cleanName },
      process.env.JWT_SECRET || 'fallback_secret_change_me',
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success:   true,
      token,
      sessionId,
      username:  cleanName,
      message:   'Session created successfully',
    });
  } catch (err) {
    console.error('❌ Session create error:', err);
    return res.status(500).json({
      error:   err.message || 'Failed to create session',
      details: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }
});

// ── Update current step ─────────────────────────────────────
router.patch('/step', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'] || req.body.sessionId;
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const { currentStep, completedStep } = req.body;

    const update = { currentStep };
    if (typeof completedStep === 'number') {
      update.$addToSet = { completedSteps: completedStep };
    }

    await Session.findOneAndUpdate({ sessionId }, update, { new: true });
    return res.json({ success: true });
  } catch (err) {
    console.error('❌ Step update error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// ── Save onboarding answers ─────────────────────────────────
router.patch('/answers', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'] || req.body.sessionId;
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const { answers } = req.body;
    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ error: 'Answers object required' });
    }

    await Session.findOneAndUpdate(
      { sessionId },
      { answers: new Map(Object.entries(answers)) },
      { new: true }
    );

    return res.json({ success: true });
  } catch (err) {
    console.error('❌ Answers save error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// ── Save social answer ──────────────────────────────────────
router.patch('/social', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'] || req.body.sessionId;
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const { socialAnswer } = req.body;

    await Session.findOneAndUpdate(
      { sessionId },
      { socialAnswer },
      { new: true }
    );

    return res.json({ success: true });
  } catch (err) {
    console.error('❌ Social answer error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// ── Get current session ─────────────────────────────────────
router.get('/me', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'];
    const authHeader = req.headers.authorization;

    let resolvedId = sessionId;

    if (!resolvedId && authHeader) {
      try {
        const token   = authHeader.split(' ')[1];
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET || 'fallback_secret_change_me'
        );
        resolvedId = decoded.sessionId;
      } catch {
        return res.status(401).json({ error: 'Invalid token' });
      }
    }

    if (!resolvedId) {
      return res.status(400).json({ error: 'Session ID required' });
    }

    const session = await Session.findOne({ sessionId: resolvedId });
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    return res.json({ success: true, session });
  } catch (err) {
    console.error('❌ Get session error:', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;