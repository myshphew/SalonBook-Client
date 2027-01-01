import "server-only";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  // Only sign-in needs the database here, so the public pages still build and load.
  console.error("MONGODB_URI is missing, so nobody can sign in.");
}

// Development reloads this file often. Keep one connection instead of adding more.
const shared = globalThis as typeof globalThis & { mongoClient?: MongoClient };

export const client = (shared.mongoClient ??= new MongoClient(
  uri || "mongodb://missing.invalid/salonbook",
  { serverSelectionTimeoutMS: 10_000 },
));
export const db = client.db();
