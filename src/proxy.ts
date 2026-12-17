/**
 * PROXY (runs before every page request; Next.js 16's new name for middleware).
 *
 * Sends visitors without a session cookie away from /account and /admin to
 * /login early. It only checks that the cookie exists; it is NOT the
 * permission check. Every page and server action checks the session and role
 * itself (src/modules/auth/session.ts).
 */
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/modules/auth/config";

const PRIVATE = /^\/(account|admin)(\/|$)/;

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // The design's separate staff login is replaced by the one /login page.
  if (pathname === "/admin/login") return NextResponse.redirect(new URL("/login?next=/admin", request.url));

  if (PRIVATE.test(pathname) && !request.cookies.has(SESSION_COOKIE)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Every page, but not static files, images or Next.js internals.
  matcher: ["/((?!_next/static|_next/image|img/|video/|favicon.ico|icon|apple-icon|.*\\.(?:png|jpg|jpeg|svg|webp|avif|gif|ico|mp4|webm|txt|xml)$).*)"],
};
