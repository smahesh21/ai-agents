import { tool } from "langchain";
import { getMenu } from "../src/menu.js";
import { getStock } from "../src/stock.js";
import * as z from "zod";
import { getInfo } from "../src/info.js";

export const menuTool = tool(() => getMenu(), {
  name: "menuTool",
  description:
    "Get the full Namaste Eats menu, including exact item IDs. Call this before stockTool when checking an item's availability.",
  schema: z.object({}),
});

export const stockTool = tool(({ itemId }) => getStock(itemId), {
  name: "stockTool",
  description:
    "Get current stock for a menu item. Use the exact itemId returned by menuTool. Call menuTool first if you have not retrieved the menu in this conversation.",
  schema: z.object({
    itemId: z.string(),
  }),
});

export const infoTool = tool(() => getInfo(), {
  name: "infoTool",
  description:
    "This is a tool to fetch the basic details about the Namaste Eats like owner details, timings, avilability etc.",
  schema: z.object({}),
});
