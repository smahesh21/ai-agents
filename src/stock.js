export async function getStock(itemId) {
  console.log("Fetching stock for item: ", itemId);

  const res = await fetch("http://127.0.0.1:3000/stock.json");
  if (!res.ok) {
    throw new Error(`Could not fetch stock: ${res.status}`);
  }
  const stock = await res.json();
  console.log(stock);
  console.log(`Stock -- ${itemId}`, stock[itemId]);
  return stock[itemId] ?? { message: `Stock is unknown for ${itemId}` };
}
