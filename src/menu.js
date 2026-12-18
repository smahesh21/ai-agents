export async function getMenu() {
  console.log("Fetching menu....");

  const response = await fetch("http://127.0.0.1:3000/menu.json");
  if (!response.ok) {
    throw new Error(`Could not fetch menu: ${response.status}`);
  }
  const menuItems = await response.json();
  return menuItems;
}
