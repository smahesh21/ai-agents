import { chunkDocument } from "./chunkDocument.js";
import { DOCUMENTS_PATHS } from "./config.js";
import { loadDocument } from "./loadDocument.js";
import { tokenizeForBM25 } from "./tokenizeText.js";
import { RETRIEVAL_CANDIDATE_COUNT } from "./config.js";

// Cache tokenized chunks between queries; restart the process after source edits.
let indexedChunksPromise;

async function getIndexedChunks() {
  if (!indexedChunksPromise) {
    indexedChunksPromise = (async () => {
      const chunks = [];
      for (const filePath of DOCUMENTS_PATHS) {
        const paragraphs = chunkDocument(await loadDocument(filePath));
        for (const [index, text] of paragraphs.entries()) {
          chunks.push({
            payload: { text, filePath, paragraphIndex: index + 1, chunkIndex: index },
            tokens: tokenizeForBM25(text),
          });
        }
      }
      return chunks;
    })();
  }
  return indexedChunksPromise;
}

export async function retrieveBM25(query) {
  const chunks = await getIndexedChunks();
  if (chunks.length === 0) return [];

  // For each query term -- Query = 'Refund recorded courses'
  const queryTerms = [...new Set(tokenizeForBM25(query))];

  // Inverse Documents Frequency (IDF)
  const N = chunks.length;
  const termWeights = queryTerms.map((term) => {
    const df = chunks.reduce((count, { tokens }) => count + Number(tokens.includes(term)), 0);
    const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
    return { term, idf };
  });

  // For each chunk - Length normalization + BM25 score
  const k1 = 1.2;
  const b = 0.75;

  const totalChunks = chunks.reduce(
    (sum, chunk) => chunk.tokens.length + sum,
    0,
  );
  const avgdl = totalChunks / chunks.length;

  const scoredChunk = chunks.map(({ payload, tokens }) => {
    let score = 0;
    for (const { term, idf } of termWeights) {
      const tf = tokens.reduce((count, token) => count + Number(token === term), 0);
      const d = tokens.length;

      const lengthNorm = 1 - b + b * (d / avgdl);
      score += (idf * (tf * (k1 + 1))) / (tf + k1 * lengthNorm);
    }
    return { payload, score };
  });

  return scoredChunk
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, RETRIEVAL_CANDIDATE_COUNT);
}
