import { ChatOpenAI } from "@langchain/openai";
import dotenv from "dotenv";
import { menuTool, stockTool } from "../tools.js";

dotenv.config();

export const model = new ChatOpenAI({
  model: "gpt-4.1-mini",
  temperature: 0,
});

export const modelWithTools = model.bindTools([menuTool, stockTool]);
