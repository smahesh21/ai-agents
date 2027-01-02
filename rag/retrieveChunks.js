import { QdrantClient } from "@qdrant/js-client-rest";
import "dotenv/config";
import { COLLECTION_NAME, RETRIEVAL_CANDIDATE_COUNT } from "./config.js";

const qdrant = new QdrantClient({
  url: process.env.QDRANT_HOST,
  apiKey: process.env.QDRANT_API_KEY,
});
export async function retrieveChunks(embedding, limit = RETRIEVAL_CANDIDATE_COUNT) {
  const result = await qdrant.query(COLLECTION_NAME, {
    query: embedding,
    with_payload: true,
    limit,
    // Tune this for the corpus; cosine score calibration varies by embedding model.
    score_threshold: Number(process.env.VECTOR_SCORE_THRESHOLD ?? 0.35),
  });
  return result.points.filter((point) => point.payload?.text && point.payload?.filePath);
}
