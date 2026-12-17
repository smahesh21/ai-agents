export async function getMenu() {
  console.log("Fetching menu....");

  const menuItems = await fetch(
    "https://free-food-menus-api-two.vercel.app/fried-chicken",
  ).then((response) => response.json());
  return menuItems;
}
