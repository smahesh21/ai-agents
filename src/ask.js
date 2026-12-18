import OpenAI from "openai";

import dotenv from "dotenv";
import { getMenu } from "./menu.js";
dotenv.config();

const question =
  process.argv[2] ?? "What is the cost of Paneer Roll at Namaste Eats?";

// Open AI LLM Call
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const config = {
  model: "gpt-6.3-astra",
  instructions:
    "You are a helpful assistant that helps answer questions about Namaste Eats Restaurant",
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

const input = [{ role: "user", content: question }];

const first = await client.responses.create({
  ...config,
  input,
  tools: [menuTool],
  parallel_tool_calls: false,
});

console.log("First LLM Call successful...");

const call = first.output.find((o) => o.type === "function_call");

if (!call) {
  console.log("No tool call required...");
  console.log(first.output_text);
} else {
  const menu = await getMenu();
  input.push(...first.output);
  input.push({
    type: "function_call_output",
    call_id: call.call_id, // to identify the function call output
    output: JSON.stringify(menu), // menu data from tool call
  });
  console.log("Second LLM call with tool output...");
  const final = await client.responses.create({
    ...config,
    input,
  });

  console.log("Final Response: ", final.output_text);
}
