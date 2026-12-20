import { tool } from "langchain";
import { getMenu } from "../src/menu.js";
import { getStock } from "../src/stock.js";
import * as z from "zod";
import { getInfo } from "../src/info.js";

export const menuTool = tool(() => getMenu(), {
  name: "menuTool",
  description:
    "This is a tool to get the information about the full menu of Namaste Eats Restaurant.",
  schema: z.object({}),
});

export const stockTool = tool(({ itemId }) => getStock(itemId), {
  name: "stockTool",
  description:
    "This is a tool to fetch the stock availability of the item with itemId.",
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
