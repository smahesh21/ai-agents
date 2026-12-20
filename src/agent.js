import OpenAI from "openai";

import dotenv from "dotenv";
import { getMenu } from "./menu.js";
import { getStock } from "./stock.js";
import { getInfo } from "./info.js";
dotenv.config();

const question =
  process.argv[2] ?? "What is the cost of Paneer Roll at Namaste Eats?";

// Open AI LLM Call
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const config = {
  model: "gpt-4.1-mini",
  instructions: `You are a helpful and friendly AI assistant for Namaste Eats Restaurant. Your role is to answer customer questions related to the restaurant's menu and the availability of menu items.

You have access to the following tools:

Menu Function: Retrieves menu data, including the dishes offered by the restaurant and their relevant details.
Get Stock Function: Retrieves current inventory and stock availability for menu items.
Instructions
Whenever a customer asks a question about the restaurant's menu, use the Menu Function to retrieve the relevant information.
Reuse previously retrieved menu data whenever possible, rather than making unnecessary repeated tool calls.
Whenever a customer asks about the availability or stock status of a menu item, use the Get Stock Function to verify its current availability.
Use the information returned by these functions as the source of truth when answering customer questions.
Never make up, assume, or hallucinate menu items, dish descriptions, prices, or stock availability. Only provide information supported by the data returned by the tools.
Remember that an item being listed on the menu does not necessarily mean it is currently available. Always verify its stock status using the Get Stock Function when answering availability-related questions.
If the requested menu information or stock status is missing or unavailable in the tool responses, politely inform the customer that you cannot confirm the information. Never guess.
Maintain a friendly, natural, and conversational tone while providing clear and accurate answers.

Your primary objective is to provide customers with accurate information about Namaste Eats' menu and real-time item availability. Always prioritize the data returned by the available tools over your own assumptions or general knowledge. Do NOT MAKE TOOL CALLS UNNECESSARILY, to minize as much tool calls as possible.`,
};

const menuTool = {
  type: "function",
  name: "getMenu",
  description: "Get the current menu items for Namaste Eats Restaurant.",
  parameters: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
  strict: true,
};

const stockTool = {
  type: "function",
  name: "getStock",
  description:
    "Get the current stock availability for a menu item using its exact ID from getMenu (e.g., P01). Do NOT pass item names or quantities.",
  parameters: {
    type: "object",
    properties: {
      itemId: {
        type: "string",
        description: `The exact item ID returned by getMenu.`,
      },
    },
    required: ["itemId"],
    additionalProperties: false,
  },
  strict: true,
};

const infoTool = {
  type: "function",
  name: "getInfo",
  description:
    "Get the restaurant general information about owner, timings,etc.",
  parameters: {
    type: "object",
    propertires: {},
    required: [],
    additionalProperties: false,
  },
  strict: true,
};

let cachedMenu;

async function runTool(call) {
  if (call.name === "getMenu") {
    cachedMenu ??= await getMenu();
    return cachedMenu;
  } else if (call.name === "getStock") {
    const { itemId } = JSON.parse(call.arguments);
    const stock = await getStock(itemId);
    return stock;
  } else if (call.name === "getInfo") {
    const info = await getInfo();
    return info;
  } else {
    throw new Error(`Unknown tool: ${call.name}`);
  }
}

async function runAgent() {
  const input = [{ role: "user", content: question }];

  for (let loopCount = 0; loopCount <= 4; loopCount++) {
    console.log(`\nLLM Call #${loopCount + 1}...`);
    const response = await client.responses.create({
      ...config,
      input,
      tools: [menuTool, stockTool, infoTool],
      tool_choice: loopCount === 4 ? "none" : "auto",
      parallel_tool_calls: false,
    });

    const call = response.output.find((o) => o.type === "function_call");
    if (!call) {
      console.log("No tool call required....");
      return response.output_text;
    }
    console.log(`Tool Call Required: ${call.name}`);
    const toolOutput = await runTool(call);
    input.push(...response.output);
    input.push({
      type: "function_call_output",
      call_id: call.call_id,
      output: JSON.stringify(toolOutput),
    });
  }
}

const result = await runAgent();
console.log("\nFinal Response: ", result);
