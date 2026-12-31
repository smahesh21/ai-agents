import { agentGraph } from "./agent.js";

const result = await agentGraph.invoke({
  messages: [
    {
      role: "user",
      content:
        process.argv[2] ??
        "Can I get 6 Paneer Rolls right now at my home, if 6 are not available then deliver the whatever you have in stock. while paying using Netbanking!",
    },
  ],
});

// console.log("Result: ", result);

for (const message of result.messages) {
  const type = message.type;
  console.log("\n");
  if (message.tool_calls?.length) {
    for (const call of message.tool_calls) {
      console.log("\n");
      console.log(type, call.name, call);
    }
  } else if (type === "tool") {
    console.log("\n");
    console.log(type, message.name, message.content);
  } else {
    console.log("\n");
    console.log(type, message.content);
  }
}
