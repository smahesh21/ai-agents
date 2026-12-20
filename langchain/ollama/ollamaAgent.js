import { createAgent } from "langchain";
import { ChatOllama } from "@langchain/ollama";
import { infoTool, menuTool, stockTool } from "../tools.js";
import dotenv from "dotenv";
dotenv.config();

const agent = createAgent({
  model: new ChatOllama({ model: "qwen3:1.7b", temperature: 0 }),
  tools: [menuTool, stockTool, infoTool],
  systemPrompt: `You are the Namaste Eats restaurant assistant.
For greetings and unrelated questions, respond without tools.
For menu items, prices or descriptions, call getMenu if you do not have the menu yet.
For availability questions, call getMenu first to find the exact item ID, then call getStock with that ID.
Reuse the menu already returned in this conversation. Never guess item IDs, prices or stock.
Only report stock after getStock returns it. If an item is missing, say you cannot confirm it.
Be concise and friendly.`,
});

const question =
  process.argv[2] ?? "Give me the details about the Namaste Eats Restaurant?";

const result = await agent.invoke(
  {
    messages: [{ role: "user", content: question }],
  },
  { recursionLimit: 20 },
);

// console.log("\nAgent Result: ", result);
for (const message of result.messages) {
  const type = message.type;
  console.log("\n");
  if (message.tool_calls?.length) {
    for (const call of message.tool_calls) {
      console.log("\n");
      console.log(call);
    }
  } else if (type === "tool") {
    console.log("\n");
    console.log(type, message.name, message.content);
  } else {
    console.log("\n");
    console.log(type, message.content);
  }
}
