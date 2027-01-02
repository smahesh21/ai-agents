import { fetchData } from "./fetchData.js";

export async function getInfo() {
  console.log("Fetching the Namaste Restaurant info....");
  const res = await fetchData("info");
  if (!res.ok) {
    throw new Error(`Could not fetch info: ${res.status}`);
  }
  const info = await res.json();
  return info.description;
}
