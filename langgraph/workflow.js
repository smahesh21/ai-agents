import { validate, delivery, lookup, subtotal } from "./steps.js";

export async function checkout({ itemId, quantity }) {
  const check = validate({ itemId, quantity });
  if (check?.reason) return check.reason;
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

const result = await checkout({ itemId: "P01", quantity: "2" });

console.log("Response: ", result);
