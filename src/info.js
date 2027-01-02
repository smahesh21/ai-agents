import { fetchData } from "./fetchData.js";

export async function getInfo() {
  console.log("Fetching the Namaste Restaurant info....");
  const res = await fetchData("info.json");
  const info = await res.json();
  return info.description;
}
