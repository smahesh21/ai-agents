import { ollamaModelWithTools } from "./ollamaModel.js";
import { runTool } from "../runTool.js";

const question = process.argv[2] ?? "What is the price of Paneer Roll?";

const message = [
  {
    role: "system",
    content: `You are the Namaste Eats restaurant assistant.
For greetings and unrelated questions, respond without tools.
For menu items, prices or descriptions, call getMenu if you do not have the menu yet.
For availability questions, call getMenu first to find the exact item ID, then call getStock with that ID.
Reuse the menu already returned in this conversation. Never guess item IDs, prices or stock.
Only report stock after getStock returns it. If an item is missing, say you cannot confirm it.
Be concise and friendly.`,
  },
  { role: "user", content: question },
];

const response = await ollamaModelWithTools.invoke(message);

console.log("\nLLM Response: ", response);

const calls = response.tool_calls;

if (calls.length === 0) {
  console.log("No Tools Call Required...");
  console.log("\n\nLLM Response: ", response.content);
} else {
  console.log("\nTools Required: ", calls);
  const toolResult = await runTool(calls[0]);
  console.log("Tool Result = ", toolResult);
  const finalResponse = await ollamaModelWithTools.invoke([
    ...message,
    response,
    toolResult,
  ]);
  console.log("\nFinal LLM Response: ", finalResponse.content);
}
