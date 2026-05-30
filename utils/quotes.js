const motivationalQuotes = [
  {
    text: "You are not the darkness you endured. You are the light that refused to be extinguished.",
    author: "The Universe",
    category: "strength",
  },
  {
    text: "Every year that passes does not take from you — it adds. You are richer in wisdom, depth, and love.",
    author: "Time Itself",
    category: "growth",
  },
  {
    text: "Your dreams are not too big. The world simply hasn't yet adjusted to your magnitude.",
    author: "Destiny",
    category: "dreams",
  },
  {
    text: "The chapters that broke you were also the ones that built you into something extraordinary.",
    author: "Your Story",
    category: "resilience",
  },
  {
    text: "You carry galaxies inside you. Do not let the world convince you that you are ordinary.",
    author: "The Stars",
    category: "worth",
  },
  {
    text: "Today you are one year wiser, one year deeper, and one year closer to everything you desire.",
    author: "This Moment",
    category: "celebration",
  },
  {
    text: "Your kindness is not weakness. It is the rarest form of courage in this world.",
    author: "Love",
    category: "character",
  },
  {
    text: "Rest when you must, but never abandon the dream. Your best days are still ahead.",
    author: "Hope",
    category: "perseverance",
  },
  {
    text: "You are allowed to be both a masterpiece and a work in progress simultaneously.",
    author: "Growth",
    category: "self-love",
  },
  {
    text: "The people who truly see you are not looking at your flaws. They see your fire.",
    author: "Connection",
    category: "relationships",
  },
  {
    text: "Every single thing you have survived has been training for the magnificent life ahead.",
    author: "Providence",
    category: "strength",
  },
  {
    text: "Your laughter is medicine. Your presence is a gift. Never underestimate what you bring.",
    author: "Joy",
    category: "celebration",
  },
];

const imageQuotes = [
  "This moment held more magic than words can carry.",
  "Some memories are too precious for ordinary frames.",
  "A heartbeat frozen in golden light.",
  "Not all treasure glitters, but this one does.",
  "The universe conspired to create this perfect moment.",
  "Some stories are best told in silence and smiles.",
  "Time stood still here, just for a breath.",
  "This is what joy looks like when it has nowhere to hide.",
  "A piece of your story that deserves to live forever.",
  "Somewhere between ordinary and extraordinary, this happened.",
  "The kind of memory that warms you on cold nights.",
  "Beauty, captured in its most honest form.",
];

const getRandomQuotes = (count = 5) => {
  const shuffled = [...motivationalQuotes].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

const getAllMotivationalQuotes = () => motivationalQuotes;
const getImageQuotes = () => imageQuotes;

module.exports = { getRandomQuotes, getAllMotivationalQuotes, getImageQuotes };