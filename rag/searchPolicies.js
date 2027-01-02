import { createEmbeddings } from "./createEmbeddings.js";
import { retrieveBM25 } from "./retrieveBM25.js";
import { retrieveChunks } from "./retrieveChunks.js";
import { rrf } from "./rrf.js";
import { FINAL_CONTEXT_CHUNK_COUNT } from "./config.js";

// Retrieval half of the pipeline, shared by query.js and the agents' policyTool.
export async function searchPolicies(query) {
  // Parallel
  const [bm25Chunks, vectorChunks] = await Promise.all([
    retrieveBM25(query),
    createEmbeddings([query], { isQuery: true }).then(([embedding]) => retrieveChunks(embedding)),
  ]);

  // Reciprocal Rank Fusion (RRF)
  return rrf([vectorChunks, bm25Chunks], FINAL_CONTEXT_CHUNK_COUNT);
}
