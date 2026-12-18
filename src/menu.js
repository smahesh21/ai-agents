export async function getMenu() {
  console.log("Fetching menu....");

  const menuItems = await fetch("http://127.0.0.1:3000/menu.json").then(
    (response) => response.json(),
  );
  return menuItems;
}
