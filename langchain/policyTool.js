import { tool } from "langchain";
import { searchPolicies } from "../rag/query.js";
import { z } from "zod";

export const policyTool = tool(
  async ({ query }) => JSON.stringify(await searchPolicies(query)),
  {
    name: "policyTool",
    description:
      "Search Namaste Eats Cafe rules for delivery charges, payment methods and available operating hours. Use the menu tool for pricing. Use the stock tool for availability.",
    schema: z.object({
      query: z.string().describe("This is the policy question to search for"),
    }),
  },
);
