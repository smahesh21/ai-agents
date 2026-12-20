import { infoTool, menuTool, stockTool } from "./tools.js";

export async function runTool(call) {
  if (call.name === "menuTool") {
    return menuTool.invoke(call);
  } else if (call.name === "stockTool") {
    return stockTool.invoke(call);
  } else if (call.name === "infoTool") {
    return infoTool.invoke(call);
  } else {
    throw new Error("\nTool does not exists...");
  }
}
