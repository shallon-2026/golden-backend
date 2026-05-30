// culturallyAdaptiveQuestions.js

const questionBanks = [

  // BANK 1 — Identity & Vibe
  Array.from({ length: 10 }).map((_, i) => ({
    id: `q${i + 1}`,
    type: "text",
    icon: ["🌍","🎭","🎨","🎶","🏡","🌞","📚","✨","🎤","💡"][i],
    question: [
      "If your personality was a local dish, what would it be?",
      "What festival best matches your energy?",
      "If elders described your character, what would they say?",
      "What traditional value represents you most?",
      "If your vibe had a soundtrack, what genre fits?",
      "What proverb reflects your mindset?",
      "If you were a season in your region, which one?",
      "What color represents your spirit today?",
      "If your name had a meaning beyond words, what would it be?",
      "What role do you naturally take in gatherings?"
    ][i],
    placeholder: "Short and playful answer..."
  })),

  // BANK 2 — Social & Community
  Array.from({ length: 10 }).map((_, i) => ({
    id: `q${i + 1}`,
    type: "text",
    icon: ["🤝","🎉","🥂","🏆","🎁","📸","👥","🗣️","💬","🌟"][i],
    question: [
      "What do your friends appreciate most about you?",
      "If your community hosted a day for you, what would happen?",
      "What compliment stays with you?",
      "What’s your strongest social skill?",
      "If you planned a cultural celebration, what’s first?",
      "What memory with loved ones makes you smile?",
      "Are you the planner or the spontaneous one?",
      "What makes a conversation meaningful to you?",
      "What simple gesture means the most to you?",
      "What would your family proudly say about you?"
    ][i],
    placeholder: "In simple words..."
  })),

  // BANK 3 — Growth & Reflection
  Array.from({ length: 10 }).map((_, i) => ({
    id: `q${i + 1}`,
    type: "text",
    icon: ["📈","🌱","🔥","📖","🧠","🎯","🚀","🛤️","🏡","🌤️"][i],
    question: [
      "What small win are you proud of?",
      "What habit improved your life recently?",
      "What motivates you daily?",
      "What chapter are you currently writing?",
      "What skill are you sharpening?",
      "What goal quietly excites you?",
      "Where are you growing the most?",
      "What challenge shaped you positively?",
      "What value guides your decisions?",
      "What defines a good year for you?"
    ][i],
    placeholder: "Keep it light and honest..."
  })),

  // BANK 4 — Playful Trivia Style
  Array.from({ length: 10 }).map((_, i) => ({
    id: `q${i + 1}`,
    type: "text",
    icon: ["🦸","🎬","📺","🎮","🍰","🎨","🌊","🎵","📜","🏖️"][i],
    question: [
      "If you had a superhero name, what would it be?",
      "If your life had a movie title, what is it?",
      "If today had a headline, what would it say?",
      "If your year was a game level, what level?",
      "If happiness was a dessert, which one?",
      "If your mood was a painting, describe it.",
      "If your energy was weather, what forecast?",
      "What song matches your vibe today?",
      "If you created a personal slogan, what is it?",
      "If you had a theme park ride named after you, what would it be?"
    ][i],
    placeholder: "Be creative..."
  })),

  // BANK 5 — Future & Vision
  Array.from({ length: 10 }).map((_, i) => ({
    id: `q${i + 1}`,
    type: "text",
    icon: ["🌅","✈️","📆","🧭","📚","🌍","💎","🌟","🎓","🛠️"][i],
    question: [
      "Where would you love to travel next?",
      "What future skill excites you?",
      "What experience do you want more of?",
      "What direction are you heading toward?",
      "What inspires your next move?",
      "What impact do you want to create?",
      "What personal quality will you strengthen?",
      "What memory do you want to create this year?",
      "What’s one milestone you look forward to?",
      "What does success personally mean to you?"
    ][i],
    placeholder: "Short thoughtful answer..."
  })),

];

const selectedBankIndex = Math.floor(Math.random() * questionBanks.length);

const getQuestions = () => questionBanks[selectedBankIndex];

const getVersion = () => `cultural_bank_${selectedBankIndex}`;

module.exports = { getQuestions, getVersion };