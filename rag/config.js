// Keep this aligned with the selected Ollama embedding model and Qdrant collection.
export const VECTOR_DIMENSION = 768;
export const EMBEDDING_MODEL_NAME = "nomic-embed-text";
export const DEFAULT_LLM_MODEL = "gemini-3.5-flash-lite";
export const COLLECTION_NAME = "namaste-eats-knowledge";
export const RETRIEVAL_CANDIDATE_COUNT = 10;
export const FINAL_CONTEXT_CHUNK_COUNT = 5;
export const CHUNK_MAX_CHARACTERS = 900;
export const CHUNK_OVERLAP_CHARACTERS = 120;

// Keep source identifiers relative so existing Qdrant payloads remain addressable.
export const DOCUMENTS_PATHS = [
  "./knowledge-base/about.md",
  "./knowledge-base/allergens.md",
  "./knowledge-base/catering.md",
  "./knowledge-base/delivery.md",
  "./knowledge-base/faq.md",
  "./knowledge-base/feedback.md",
  "./knowledge-base/offers.md",
  "./knowledge-base/orders.md",
  "./knowledge-base/payments.md",
  "./knowledge-base/refunds.md",
  "./knowledge-base/reservations.md",
  "./knowledge-base/timings.md",
];
