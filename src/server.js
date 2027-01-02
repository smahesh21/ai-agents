import { createServer } from "node:http";
import { client, db } from "./db.js";

// Small API between the menu, stock and info tools and MongoDB.
const PORT = 3000;

async function getData(path) {
  if (path === "/menu") {
    const items = await db.collection("menu").find().toArray();
    return items.map(({ _id, ...item }) => ({ id: _id, ...item }));
  }
  if (path === "/info") {
    return db.collection("info").findOne({ _id: "restaurant" }, { projection: { _id: 0 } });
  }
  if (path.startsWith("/stock/")) {
    const itemId = decodeURIComponent(path.slice("/stock/".length));
    const stock = await db.collection("stock").findOne({ _id: itemId });
    return stock && { itemId, quantity: stock.quantity };
  }
  return null;
}

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  try {
    const data = await getData(req.url.split("?")[0]);
    if (data) sendJson(res, 200, data);
    else sendJson(res, 404, { error: "Not found" });
  } catch (error) {
    console.error("Request failed:", error.message);
    sendJson(res, 500, { error: "Could not read from the database" });
  }
});

server.on("error", (error) => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(`Port ${PORT} is already in use. Is the menu server already running?`);
  process.exit(1);
});

try {
  await client.connect();
} catch (error) {
  console.error("Could not connect to MongoDB:", error.message);
  process.exit(1);
}

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Menu server running at http://127.0.0.1:${PORT} (Ctrl+C to stop)`);
});
