import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config({ quiet: true });

const { MONGODB_URI, MONGO_DB_NAME } = process.env;
if (!MONGODB_URI || !MONGO_DB_NAME) {
  throw new Error("MONGODB_URI or MONGO_DB_NAME is missing. Add them to your .env file.");
}

// One client is shared by the whole process; it manages its own connections.
export const client = new MongoClient(MONGODB_URI, {
  serverSelectionTimeoutMS: 8000,
});
export const db = client.db(MONGO_DB_NAME);
