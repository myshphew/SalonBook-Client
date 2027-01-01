/**
 * The page to open after signing in. Only a path on this site is allowed, so a
 * link can't send someone to another website.
 */
export function safeReturnPath(value: string | null | undefined) {
  if (!value?.startsWith("/")) return undefined;
  try {
    const site = "http://salonbook.invalid";
    const url = new URL(value, site);
    return url.origin === site ? url.pathname + url.search : undefined;
  } catch {
    return undefined;
  }
}

export function signInPath(returnPath: string) {
  return `/sign-in?next=${encodeURIComponent(returnPath)}`;
}
