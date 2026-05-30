const axios = require("axios");

let GoogleGenerativeAI;
try {
  ({ GoogleGenerativeAI } = require("@google/generative-ai"));
} catch {}

/**
 * DeepSeek (OpenAI-compatible) -> fallback Gemini.
 * Keep responses SHORT and usable as inline completion.
 */
async function suggestWithDeepSeek({ text, mode }) {
  const baseURL = process.env.DEEPSEEK_BASE_URL;
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!baseURL || !apiKey) throw new Error("DeepSeek not configured");

  const prompt = buildPrompt({ text, mode });

  const resp = await axios.post(
    `${baseURL}/chat/completions`,
    {
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You generate short, helpful inline text completions. Output only the completion text." },
        { role: "user", content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 40,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 10000,
    }
  );

  const out = resp.data?.choices?.[0]?.message?.content?.trim() || "";
  return sanitizeSuggestion(out);
}

async function suggestWithGemini({ text, mode }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !GoogleGenerativeAI) throw new Error("Gemini not configured");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = buildPrompt({ text, mode });

  const result = await model.generateContent(prompt);
  const out = result?.response?.text?.() || "";
  return sanitizeSuggestion(out.trim());
}

function buildPrompt({ text, mode }) {
  const baseRules = `
Return ONLY a short continuation/completion for the user's text.
Do NOT repeat the user's text. Do NOT add quotes. Do NOT add multiple options.
Keep it natural, professional, and concise (max 8 words).
`;

  const modeHint =
    mode === "wish"
      ? "Context: user is writing a short birthday wish to family."
      : "Context: user is writing a quick personal note/reminder.";

  return `${baseRules}\n${modeHint}\n\nUser text:\n${text}\n\nCompletion:`;
}

function sanitizeSuggestion(s) {
  // strip wrapping quotes/backticks/newlines
  return (s || "")
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/\n+/g, " ")
    .trim();
}

async function suggestText({ text, mode }) {
  const t = String(text || "");
  if (t.trim().length < 2) return "";

  // Try DeepSeek first, then Gemini fallback
  try {
    return await suggestWithDeepSeek({ text: t, mode });
  } catch {
    return await suggestWithGemini({ text: t, mode });
  }
}

module.exports = { suggestText };