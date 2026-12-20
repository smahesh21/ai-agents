import OpenAI from "openai";
import dotenv from "dotenv";
import { getMenu } from "./menu.js";
import { getStock } from "./stock.js";
import { getInfo } from "./info.js";
dotenv.config();

const question =
  process.argv[2] ?? "What is the cost of Paneer Roll at Namaste Eats?";

// Point OpenAI SDK at local Ollama
const client = new OpenAI({
  baseURL: "http://localhost:11434/v1",
  apiKey: "ollama", // required by SDK, ignored by local Ollama
});

const config = {
  model: "qwen3:1.7b",
  instructions: `You are the Namaste Eats restaurant assistant.
For greetings and unrelated questions, respond without tools.
For menu items, prices or descriptions, call getMenu if you do not have the menu yet.
For availability questions, call getMenu first to find the exact item ID, then call getStock with that ID.
Reuse the menu already returned in this conversation. Never guess item IDs, prices or stock.
Only report stock after getStock returns it. If an item is missing, say you cannot confirm it.
Be concise and friendly.`,
};

const menuTool = {
  type: "function",
  name: "getMenu",
  description:
    "Get menu item names, prices and IDs. Call this first for stock questions to find the correct item ID.",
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
    "Get current stock using an exact item ID from getMenu. Call getMenu first if you have not retrieved it.",
  parameters: {
    type: "object",
    properties: {
      itemId: {
        type: "string",
        description:
          "The unique identifier of the menu item to check the stock",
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
  console.log("\nCall: ", call);
  if (call.name === "getMenu") {
    cachedMenu ??= await getMenu();
    return cachedMenu;
  } else if (call.name === "getStock") {
    // Supply the prerequisite menu if the model skipped getMenu.
    if (!cachedMenu) {
      cachedMenu = await getMenu();
      return {
        message:
          "Use this menu to select the exact item ID, then call getStock again.",
        menu: cachedMenu,
      };
    }
    const { itemId } = JSON.parse(call.arguments);
    if (
      !Array.isArray(cachedMenu) ||
      !cachedMenu.some((item) => item.id === itemId)
    ) {
      return {
        message: "Unknown item ID. Choose an ID from the menu.",
        menu: cachedMenu,
      };
    }
    console.log("\nStock itemId: ", itemId);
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
  cachedMenu = undefined;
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
    console.log("\nToolOutput: ", JSON.stringify(toolOutput));
    input.push(...response.output);
    console.log("------------------", {
      type: "function_call_output",
      call_id: call.call_id,
      output: JSON.stringify(toolOutput),
    });
    input.push({
      type: "function_call_output",
      call_id: call.call_id,
      output: JSON.stringify(toolOutput),
    });
  }
}

const result = await runAgent();
console.log("\nFinal Response: ", result);
