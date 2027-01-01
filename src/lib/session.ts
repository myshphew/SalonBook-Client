import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "./auth";

/**
 * Reads the signed-in person from the database. It's shared within one request
 * only, so a blocked account loses access on its next click.
 */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers(), query: { disableRefresh: true } }),
);
