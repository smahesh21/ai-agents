import { QdrantClient } from "@qdrant/js-client-rest";
import "dotenv/config";
import { createHash } from "node:crypto";
import { COLLECTION_NAME, VECTOR_DIMENSION } from "./config.js";

const qdrant = new QdrantClient({
  url: process.env.QDRANT_HOST,
  apiKey: process.env.QDRANT_API_KEY,
});
const { exists } = await qdrant.collectionExists(COLLECTION_NAME);
if (!exists) {
  await qdrant.createCollection(COLLECTION_NAME, {
    vectors: { size: VECTOR_DIMENSION, distance: "Cosine" },
  });
  // Qdrant Cloud only allows deleting by filePath when the field is indexed.
  await qdrant.createPayloadIndex(COLLECTION_NAME, {
    field_name: "filePath",
    field_schema: "keyword",
    wait: true,
  });
}

const collection = await qdrant.getCollection(COLLECTION_NAME);
if (collection.config.params.vectors.size !== VECTOR_DIMENSION) {
  throw new Error(
    `Qdrant collection '${COLLECTION_NAME}' uses ${collection.config.params.vectors.size} dimensions; expected ${VECTOR_DIMENSION}.`,
  );
}

export async function storeEmbeddings(filePath, chunks, embeddings) {
  if (chunks.length !== embeddings.length) {
    throw new Error(`Received ${embeddings.length} embeddings for ${chunks.length} chunks.`);
  }

  const points = chunks.map((chunk, index) => ({
    // Stable IDs let a repeat ingestion replace the same source chunks.
    id: stableChunkId(filePath, index),
    vector: embeddings[index],
    payload: { text: chunk, filePath, paragraphIndex: index + 1, chunkIndex: index },
  }));

  // Remove previous points first, including older random-ID points from earlier versions.
  await qdrant.delete(COLLECTION_NAME, {
    wait: true,
    filter: { must: [{ key: "filePath", match: { value: filePath } }] },
  });
  if (points.length > 0) {
    await qdrant.upsert(COLLECTION_NAME, { points, wait: true });
  }
}

// Qdrant accepts UUID point IDs; hashing the source key makes upserts repeatable.
function stableChunkId(filePath, index) {
  const bytes = createHash("sha256").update(`${filePath}#${index}`).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
