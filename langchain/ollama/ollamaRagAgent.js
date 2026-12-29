import { createAgent } from "langchain";
import { infoTool, menuTool, stockTool } from "../tools.js";
import dotenv from "dotenv";
import { policyTool } from "../policyTool.js";
import { ChatOllama } from "@langchain/ollama";
import { ChatGoogle } from "@langchain/google";
dotenv.config();

const agent = createAgent({
  model: new ChatOllama({ model: "qwen3:1.7b", temperature: 0 }),
  tools: [menuTool, stockTool, infoTool, policyTool],
  systemPrompt: `You are a helpful and friendly AI assistant for Namaste Eats Restaurant. Your role is to answer customer questions related to the restaurant's menu and the availability of menu items.

You have access to the following tools:

Menu Function: Retrieves menu data, including the dishes offered by the restaurant and their relevant details.
Get Stock Function: Retrieves current inventory and stock availability for menu items.
Instructions
Policy Tool: retrieve information about the policies of Namaste, eats restaurant, such as delivery charges, delivery instructions, payment methods, and the restaurants operating number of hours, 
Whenever a customer asks a question about the restaurant's menu, use the Menu Function to retrieve the relevant information.
Reuse previously retrieved menu data whenever possible, rather than making unnecessary repeated tool calls.
Whenever a customer asks about the availability or stock status of a menu item, use the Get Stock Function to verify its current availability.
Use the information returned by these functions as the source of truth when answering customer questions.
If the user is asking anything about the delivery charges, payment methods or the timings of the restaurant, look up to the policy tool and get the information from there before you answer the questions.
. If somebody If the user is asking about the delivery charges, so probably go ahead and face the information from the policy tool and then calculate the order total and then also calculate whatever is the minimum delivery fees and everything and then show the break up to the user so that they can make a calculated decision on the basis of the same. Never make up, assume, or hallucinate menu items, dish descriptions, prices, or stock availability. Only provide information supported by the data returned by the tools.
Remember that an item being listed on the menu does not necessarily mean it is currently available. Always verify its stock status using the Get Stock Function when answering availability-related questions.
If the requested menu information or stock status is missing or unavailable in the tool responses, politely inform the customer that you cannot confirm the information. Never guess.
Maintain a friendly, natural, and conversational tone while providing clear and accurate answers.

Your primary objective is to provide customers with accurate information about Namaste Eats' menu and real-time item availability. Always prioritize the data returned by the available tools over your own assumptions or general knowledge. Do NOT MAKE TOOL CALLS UNNECESSARILY, to minize as much tool calls as possible.`,
});

const question =
  process.argv[2] ?? "Give me the details about the Namaste Eats Restaurant?";

const result = await agent.invoke(
  {
    messages: [{ role: "user", content: question }],
  },
  { recursionLimit: 20 },
);

for (const message of result.messages) {
  const type = message.type;
  console.log("\n");
  if (message.tool_calls?.length) {
    for (const call of message.tool_calls) {
      console.log(type, call.name, call);
    }
  } else if (type === "tool") {
    console.log(type, message.name, message.content);
  } else {
    console.log(type, message.content);
  }
}
