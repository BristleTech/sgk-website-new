/**
 * SIGN-IN SECRETS (server only): codes and session tokens.
 * Only hashes are stored in the database, so a copy of the database can't be
 * used to sign in as someone.
 */
import "server-only";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** A 6-digit code, e.g. "042917". */
export const newCode = (): string => String(randomInt(0, 1_000_000)).padStart(6, "0");

export const hashCode = (email: string, code: string): string => sha256(`code:${email}:${code}`);

export function codeMatches(email: string, code: string, storedHash: string): boolean {
  const a = Buffer.from(hashCode(email, code), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** A random session token for the cookie, and the id stored in the database. */
export function newSessionToken(): { token: string; id: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, id: sessionId(token) };
}

export const sessionId = (token: string): string => sha256(`session:${token}`);
