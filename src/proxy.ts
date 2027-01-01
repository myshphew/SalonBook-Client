import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { signInPath } from "@/lib/return-path";

/**
 * Sends signed-out visitors to Sign in quickly. This is a convenience, not
 * security: it only looks for a cookie. Each page and the server check properly.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(signInPath(pathname + search), request.url));
}

export const config = {
  matcher: ["/dashboard/:path*", "/services/:id", "/payment/:path*"],
};
