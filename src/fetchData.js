// Fetch from the local menu server, with a clear message when it is not running.
export async function fetchData(path) {
  try {
    return await fetch(`http://127.0.0.1:3000/${path}`);
  } catch (error) {
    throw new Error(
      "Menu server is not running on port 3000. Start it with: npm run serve",
      { cause: error },
    );
  }
}
