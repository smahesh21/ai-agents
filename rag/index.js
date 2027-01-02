import { chunkDocument } from "./chunkDocument.js";
import { DOCUMENTS_PATHS } from "./config.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { loadDocument } from "./loadDocument.js";
import { storeEmbeddings } from "./storeEmbeddings.js";

for (const filePath of DOCUMENTS_PATHS) {
  await indexDocuments(filePath);
  console.log(`Indexed ${filePath}`);
}

async function indexDocuments(filePath) {
  // Knowledge base
  const data = await loadDocument(filePath);

  // Chunking phase
  const chunks = chunkDocument(data);
  if (chunks.length === 0) {
    await storeEmbeddings(filePath, [], []);
    console.log(`No text found in ${filePath}; removed any previous vectors.`);
    return;
  }

  // Embedding phase
  const embeddings = await createEmbeddings(chunks);

  await storeEmbeddings(filePath, chunks, embeddings);
}
