import { CHUNK_MAX_CHARACTERS, CHUNK_OVERLAP_CHARACTERS } from "./config.js";

/**
 * Split on paragraph boundaries first, then pack paragraphs into bounded chunks.
 * Oversized paragraphs are split with overlap so useful context survives boundaries.
 */
export function chunkDocument(text) {
  const paragraphs = text
    .split(/\r?\n\s*\r?\n|\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const chunks = [];
  let current = "";

  for (const paragraph of paragraphs) {
    if (paragraph.length > CHUNK_MAX_CHARACTERS) {
      if (current) chunks.push(current);
      current = "";
      let start = 0;
      while (start < paragraph.length) {
        const end = Math.min(start + CHUNK_MAX_CHARACTERS, paragraph.length);
        chunks.push(paragraph.slice(start, end).trim());
        if (end === paragraph.length) break;
        start = end - CHUNK_OVERLAP_CHARACTERS;
      }
      continue;
    }

    const combined = current ? `${current}\n\n${paragraph}` : paragraph;
    if (combined.length > CHUNK_MAX_CHARACTERS) {
      chunks.push(current);
      current = paragraph;
    } else {
      current = combined;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}
