"use server";

/**
 * SIGN-IN ACTIONS (run on the server; the browser only calls them).
 *
 * The design's three steps:
 *   1. startSignIn(email)      existing account -> a code is emailed
 *                              new email        -> ask for name, mobile, consent
 *   2. signUp(details)         checks the mobile is free, creates the account
 *                              (role "user", set by the database) and emails a code
 *   3. verifyCode(email, code) signs in and redirects: customers to /account,
 *                              staff to /admin (or a safe ?next= page)
 * plus resendCode() and signOut().
 *
 * Only the public (publishable) Supabase key is used. Codes, expiry (10 min)
 * and the wait between codes (60 s) are enforced by Supabase Auth.
 */

import { redirect } from "next/navigation";
import { cleanMobile, isValidMobile } from "@/lib/format";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isRole } from "./permissions";
import { afterSignIn } from "./redirects";

export type StepResult = { ok: true; step: "code" | "signup" } | { ok: false; error: string };

const NOT_SET_UP = "Sign-in isn't set up on this website yet.";
const emailOk = (v: string) => v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const normEmail = (v: unknown) => String(v ?? "").trim().toLowerCase();

/** Turns a Supabase Auth error into the design's wording. */
function authMessage(err: { code?: string; status?: number; message: string }): string {
  if (err.code === "over_email_send_rate_limit" || err.code === "over_request_rate_limit" || err.status === 429)
    return "Too many codes requested. Wait a minute, then try again.";
  if (err.code === "otp_expired") return "That code is wrong or has expired. Check the email, or tap Resend code.";
  if (err.code === "email_address_invalid") return "Enter a valid email address.";
  if (err.code === "signup_disabled") return "New accounts can't be created right now.";
  return "Something went wrong. Please try again.";
}

/** True when Supabase refused because no account exists for this email. */
const isNoAccount = (err: { code?: string; message: string }) =>
  err.code === "otp_disabled" || err.code === "user_not_found" || /signups not allowed/i.test(err.message);

export async function startSignIn(rawEmail: string): Promise<StepResult> {
  const email = normEmail(rawEmail);
  if (!emailOk(email)) return { ok: false, error: "Enter a valid email address." };
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { ok: false, error: NOT_SET_UP };

  // shouldCreateUser: false -> emails a code only if the account already exists.
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  if (!error) return { ok: true, step: "code" };
  if (isNoAccount(error)) return { ok: true, step: "signup" };
  return { ok: false, error: authMessage(error) };
}

export async function signUp(input: { email: string; fullName: string; mobile: string; consent: boolean }): Promise<StepResult> {
  const email = normEmail(input.email);
  const fullName = String(input.fullName ?? "").trim().slice(0, 120);
  const mobile = cleanMobile(String(input.mobile ?? ""));
  if (!emailOk(email)) return { ok: false, error: "Enter a valid email address." };
  if (!fullName) return { ok: false, error: "Enter your full name." };
  if (!isValidMobile(mobile)) return { ok: false, error: "Enter a 10-digit Indian mobile number." };
  if (input.consent !== true) return { ok: false, error: "Tick the box to agree to be contacted." };

  const supabase = await getSupabaseServerClient();
  if (!supabase) return { ok: false, error: NOT_SET_UP };

  const { data: free, error: rpcError } = await supabase.rpc("mobile_available", { mobile });
  if (rpcError) return { ok: false, error: "Something went wrong. Please try again." };
  // Privacy: unlike the design, we don't reveal the other account's email.
  if (free !== true) return { ok: false, error: "This number is linked to another account. Sign in with that account's email." };

  // The database trigger reads only full_name, mobile and consent from this data,
  // and always gives the new account the role "user".
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, data: { full_name: fullName, mobile, consent: "true" } },
  });
  if (error) return { ok: false, error: authMessage(error) };
  return { ok: true, step: "code" };
}

export async function resendCode(rawEmail: string): Promise<StepResult> {
  const email = normEmail(rawEmail);
  if (!emailOk(email)) return { ok: false, error: "Enter a valid email address." };
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { ok: false, error: NOT_SET_UP };
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  return error ? { ok: false, error: authMessage(error) } : { ok: true, step: "code" };
}

/** Signs in with the 6-digit code, then redirects. Returns only when it fails. */
export async function verifyCode(rawEmail: string, rawCode: string, next: string | null): Promise<{ ok: false; error: string }> {
  const email = normEmail(rawEmail);
  const code = String(rawCode ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { ok: false, error: "Enter all 6 digits." };
  const supabase = await getSupabaseServerClient();
  if (!supabase) return { ok: false, error: NOT_SET_UP };

  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error || !data.user) return { ok: false, error: error ? authMessage(error) : "Something went wrong. Please try again." };

  // The role comes from the database, never from the browser.
  const { data: row } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id).maybeSingle();
  const role: unknown = row?.role;
  if (!isRole(role)) {
    await supabase.auth.signOut();
    return { ok: false, error: "Your account isn't set up correctly. Contact SGK." };
  }
  redirect(afterSignIn(role, next));
}

export async function signOut(): Promise<void> {
  const supabase = await getSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}
