import { modelWithTools } from "./model.js";
import { runTool } from "../runTool.js";

const question =
  process.argv[2] ?? "Give me the details about the Namaste Eats Restaurant?";

const message = [
  {
    role: "system",
    content: `You are the Namaste Eats restaurant assistant.
For greetings and unrelated questions, respond without tools.
For menu items, prices or descriptions, call menuTool if you do not have the menu yet.
For availability questions, call menuTool first to find the exact item ID, then call stockTool with that ID.
Reuse the menu already returned in this conversation. Never guess item IDs, prices or stock.
Only report stock after stockTool returns it. If an item is missing, say you cannot confirm it.
Be concise and friendly.`,
  },
  { role: "user", content: question },
];

for (let round = 0; round < 5; round++) {
  const response = await modelWithTools.invoke(message);
  console.log("\nLLM Response: ", response);

  const calls = response.tool_calls ?? [];
  if (calls.length === 0) {
    console.log("\nFinal LLM Response: ", response.content);
    break;
  }

  message.push(response);
  for (const call of calls) {
    console.log("\nTool Required: ", call);
    const toolResult = await runTool(call);
    console.log("Tool Result = ", toolResult);
    message.push(toolResult);
  }

  if (round === 4) console.log("\nTool call limit reached.");
}
