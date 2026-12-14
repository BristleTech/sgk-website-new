/**
 * PROXY (runs before every page request; Next.js 16's new name for middleware).
 *
 * 1. Keeps the Supabase sign-in session fresh: reads the session cookies,
 *    refreshes the token when needed and writes the new cookies back.
 * 2. Sends signed-out visitors away from /account and /admin to /login early.
 *
 * This is NOT the permission check. Every page and server action checks the
 * role itself (src/modules/auth/session.ts), and the database checks it again
 * with Row Level Security.
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

const PRIVATE = /^\/(account|admin)(\/|$)/;

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // The design's separate staff login is replaced by the one /login page.
  if (pathname === "/admin/login") return NextResponse.redirect(new URL("/login?next=/admin", request.url));

  const toLogin = () => {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  };

  const env = getSupabaseEnv();
  if (!env) return PRIVATE.test(pathname) ? toLogin() : NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  // Verifies the token and refreshes it if it has expired. Don't add code
  // between createServerClient and this call.
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub && PRIVATE.test(pathname)) {
    const redirect = toLogin();
    // Keep any cookie changes (e.g. a cleared expired session).
    for (const c of response.cookies.getAll()) redirect.cookies.set(c);
    return redirect;
  }
  return response;
}

export const config = {
  // Every page, but not static files, images or Next.js internals.
  matcher: ["/((?!_next/static|_next/image|img/|video/|favicon.ico|icon|apple-icon|.*\\.(?:png|jpg|jpeg|svg|webp|avif|gif|ico|mp4|webm|txt|xml)$).*)"],
};
