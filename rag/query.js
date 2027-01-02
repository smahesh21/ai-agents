import { buildContext } from "./buildContext.js";
import { generateResponse } from "./generateResponse.js";
import { searchPolicies } from "./searchPolicies.js";

// Pass a question as command-line arguments; keep a demo default for convenience.
const query = process.argv.slice(2).join(" ").trim() || "What are the delivery charges?";

const relevantChunks = await searchPolicies(query);
const context = buildContext(relevantChunks);

const response = await generateResponse(query, context);
console.log(response);
