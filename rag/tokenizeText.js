const STOPWORDS = new Set([
  "i",
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "if",
  "in",
  "into",
  "is",
  "it",
  "no",
  "not",
  "of",
  "on",
  "or",
  "such",
  "that",
  "the",
  "their",
  "then",
  "there",
  "these",
  "they",
  "this",
  "to",
  "was",
  "will",
  "with",
  "he",
  "his",
  "who",
]);

// Reusable segmenter instance (significantly faster than recreating per call)
const segmenter = new Intl.Segmenter("en", { granularity: "word" });

export function tokenizeForBM25(text, { removeStopwords = true } = {}) {
  if (!text) return [];

  // 1. Lowercase and strip accents/diacritics (e.g., "Café" -> "cafe")
  const normalized = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

  const tokens = [];

  // 2. Segment into words while automatically ignoring whitespace & punctuation
  for (const { segment, isWordLike } of segmenter.segment(normalized)) {
    if (!isWordLike) continue;
    if (removeStopwords && STOPWORDS.has(segment)) continue;

    tokens.push(segment);
  }

  return tokens;
}

// Example usage:
const doc = "Café owners are running 24/7 to serve the best espresso!";
// console.log(tokenizeForBM25(doc));
// Output: [ 'cafe', 'owners', 'running', '24', '7', 'serve', 'best', 'espresso' ]
