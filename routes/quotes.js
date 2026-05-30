const express = require('express');
const router  = express.Router();
const axios   = require('axios');
const { getAllMotivationalQuotes, getRandomQuotes } = require('../utils/quotes');

// ── GET motivational quotes (AI + fallback) ───────────────────
router.get('/motivational', async (req, res) => {
  const { username } = req.query;

  // Try DeepSeek AI
  try {
    const aiRes = await axios.post(
      `${process.env.DEEPSEEK_BASE_URL}/chat/completions`,
      {
        model: 'deepseek-chat',
        messages: [
          {
            role:    'system',
            content: `You are a heartfelt birthday assistant. Generate powerful, 
                      emotionally resonant birthday motivational quotes. 
                      Each quote: 15-40 words, unique, uplifting.
                      Return a JSON object: { "quotes": [ { "text": "...", "author": "...", "category": "..." } ] }
                      Use these categories: strength, growth, dreams, resilience, worth, celebration, character, perseverance.
                      Generate exactly 8 quotes.`,
          },
          {
            role:    'user',
            content: `Generate 8 powerful birthday motivational quotes${
              username ? ` for someone named ${username}` : ''
            }. Return only valid JSON.`,
          },
        ],
        temperature:     0.8,
        max_tokens:      900,
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          Authorization:  `Bearer ${process.env.DEEPSEEK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 12000,
      }
    );

    const raw    = aiRes.data.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(raw);
    const quotes = parsed.quotes || parsed;

    if (Array.isArray(quotes) && quotes.length > 0) {
      return res.json({ success: true, quotes, source: 'ai' });
    }

    throw new Error('AI returned empty quotes array');
  } catch (aiErr) {
    console.warn('⚠️  DeepSeek AI unavailable:', aiErr.message);
  }

  // Fallback to curated
  const quotes = getAllMotivationalQuotes();
  res.json({ success: true, quotes, source: 'curated' });
});

// ── GET random quotes ────────────────────────────────────────
router.get('/random', (req, res) => {
  const count  = Math.min(parseInt(req.query.count, 10) || 5, 12);
  const quotes = getRandomQuotes(count);
  res.json({ success: true, quotes });
});

module.exports = router;