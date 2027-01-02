import { fetchData } from "./fetchData.js";

export async function getMenu() {
  console.log("Fetching menu....");

  const response = await fetchData("menu.json");
  if (!response.ok) {
    throw new Error(`Could not fetch menu: ${response.status}`);
  }
  const menuItems = await response.json();
  return menuItems;
}
