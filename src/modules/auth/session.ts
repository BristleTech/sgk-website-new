/**
 * SESSION AND ROLE CHECKS (server only).
 *
 * getSession()        who is signed in, with their role read from the
 *                     database on every request, so a role change takes
 *                     effect on the next page load.
 * requireStaff(path)  for /admin pages: sends signed-out visitors to /login and
 *                     customers to /account.
 * requireCustomer(path) for /account pages: sends staff to /admin.
 * authorize(module, level)  for server actions: returns the session, or an
 *                     error message when the role may not do this.
 *
 * Pages and actions must each call one of these. The proxy (src/proxy.ts) only
 * bounces signed-out visitors early; it is not the security check.
 */
import "server-only";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/db";
import { sessions, users } from "@/db/schema";
import { SESSION_COOKIE } from "./config";
import { sessionId } from "./tokens";
import { can, homeFor, isRole, isStaff, type Level, type Module, type Role } from "./permissions";

export type Session = {
  userId: string;
  email: string;
  role: Role;
  fullName: string;
  mobile: string | null;
};

/**
 * The signed-in person, or null. Cached for one request.
 * Looks up the session cookie's hash in the database, with the user's current
 * role, so a role change applies on the next page load. An expired session or
 * unknown role means signed out (fail closed).
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const db = getDb();
  if (!db) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;

  const [row] = await db
    .select({ userId: users.id, email: users.email, role: users.role, fullName: users.fullName, mobile: users.mobile })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, sessionId(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  if (!row || !isRole(row.role)) return null;
  return row;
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
