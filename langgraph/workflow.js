import { pathToFileURL } from "node:url";
import { validate, delivery, lookup, subtotal } from "./steps.js";

export async function checkout({ itemId, quantity }) {
  const check = validate({ itemId, quantity });
  if (check?.reason) return check;
  const dishInfo = await lookup({ itemId, quantity });
  if (dishInfo?.reason) return dishInfo;
  const { unitPrice, available } = dishInfo;
  const { subtotalPaise } = subtotal({ unitPrice, quantity });

  const finalBill = delivery({ subtotalPaise });

  return {
    ...finalBill,
    subtotalPaise,
    unitPrice,
    available,
    ...dishInfo,
    ...check,
  };
}

// Run the demo only when this file is executed directly, not when imported
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const result = await checkout({ itemId: "P01", quantity: 2 });

  console.log("Response: ", result);
}
