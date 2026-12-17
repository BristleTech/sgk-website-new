/**
 * IS SIGN-IN CONNECTED?
 *
 * Sign-in needs the PostgreSQL database (DATABASE_URL). Without it, /login
 * says "Sign-in is coming soon", and /account and /admin send visitors to
 * /login. The rest of the website works normally.
 *
 * Also the names of the two sign-in cookies.
 */
export function isSignInReady(): boolean {
  return !!process.env.DATABASE_URL;
}

/** Shown by every sign-in and staff action while sign-in isn't connected. */
export const NOT_SET_UP = "Sign-in isn't set up on this website yet.";

/** httpOnly cookie holding the session token (the browser's JavaScript can't read it). */
export const SESSION_COOKIE = "sgk_session";
/** Readable "1" while signed in. Only switches the header's "Sign in" button; it grants nothing. */
export const HINT_COOKIE = "sgk_in";
/** How long a sign-in lasts. */
export const SESSION_DAYS = 30;
