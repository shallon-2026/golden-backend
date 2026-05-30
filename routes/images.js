const express   = require('express');
const router    = express.Router();
const Session   = require('../models/Session');

const getSessionId = (req) =>
  req.headers['x-session-id'] || req.body?.sessionId || '';

// Default images — no Cloudinary upload needed for basic flow
const DEFAULT_IMAGES = [
  {
    id: 'default_1',
    url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&q=80',
    category: 'celebration',
    quote: 'Every candle lit is a year worth celebrating.',
  },
  {
    id: 'default_2',
    url: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=400&q=80',
    category: 'joy',
    quote: 'Joy is not in things; it is in us.',
  },
  {
    id: 'default_3',
    url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80',
    category: 'memories',
    quote: 'Some moments are too beautiful to be forgotten.',
  },
  {
    id: 'default_4',
    url: 'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?w=400&q=80',
    category: 'dreams',
    quote: "Dreams don't expire; only the dreamer does.",
  },
  {
    id: 'default_5',
    url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400&q=80',
    category: 'family',
    quote: 'Where family is, the heart is always home.',
  },
  {
    id: 'default_6',
    url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&q=80',
    category: 'celebration',
    quote: 'Life is the party — you are the guest of honour.',
  },
];

// ── GET images ───────────────────────────────────────────────
router.get('/', (req, res) => {
  res.json({
    success:    true,
    images:     DEFAULT_IMAGES,
    categories: ['celebration', 'joy', 'memories', 'dreams', 'family'],
  });
});

// ── POST save arrangement ─────────────────────────────────────
router.post('/arrange', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const { arrangement } = req.body;
    if (!Array.isArray(arrangement)) {
      return res.status(400).json({ error: 'arrangement must be an array' });
    }

    await Session.findOneAndUpdate(
      { sessionId },
      { imageArrangement: arrangement },
      { new: true }
    );

    res.json({ success: true, message: 'Arrangement saved' });
  } catch (err) {
    console.error('POST /images/arrange error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── POST upload images (optional Cloudinary) ──────────────────
router.post('/upload', async (req, res) => {
  try {
    // If no Cloudinary setup, just acknowledge
    res.json({
      success: true,
      images:  [],
      message: 'Upload endpoint ready',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;