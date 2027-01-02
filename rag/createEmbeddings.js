// import OpenAI from "openai";
// import "dotenv/config";

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// export async function createEmbeddings(chunks) {
//   const embeddings = await openai.embeddings.create({
//     model: "text-embedding-3-small",
//     input: chunks,
//     dimensions: 1536,
//     encoding_format: "float",
//   });
//   return embeddings;
// }

import ollama from "ollama";
import { EMBEDDING_MODEL_NAME } from "./config.js";

// Nomic distinguishes document text from query text using task prefixes.
export async function createEmbeddings(chunks, { isQuery = false } = {}) {
  const response = await ollama.embed({
    model: EMBEDDING_MODEL_NAME,
    input: chunks.map((chunk) => `${isQuery ? "search_query" : "search_document"}: ${chunk}`),
  });

  return response.embeddings;
}
