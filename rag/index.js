import { readFile } from "node:fs/promises";
import {
  COLLECTION_NAME,
  createEmbeddings,
  DIMENSIONS,
  qdrant,
} from "./store.js";

const files = [
  { id: 1, name: "delivery.md" },
  { id: 2, name: "payments.md" },
  { id: 3, name: "timings.md" },
];
const data = [];
for (const file of files) {
  const text = await readFile(`knowledge-base/${file.name}`, "utf-8");
  data.push(text.trim());
}

// Create a collection if it does not exists
const { exists } = await qdrant.collectionExists(COLLECTION_NAME);

if (!exists) {
  await qdrant.createCollection(COLLECTION_NAME, {
    vectors: {
      size: DIMENSIONS,
      distance: "Cosine",
    },
  });
}

// Upset points to Vector DB
const vectors = await createEmbeddings(data);

const points = files.map((file, i) => ({
  id: file.id,
  vector: vectors[i],
  payload: {
    id: `${file.id} - ${file.name}`,
    text: data[i],
  },
}));

await qdrant.upsert(COLLECTION_NAME, {
  points,
  wait: true,
});

console.log("All the points have been pushed to DB = ", points.length);
