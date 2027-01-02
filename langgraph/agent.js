import {
  MessagesValue,
  StateSchema,
  START,
  END,
  StateGraph,
} from "@langchain/langgraph";
import { menuTool, stockTool } from "../langchain/tools.js";
import { policyTool } from "../langchain/policyTool.js";
import { checkoutTool } from "./checkoutTool.js";
import { model } from "../langchain/ollama/ollamaModel.js";
import { ToolNode } from "@langchain/langgraph/prebuilt";

const State = new StateSchema({ messages: MessagesValue });
const tools = [menuTool, stockTool, policyTool, checkoutTool];

const modelWithTools = model.bindTools(tools, { parallel_tool_calls: false });
const systemInstruction = `You are a helpful, friendly assistant for Namaste Eats Restaurant. Give concise and accurate answers using the tools as the source of truth. Never guess menu items, item IDs, prices, stock, policies, or delivery charges.

Tool instructions
- menuTool returns the menu and exact item IDs. Call it before stockTool or checkoutTool whenever you do not already have the menu in this conversation.
- stockTool checks current stock for one item. Call menuTool first, then call stockTool with the exact item ID returned by menuTool. Use stockTool for availability questions that do not ask for a delivery quote or total.
- checkoutTool checks the requested quantity against current stock and calculates the item subtotal, delivery fee, and total. Call it when the customer asks whether a quantity can be delivered, asks for a delivery quote or order total, or asks to proceed with checkout. First call menuTool if needed, then call checkoutTool with the exact item ID and requested quantity. Do not call checkoutTool for general menu or policy questions.
- policyTool searches the restaurant knowledge base: payment methods, operating hours, general delivery rules, orders, cancellations and refunds, reservations, allergens, offers, catering, feedback, and general restaurant information. Call it before answering those questions. For a specific item delivery quote, use checkoutTool's returned delivery fee and total.
- If the user requests a partial quantity when the requested quantity is unavailable, check stock with stockTool. If they accept the available quantity, call checkoutTool for that quantity. Do not claim the order is placed or payment is complete. checkoutTool only checks availability and calculates a quote.
- If the item, quantity, or other required information is missing, ask the customer. If a tool cannot confirm the requested information, say so clearly.
- Reuse menu data already returned during this conversation and avoid unnecessary tool calls.`;

// LLM Node
export async function callModelWithTools({ messages }) {
  const reply = await modelWithTools.invoke([
    { role: "system", content: systemInstruction },
    ...messages,
  ]);
  return { messages: [reply] };
}

// Tool Node
const toolNode = new ToolNode(tools);

export const agentGraph = new StateGraph(State)
  .addNode("llm", callModelWithTools)
  .addNode("tools", toolNode)
  .addEdge(START, "llm")
  .addConditionalEdges("llm", ({ messages }) => {
    const lastMes = messages.at(-1);
    return lastMes.tool_calls.length ? "tools" : END;
  })
  .addEdge("tools", "llm")
  .compile();
