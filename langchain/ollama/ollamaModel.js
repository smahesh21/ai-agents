import dotenv from "dotenv";
import { menuTool, stockTool } from "../tools.js";
import { ChatOllama } from "@langchain/ollama";

dotenv.config();

export const model = new ChatOllama({
  model: "qwen3:1.7b",
  temperature: 0,
  maxRetries: 2,
});

export const ollamaModelWithTools = model.bindTools([menuTool, stockTool]);
