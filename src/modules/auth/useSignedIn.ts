"use client";

/**
 * True when the browser has a sign-in session (the readable "sgk_in" cookie).
 * Used only to switch the header's "Sign in" button to "My dashboard"; it
 * grants nothing. Access is always checked on the server.
 */
import { useSyncExternalStore } from "react";
import { HINT_COOKIE } from "./config";

const noop = () => () => {};
const read = () => document.cookie.split("; ").some((c) => c === `${HINT_COOKIE}=1`);

export function useSignedIn(): boolean {
  // false while the page is drawn on the server, then the cookie's value.
  return useSyncExternalStore(noop, read, () => false);
}
