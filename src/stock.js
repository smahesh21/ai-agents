import { fetchData } from "./fetchData.js";

export async function getStock(itemId) {
  console.log("Fetching stock for item: ", itemId);

  const res = await fetchData(`stock/${encodeURIComponent(itemId)}`);
  if (res.status === 404) {
    return { message: `Stock is unknown for ${itemId}` };
  }
  if (!res.ok) {
    throw new Error(`Could not fetch stock: ${res.status}`);
  }
  const { quantity } = await res.json();
  console.log(`Stock -- ${itemId}`, quantity);
  return quantity;
}
