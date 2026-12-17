import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";

import dotenv from "dotenv";
import { getMenu } from "./menu.js";
dotenv.config();
// const client = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY,
// });

// const config = {
//   model: "gpt-6.3-astra",
//   instructions:
//     "You are a helpful assistant that helps answer questions about Namaste Eats Restaurant",
// };

// const response = await client.responses.create({
//   ...config,
//   input: question,
// });

const client = new GoogleGenAI({});

const config = {
  model: process.env.GEMINI_MODEL,
  system_instruction:
    "You are a helpful assistant that helps answer questions about Namaste Eats Restaurant",
};

const question =
  process.argv[2] ?? "What is the cost of Paneer Roll at Namaste Eats?";
const menuItems = await getMenu();
const input = question + "\n\nMenu Items:\n" + JSON.stringify(menuItems);
const response = await client.interactions.create({
  ...config,
  input,
});

console.log(response.output_text);
