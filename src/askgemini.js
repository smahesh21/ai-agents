import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { getMenu } from "./menu.js";
dotenv.config();

const question =
  process.argv[2] ?? "What is the cost of Paneer Roll at Namaste Eats?";

// Gemini LLM Call
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const config = {
  model: "gemini-3.5-flash-lite",
  config: {
    systemInstruction:
      "You are a helpful assistant that helps answer questions about Namaste Eats Restaurant",
  },
};

const menuTool = {
  name: "getMenu",
  description: "Get the current menu items for Namaste Eats Restaurant.",
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

const contents = [{ role: "user", parts: [{ text: question }] }];

const first = await ai.models.generateContent({
  model: config.model,
  contents,
  config: {
    ...config.config,
    tools: [{ functionDeclarations: [menuTool] }, { googleSearch: {} }],
  },
});

console.log("First LLM Call successful...");

const call = first.functionCalls?.[0];

if (!call) {
  console.log("No tool call required...");
  console.log(first.text);
} else {
  const menu = await getMenu();

  // Push what Gemini returned (the function call)
  contents.push(first.candidates[0].content);

  // Push your tool's output back as a functionResponse
  contents.push({
    role: "user",
    parts: [
      {
        functionResponse: {
          name: call.name,
          response: { result: menu },
        },
      },
    ],
  });

  console.log("Second LLM call with tool output...");
  const final = await ai.models.generateContent({
    model: config.model,
    contents,
    config: config.config,
  });

  console.log("Final Response: ", final.text);
}
