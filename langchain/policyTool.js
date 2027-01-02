import { tool } from "langchain";
import { buildContext } from "../rag/buildContext.js";
import { searchPolicies } from "../rag/searchPolicies.js";
import { z } from "zod";

export const policyTool = tool(
  async ({ query }) => buildContext(await searchPolicies(query)),
  {
    name: "policyTool",
    description:
      "Search the Namaste Eats knowledge base: delivery, payment methods, opening hours, orders, cancellations and refunds, reservations, allergens, offers, catering, feedback and general restaurant information. Use the menu tool for pricing. Use the stock tool for availability.",
    schema: z.object({
      query: z.string().describe("This is the policy question to search for"),
    }),
  },
);
