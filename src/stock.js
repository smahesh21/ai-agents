export async function getStock(itemId) {
  console.log("Fetching stock for item: ", itemId);

  const res = await fetch("http://127.0.0.1:3000/stock.json");
  const stock = await res.json();
  console.log(stock);
  console.log(`Stock -- ${itemId}`, stock[itemId]);
  return stock[itemId];
}
