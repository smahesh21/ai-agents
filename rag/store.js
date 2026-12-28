import { Ollama } from "@langchain/ollama";
import { QdrantClient } from "@qdrant/js-client-rest";
import dotenv from "dotenv";
import ollama from "ollama";
dotenv.config();
export const COLLECTION_NAME = "namaste-eats";
export const DIMENSIONS = 768;
export const EMBEDDING_MODEL_NAME = "nomic-embed-text";
export const qdrant = new QdrantClient({
  url: process.env.QDRANT_HOST,
  apiKey: process.env.QDRANT_API_KEY,
});

export async function createEmbeddings(chunks, { isQuery = false } = {}) {
  const response = await ollama.embed({
    model: EMBEDDING_MODEL_NAME,
    input: chunks.map(
      (chunk) => `${isQuery ? "search_query" : "search_document"}: ${chunk}`,
    ),
  });

  return response.embeddings;
}
