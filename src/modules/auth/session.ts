/**
 * SESSION AND ROLE CHECKS (server only).
 *
 * getSession()        who is signed in, with their role read from the
 *                     database (public.user_roles) on every request, so a role
 *                     change takes effect on the next page load.
 * requireStaff(path)  for /admin pages: sends signed-out visitors to /login and
 *                     customers to /account.
 * requireCustomer(path) for /account pages: sends staff to /admin.
 * authorize(module, level)  for server actions: returns the session, or an
 *                     error message when the role may not do this.
 *
 * Pages and actions must each call one of these. The proxy (src/proxy.ts) only
 * refreshes the session and bounces signed-out visitors early; it is not the
 * security check.
 */
import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { can, homeFor, isRole, isStaff, type Level, type Module, type Role } from "./permissions";

export type Session = {
  userId: string;
  email: string;
  role: Role;
  fullName: string;
  mobile: string | null;
};

/** The signed-in person, or null. Cached for one request. */
export const getSession = cache(async (): Promise<Session | null> => {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;

  // getClaims() verifies the session token (unlike getSession(), which trusts the cookie).
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) return null;

  const [roleRes, profileRes] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
    supabase.from("profiles").select("email, full_name, mobile").eq("id", userId).maybeSingle(),
  ]);
  const role: unknown = roleRes.data?.role;
  // No role row means something is wrong: treat the visitor as signed out (fail closed).
  if (!isRole(role)) return null;

  return {
    userId,
    role,
    email: profileRes.data?.email ?? String(data.claims.email ?? ""),
    fullName: profileRes.data?.full_name ?? "",
    mobile: profileRes.data?.mobile ?? null,
  };
});

const loginUrl = (path: string) => `/login?next=${encodeURIComponent(path)}`;

/** For pages: signed in, any role. */
export async function requireSession(path: string): Promise<Session> {
  const s = await getSession();
  if (!s) redirect(loginUrl(path));
  return s;
}

/** For /admin pages: signed in as admin, sales or viewer. */
export async function requireStaff(path: string): Promise<Session> {
  const s = await requireSession(path);
  if (!isStaff(s.role)) redirect(homeFor(s.role));
  return s;
}

/** For /account pages: signed in as a customer. */
export async function requireCustomer(path: string): Promise<Session> {
  const s = await requireSession(path);
  if (isStaff(s.role)) redirect(homeFor(s.role));
  return s;
}

export type Authorized = { ok: true; session: Session } | { ok: false; error: string };

/** For server actions: may the caller do this? Never trust that the page hid the button. */
export async function authorize(module: Module, level: Level): Promise<Authorized> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Your session has ended. Sign in again." };
  if (!can(session.role, module, level)) return { ok: false, error: "Your role can't do this." };
  return { ok: true, session };
}
