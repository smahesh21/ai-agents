import { agentGraph } from "./agent.js";

const updates = await agentGraph.stream(
  {
    messages: [
      {
        role: "user",
        content:
          process.argv[2] ??
          "Can I get 6 Paneer Rolls right now at my home, if 6 are not available then deliver the whatever you have in stock. while paying using Netbanking!",
      },
    ],
  },
  { streamMode: "updates", recursionLimit: 20 },
);

for await (const { llm, tools } of updates) {
  if (llm) {
    const reply = llm.messages[0];
    const call = reply.tool_calls?.[0];
    if (call) console.log("Call: ", call.name, call.args);
    else console.log("Answer: ", reply.content);
  }

  if (tools) {
    const result = tools.messages[0];
    console.log("Result: ", result.name, result.content);
  }
}
