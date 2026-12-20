export async function getInfo() {
  console.log("Fetching the Namaste Restaurant info....");
  const res = await fetch("http://127.0.0.1:3000/info.json");
  const info = await res.json();
  return info.description;
}
