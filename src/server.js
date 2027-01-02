import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { basename } from "node:path";

// Serves the JSON files in public/ to the menu, stock and info tools.
const PORT = 3000;
const PUBLIC_DIR = new URL("../public/", import.meta.url);

const server = createServer(async (req, res) => {
  // basename keeps requests inside the public folder
  const fileName = basename(req.url.split("?")[0]);
  try {
    const data = await readFile(new URL(fileName, PUBLIC_DIR));
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(data);
  } catch {
    res.writeHead(404).end("Not found");
  }
});

server.on("error", (error) => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(`Port ${PORT} is already in use. Is the menu server already running?`);
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Menu server running at http://127.0.0.1:${PORT} (Ctrl+C to stop)`);
});
