"use server";

/**
 * SIGN-IN ACTIONS (run on the server; the browser only calls them).
 *
 * The design's three steps:
 *   1. startSignIn(email)      existing account -> a code is emailed
 *                              new email        -> ask for name, mobile, consent
 *   2. signUp(details)         checks the mobile is free and emails a code; the
 *                              account (always role "user") is created only
 *                              when the code is verified
 *   3. verifyCode(email, code) signs in and redirects: customers to /account,
 *                              staff to /admin (or a safe ?next= page)
 * plus resendCode() and signOut().
 *
 * Rules: codes are 6 digits, expire after 10 minutes, allow 5 tries, and a new
 * code can be sent only 60 s after the last. Only hashes are stored. The role
 * always comes from the database, never from the browser.
 */

import { eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { loginCodes, sessions, users } from "@/db/schema";
import { sendEmail } from "@/lib/email";
import { cleanMobile, isValidMobile } from "@/lib/format";
import { siteUrl } from "@/lib/site-url";
import { HINT_COOKIE, NOT_SET_UP, SESSION_COOKIE, SESSION_DAYS } from "./config";
import { isRole } from "./permissions";
import { afterSignIn } from "./redirects";
import { codeMatches, hashCode, newCode, newSessionToken, sessionId } from "./tokens";

export type StepResult = { ok: true; step: "code" | "signup" } | { ok: false; error: string };

const CODE_MINUTES = 10;
const RESEND_SECONDS = 60;
const MAX_TRIES = 5;
const TRY_AGAIN = "Something went wrong. Please try again.";

const emailOk = (v: string) => v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const normEmail = (v: unknown) => String(v ?? "").trim().toLowerCase();

/** Creates (or replaces) the code for an email and sends it. */
async function sendCode(email: string, signup: { fullName: string; mobile: string } | null): Promise<StepResult> {
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };

  const [last] = await db.select({ sentAt: loginCodes.sentAt }).from(loginCodes).where(eq(loginCodes.email, email));
  if (last && Date.now() - last.sentAt.getTime() < RESEND_SECONDS * 1000)
    return { ok: false, error: "A code was sent less than a minute ago. Wait a moment, then try again." };

  const code = newCode();
  const row = { codeHash: hashCode(email, code), expiresAt: new Date(Date.now() + CODE_MINUTES * 60_000), sentAt: new Date(), attempts: 0, signup };
  await db.insert(loginCodes).values({ email, ...row }).onConflictDoUpdate({ target: loginCodes.email, set: row });

  const sent = await sendEmail({
    to: email,
    subject: `Your SGK sign-in code: ${code}`,
    text: `Your sign-in code for Shri Gurukeshav Projects is ${code}.\n\nIt works for ${CODE_MINUTES} minutes. If you didn't ask for it, you can ignore this email.\n\n${siteUrl}`,
  });
  if (!sent) {
    await db.delete(loginCodes).where(eq(loginCodes.email, email));
    return { ok: false, error: "We couldn't send the email right now. Please try again later." };
  }
  return { ok: true, step: "code" };
}

export async function startSignIn(rawEmail: string): Promise<StepResult> {
  const email = normEmail(rawEmail);
  if (!emailOk(email)) return { ok: false, error: "Enter a valid email address." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (!user) return { ok: true, step: "signup" };
  return sendCode(email, null);
}

export async function signUp(input: { email: string; fullName: string; mobile: string; consent: boolean }): Promise<StepResult> {
  const email = normEmail(input.email);
  const fullName = String(input.fullName ?? "").trim().slice(0, 120);
  const mobile = cleanMobile(String(input.mobile ?? ""));
  if (!emailOk(email)) return { ok: false, error: "Enter a valid email address." };
  if (!fullName) return { ok: false, error: "Enter your full name." };
  if (!isValidMobile(mobile)) return { ok: false, error: "Enter a 10-digit Indian mobile number." };
  if (input.consent !== true) return { ok: false, error: "Tick the box to agree to be contacted." };

  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  const [taken] = await db.select({ email: users.email }).from(users).where(eq(users.mobile, mobile));
  // Privacy: unlike the design, we don't reveal the other account's email.
  if (taken && taken.email !== email) return { ok: false, error: "This number is linked to another account. Sign in with that account's email." };
  return sendCode(email, { fullName, mobile });
}

export async function resendCode(rawEmail: string): Promise<StepResult> {
  const email = normEmail(rawEmail);
  if (!emailOk(email)) return { ok: false, error: "Enter a valid email address." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  // Keep the sign-up details of a new account for the new code.
  const [prev] = await db.select({ signup: loginCodes.signup }).from(loginCodes).where(eq(loginCodes.email, email));
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (!user && !prev?.signup) return { ok: true, step: "signup" };
  return sendCode(email, user ? null : (prev?.signup ?? null));
}

/** Signs in with the 6-digit code, then redirects. Returns only when it fails. */
export async function verifyCode(rawEmail: string, rawCode: string, next: string | null): Promise<{ ok: false; error: string }> {
  const email = normEmail(rawEmail);
  const code = String(rawCode ?? "").replace(/\D/g, "");
  if (!emailOk(email)) return { ok: false, error: "Enter a valid email address." };
  if (code.length !== 6) return { ok: false, error: "Enter all 6 digits." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };

  const [row] = await db.select().from(loginCodes).where(eq(loginCodes.email, email));
  const wrong = "That code is wrong or has expired. Check the email, or tap Resend code.";
  if (!row || row.expiresAt.getTime() < Date.now()) return { ok: false, error: wrong };
  if (row.attempts >= MAX_TRIES) return { ok: false, error: "Too many wrong codes. Tap Resend code to get a new one." };
  if (!codeMatches(email, code, row.codeHash)) {
    await db.update(loginCodes).set({ attempts: sql`${loginCodes.attempts} + 1` }).where(eq(loginCodes.email, email));
    return { ok: false, error: wrong };
  }
  await db.delete(loginCodes).where(eq(loginCodes.email, email));

  let [user] = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.email, email));
  if (!user) {
    if (!row.signup) return { ok: false, error: TRY_AGAIN };
    try {
      // New accounts are always customers ("user"); only an admin can change that.
      [user] = await db
        .insert(users)
        .values({ email, fullName: row.signup.fullName, mobile: row.signup.mobile, role: "user", consentAt: new Date() })
        .returning({ id: users.id, role: users.role });
    } catch {
      return { ok: false, error: "This number is linked to another account. Sign in with that account's email." };
    }
  }
  if (!user || !isRole(user.role)) return { ok: false, error: "Your account isn't set up correctly. Contact SGK." };

  const { token, id } = newSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.insert(sessions).values({ id, userId: user.id, expiresAt });
  await db.update(users).set({ lastSignInAt: new Date() }).where(eq(users.id, user.id));

  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production";
  jar.set(SESSION_COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", expires: expiresAt });
  jar.set(HINT_COOKIE, "1", { httpOnly: false, secure, sameSite: "lax", path: "/", expires: expiresAt });
  redirect(afterSignIn(user.role, next));
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const db = getDb();
  if (db && token) await db.delete(sessions).where(eq(sessions.id, sessionId(token)));
  jar.delete(SESSION_COOKIE);
  jar.delete(HINT_COOKIE);
  redirect("/");
}
