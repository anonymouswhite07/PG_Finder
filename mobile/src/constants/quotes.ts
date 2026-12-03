export const BUILTIN_QUOTES: { text: string; author: string }[] = [
  { text: "Every great journey begins with a single step and a safe place to rest.", author: "PG Finder Daily" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "Your environment shapes your focus; choose spaces that lift you up.", author: "PG Finder Daily" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "Dream big, start small, but most of all, start today.", author: "Simon Sinek" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "Opportunities don't happen. You create them.", author: "Chris Grosser" },
  { text: "A new city is not a barrier; it is a fresh canvas for your ambitions.", author: "PG Finder Daily" },
  { text: "Stay patient and trust your journey. Every chapter builds your story.", author: "PG Finder Daily" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Work hard in silence, let your success make the noise.", author: "Frank Ocean" },
  { text: "Comfort fuels consistency; consistency fuels achievement.", author: "PG Finder Daily" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Focus on progress, not perfection.", author: "Bill Phillips" },
  { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "Make each day your masterpiece.", author: "John Wooden" },
  { text: "Little by little, one travels far.", author: "J.R.R. Tolkien" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
];

export function getOfflineDailyQuote(): { quote_date: string; text: string; author: string; timezone: string } {
  const now = new Date();
  // Format YYYY-MM-DD in Asia/Kolkata
  const istString = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const dayOrdinal = Math.floor(
    Date.UTC(
      Number(istString.slice(0, 4)),
      Number(istString.slice(5, 7)) - 1,
      Number(istString.slice(8, 10))
    ) / 86400000
  );
  const item = BUILTIN_QUOTES[Math.abs(dayOrdinal) % BUILTIN_QUOTES.length];
  return {
    quote_date: istString,
    text: item.text,
    author: item.author,
    timezone: "Asia/Kolkata",
  };
}
