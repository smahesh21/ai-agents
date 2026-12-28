import { COLLECTION_NAME, createEmbeddings, qdrant } from "./store.js";

export async function searchPolicies(query) {
  const [vector] = await createEmbeddings([query]);
  const response = await qdrant.query(COLLECTION_NAME, {
    query: vector,
    limit: 2,
    with_payload: true,
  });

  return response.points.map((point) => point.payload);
}
// console.log(await searchPolicies("What are the delivery charges?"));
