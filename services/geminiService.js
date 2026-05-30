const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateDynamicQuestions({ username, culture }) {
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = `
Generate 5 short, playful, culturally adaptive birthday questions.
Tone: humble, interactive, professional.
Name: ${username}
Culture: ${culture}
Return JSON only:
{
 "questions":[
   {"id":"q1","question":"","placeholder":"","icon":""}
 ]
}
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  return JSON.parse(text);
}

module.exports = { generateDynamicQuestions };