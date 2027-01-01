import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "./auth";
import { connectDatabase } from "./db";

/**
 * Reads the signed-in person from the database. It's shared within one request
 * only, so a blocked account loses access on its next click.
 */
export const getSession = cache(async () => {
  const requestHeaders = await headers();
  await connectDatabase();
  return auth.api.getSession({ headers: requestHeaders, query: { disableRefresh: true } });
});
