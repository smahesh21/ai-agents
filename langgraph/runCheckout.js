import { checkoutGraph } from "./checkoutGraph.js";

const result = await checkoutGraph.invoke({ itemId: "V02", quantity: 5 });

console.log(result);
