const express = require('express');
const router  = express.Router();
const Note    = require('../models/Note');

const getSessionId = (req) =>
  req.headers['x-session-id'] || req.body?.sessionId || req.query?.sessionId || '';

// ── GET all notes ────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const notes = await Note.find({
      sessionId,
      isArchived: false,
    }).sort({ isPinned: -1, createdAt: -1 });

    res.json({ success: true, notes });
  } catch (err) {
    console.error('GET /notes error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── POST create note ─────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const { title, content, type, tags, color } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const note = await Note.create({
      sessionId,
      title:   title.trim(),
      content: (content || '').trim(),
      type:    type  || 'note',
      tags:    tags  || [],
      color:   color || '#D4AF37',
    });

    res.status(201).json({ success: true, note });
  } catch (err) {
    console.error('POST /notes error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── PUT update note ──────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, sessionId },
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json({ success: true, note });
  } catch (err) {
    console.error('PUT /notes/:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE note ──────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const note = await Note.findOneAndDelete({ _id: req.params.id, sessionId });
    if (!note) return res.status(404).json({ error: 'Note not found' });

    res.json({ success: true, message: 'Note deleted' });
  } catch (err) {
    console.error('DELETE /notes/:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH toggle pin ─────────────────────────────────────────
router.patch('/:id/pin', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const note = await Note.findOne({ _id: req.params.id, sessionId });
    if (!note) return res.status(404).json({ error: 'Note not found' });

    note.isPinned = !note.isPinned;
    await note.save();

    res.json({ success: true, note });
  } catch (err) {
    console.error('PATCH /notes/:id/pin error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;