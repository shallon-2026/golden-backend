const express = require('express');
const router  = express.Router();
const Task    = require('../models/Task');

const getSessionId = (req) =>
  req.headers['x-session-id'] || req.body?.sessionId || req.query?.sessionId || '';

// ── GET tasks ────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const filter = { sessionId };

    if (req.query.date) {
      const day   = new Date(req.query.date);
      const start = new Date(day); start.setHours(0,  0,  0,   0);
      const end   = new Date(day); end.setHours(23, 59, 59, 999);
      filter.scheduledDate = { $gte: start, $lte: end };
    }

    if (req.query.status) filter.status = req.query.status;

    const tasks = await Task.find(filter).sort({ scheduledDate: 1 });
    res.json({ success: true, tasks });
  } catch (err) {
    console.error('GET /tasks error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── POST create task ─────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const { title, scheduledDate } = req.body;
    if (!title?.trim())   return res.status(400).json({ error: 'Title required' });
    if (!scheduledDate)   return res.status(400).json({ error: 'Scheduled date required' });

    const task = await Task.create({ sessionId, ...req.body });
    res.status(201).json({ success: true, task });
  } catch (err) {
    console.error('POST /tasks error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── PUT update task ──────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, sessionId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ success: true, task });
  } catch (err) {
    console.error('PUT /tasks/:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH complete task ──────────────────────────────────────
router.patch('/:id/complete', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, sessionId },
      { status: 'completed', completedAt: new Date() },
      { new: true }
    );

    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ success: true, task });
  } catch (err) {
    console.error('PATCH /tasks/:id/complete error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE task ──────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    if (!sessionId) return res.status(400).json({ error: 'Session ID required' });

    const task = await Task.findOneAndDelete({ _id: req.params.id, sessionId });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    console.error('DELETE /tasks/:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;