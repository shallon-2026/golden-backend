const express = require("express");
const router = express.Router();
const { suggestText } = require("../services/aiSuggest");

router.post("/suggest", async (req, res) => {
  try {
    const { text = "", mode = "notes" } = req.body || {};
    const suggestion = await suggestText({ text, mode });
    res.json({ success: true, suggestion });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message || "AI suggest failed" });
  }
});

module.exports = router;