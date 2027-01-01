import { getMenu } from "../src/menu.js";
import { getStock } from "../src/stock.js";

export function validate({ itemId, quantity }) {
  if (!itemId) return { reason: "Choose the item" };
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { reason: "The quantity should be a positive whole number" };
  }
  return {};
}

export async function lookup({ itemId, quantity }) {
  const menu = await getMenu();
  const item = menu.find((dish) => dish.id === itemId);
  if (!item) {
    return { reason: `There is no item available with Itemid -- ${itemId}` };
  }
  const unitPrice = item.pricePaise;
  if (!Number.isInteger(unitPrice) || unitPrice < 100) {
    return { reason: "Price is unavailable" };
  }
  const available = await getStock(itemId);
  if (!Number.isInteger(available)) {
    return { reason: `Stock is unknown for ${itemId}` };
  }
  if (available <= 0) {
    return { reason: "Stock is empty" };
  }
  if (available < quantity) {
    return { reason: `Only ${available} left in the stock` };
  }

  return { unitPrice, available };
}

export function subtotal({ unitPrice, quantity }) {
  return {
    subtotalPaise: unitPrice * quantity,
  };
}

export function delivery({ subtotalPaise }) {
  let deliveryCharges = 0;
  if (subtotalPaise < 9900) {
    return { reason: "Minimum food subtotal should be Rs.99 for delivery" };
  } else if (subtotalPaise < 49900) {
    deliveryCharges = 4000;
  }
  return {
    deliveryCharges,
    totalAmount: subtotalPaise + deliveryCharges,
    orderId: crypto.randomUUID(),
  };
}
