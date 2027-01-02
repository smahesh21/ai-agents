import { readFile } from "node:fs/promises";
import { client, db } from "./db.js";

// Loads data/*.json into MongoDB. Running it again resets menu, stock and info.
async function readData(fileName) {
  return JSON.parse(await readFile(new URL(`../data/${fileName}`, import.meta.url), "utf8"));
}

async function replaceAll(collectionName, documents) {
  const collection = db.collection(collectionName);
  await collection.deleteMany({});
  await collection.insertMany(documents);
  console.log(`Seeded ${collectionName}: ${documents.length}`);
}

try {
  const menu = await readData("menu.json");
  const stock = await readData("stock.json");
  const info = await readData("info.json");

  // The item ID is used as _id, so MongoDB keeps it unique and indexed.
  await replaceAll("menu", menu.map(({ id, ...item }) => ({ _id: id, ...item })));
  await replaceAll(
    "stock",
    Object.entries(stock).map(([itemId, quantity]) => ({ _id: itemId, quantity })),
  );
  await replaceAll("info", [{ _id: "restaurant", ...info }]);
} finally {
  await client.close();
}
