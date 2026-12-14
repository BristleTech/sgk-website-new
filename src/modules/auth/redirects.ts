/**
 * WHERE TO GO AFTER SIGN-IN.
 * A customer ("user") lands on /account and staff on /admin, unless the
 * ?next= link points to a page the role may open (for example a customer who
 * pressed "Sign in to view documents" goes back to that page).
 * Only paths on this site are followed, never "//other-site.com" or full URLs.
 */
import { homeFor, isStaff, type Role } from "./permissions";

/** A relative path on this site, or null. */
export function cleanNext(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return null;
  // Reject control characters and anything a URL parser would treat as another origin.
  if (/[\u0000-\u001f]/.test(raw)) return null;
  try {
    const u = new URL(raw, "http://x.invalid");
    if (u.origin !== "http://x.invalid") return null;
    return u.pathname + u.search + u.hash;
  } catch {
    return null;
  }
}

const startsWith = (path: string, base: string) => path === base || path.startsWith(base + "/") || path.startsWith(base + "?");

/** The page to open after signing in as `role`, honouring `next` when that role may open it. */
export function afterSignIn(role: Role, rawNext: unknown): string {
  const next = cleanNext(rawNext);
  if (!next || startsWith(next, "/login")) return homeFor(role);
  if (startsWith(next, "/admin")) return isStaff(role) ? next : homeFor(role);
  if (startsWith(next, "/account")) return isStaff(role) ? homeFor(role) : next;
  return next;
}
