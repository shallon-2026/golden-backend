const express = require('express');
const router = express.Router();
const { getQuestions, getSocialQuestion, getVersion } = require('../utils/questions');

// Get onboarding questions (changes every server restart)
router.get('/', (req, res) => {
  res.json({
    success: true,
    questions: getQuestions(),
    version: getVersion(),
  });
});

// Get social question
router.get('/social', (req, res) => {
  res.json({
    success: true,
    question: getSocialQuestion(),
  });
});

module.exports = router;