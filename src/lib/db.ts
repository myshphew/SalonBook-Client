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
  { serverSelectionTimeoutMS: 5_000 },
));
export const db = client.db();

/**
 * Opens the connection, or a new one if the last attempt failed. Call this before using
 * the database. The driver keeps a connection that failed to open and never replaces it,
 * so one bad moment would stop everybody from signing in until the website restarts.
 */
export async function connectDatabase() {
  try {
    await client.connect();
  } catch {
    // Vercel may have paused the website halfway through, so try once more.
    await client.connect();
  }
}
