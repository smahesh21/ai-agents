import { StateGraph, StateSchema, START, END } from "@langchain/langgraph";
import { z } from "zod";
import { delivery, lookup, subtotal, validate } from "./steps.js";
const cartState = new StateSchema({
  itemId: z.string(),
  quantity: z.number(),
  unitPrice: z.number().optional(),
  available: z.number().optional(),
  subtotalPaise: z.number().optional(),
  deliveryCharges: z.number().optional(),
  totalAmount: z.number().optional(),
  orderId: z.string().optional(),
  reason: z.string().optional(),
});

export const checkoutGraph = new StateGraph(cartState)
  .addNode("validate", validate)
  .addNode("lookup", lookup)
  .addNode("subtotal", subtotal)
  .addNode("delivery", delivery)
  .addEdge(START, "validate")
  .addConditionalEdges("validate", (state) => (state.reason ? END : "lookup"))
  .addConditionalEdges("lookup", (state) => (state.reason ? END : "subtotal"))
  .addEdge("subtotal", "delivery")
  .addEdge("delivery", END)
  .compile();
