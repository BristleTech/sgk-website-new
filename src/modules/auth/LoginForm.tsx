"use client";

/**
 * SIGN-IN FORM: the design's three steps on one card.
 *   Step 1  email                -> "Send code"
 *   Step 2  (new people only)    name, mobile, consent -> "Continue"
 *   Step 3  6-digit code         -> "Verify" (signs in and redirects)
 * The checks that matter happen again on the server (actions.ts); the ones
 * here only save a round trip.
 */

import { useEffect, useId, useRef, useState, useTransition, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import { TextField } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cleanMobile, isValidMobile } from "@/lib/format";
import { resendCode, signUp, startSignIn, verifyCode, type StepResult } from "./actions";

type Step = "email" | "signup" | "code";
/** A new code may be sent 60 s after the last one (the server enforces this too). */
const RESEND_AFTER = 60;

export function LoginForm({ next }: { next: string | null }) {
  const id = useId();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [sentAt, setSentAt] = useState(0);
  const first = useRef<HTMLInputElement>(null);

  // Put the cursor in the first field of each step (and keep it there after an error).
  useEffect(() => first.current?.focus(), [step]);

  function handle(r: StepResult) {
    if (!r.ok) return setError(r.error);
    setError("");
    if (r.step === "code") setSentAt(Date.now());
    setStep(r.step);
  }

  function onEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = String(new FormData(e.currentTarget).get("email") ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return setError("Enter a valid email address.");
    setEmail(v);
    start(async () => handle(await startSignIn(v)));
  }

  function onSignup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const fullName = String(d.get("name") ?? "").trim();
    const mobile = cleanMobile(String(d.get("mobile") ?? ""));
    const consent = d.get("consent") === "on";
    if (!fullName) return setError("Enter your full name.");
    if (!isValidMobile(mobile)) return setError("Enter a 10-digit Indian mobile number.");
    if (!consent) return setError("Tick the box to agree to be contacted.");
    start(async () => handle(await signUp({ email, fullName, mobile, consent })));
  }

  function onCode(code: string) {
    if (code.length < 6) return setError("Enter all 6 digits.");
    start(async () => {
      // On success the server redirects, so this only returns on failure.
      const r = await verifyCode(email, code, next);
      setError(r.error);
    });
  }

  function back(e: React.MouseEvent) {
    e.preventDefault();
    setError("");
    setStep("email");
  }

  const err = error && (
    <p role="alert" className="text-[13px] text-st-sold">
      {error}
    </p>
  );
  const changeEmail = (
    <p className="text-[13.5px] text-muted">
      {email} ·{" "}
      <a href="#" onClick={back} className="font-semibold text-accent">
        Change email
      </a>
    </p>
  );

  if (step === "signup")
    return (
      <form onSubmit={onSignup} noValidate className="grid gap-3">
        <Eyebrow>Step 2 · New here?</Eyebrow>
        <h1 className="text-[clamp(22px,3vw,28px)]">Create your account</h1>
        {changeEmail}
        <TextField ref={first} id={`${id}-name`} name="name" label="Full name" autoComplete="name" required maxLength={120} />
        <TextField
          id={`${id}-mobile`}
          name="mobile"
          label="Mobile (required)"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="10-digit number"
          maxLength={14}
          required
          hint="Your mobile is the number our sales team will call. You always sign in with your email."
        />
        <label className="flex items-start gap-2 text-[13.5px]">
          <input type="checkbox" name="consent" className="mt-1 size-4 accent-[var(--accent)]" />
          <span>I agree to be contacted by SGK about my enquiry by phone, WhatsApp and email.</span>
        </label>
        {err}
        <Button type="submit" disabled={pending}>
          {pending ? "Sending code…" : "Continue"}
        </Button>
      </form>
    );

  if (step === "code")
    return (
      <div className="grid gap-3">
        <Eyebrow>Step 3 · Enter code</Eyebrow>
        <h1 className="text-[clamp(22px,3vw,28px)]">Check your email</h1>
        <p className="text-[13.5px] text-muted">
          Sent to {email} ·{" "}
          <a href="#" onClick={back} className="font-semibold text-accent">
            Change email
          </a>
        </p>
        <CodeBoxes firstRef={first} disabled={pending} onSubmit={onCode} />
        {err}
        <Resend
          sentAt={sentAt}
          disabled={pending}
          onResend={() =>
            start(async () => {
              const r = await resendCode(email);
              handle(r);
            })
          }
        />
      </div>
    );

  return (
    <form onSubmit={onEmail} noValidate className="grid gap-3">
      <Eyebrow>Step 1 · Sign in</Eyebrow>
      <h1 className="text-[clamp(22px,3vw,28px)]">Sign in or create an account</h1>
      <TextField
        ref={first}
        id={`${id}-email`}
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="you@example.com"
        defaultValue={email}
        required
      />
      {err}
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send code"}
      </Button>
      <p className="text-[13.5px] text-muted">We&apos;ll email you a 6-digit code.</p>
    </form>
  );
}

/** Six one-digit boxes. Typing moves on, Backspace moves back, pasting fills all six. */
function CodeBoxes({ firstRef, disabled, onSubmit }: { firstRef: React.RefObject<HTMLInputElement | null>; disabled: boolean; onSubmit: (code: string) => void }) {
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const box = (i: number) => document.getElementById(`otp${i}`) as HTMLInputElement | null;

  function set(i: number, v: string) {
    const d = v.replace(/\D/g, "").slice(-1);
    setDigits((old) => old.map((x, k) => (k === i ? d : x)));
    if (d && i < 5) box(i + 1)?.focus();
  }
  function onKey(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) box(i - 1)?.focus();
  }
  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!d) return;
    e.preventDefault();
    setDigits(Array.from({ length: 6 }, (_, k) => d[k] ?? ""));
    box(Math.min(d.length, 5))?.focus();
  }

  return (
    <form
      noValidate
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(digits.join(""));
      }}
    >
      <div role="group" aria-label="6-digit code" className="flex gap-2">
        {digits.map((d, i) => (
          <input
            key={i}
            id={`otp${i}`}
            ref={i === 0 ? firstRef : undefined}
            value={d}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => onKey(i, e)}
            onPaste={onPaste}
            inputMode="numeric"
            maxLength={1}
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${i + 1}`}
            className="size-12 rounded-[10px] border border-line bg-bg text-center font-mono text-[20px] font-semibold text-fg focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-gold max-[400px]:size-10"
          />
        ))}
      </div>
      <Button type="submit" disabled={disabled}>
        {disabled ? "Checking…" : "Verify"}
      </Button>
    </form>
  );
}

/** "Resend code", disabled with a countdown for 60 s after each code. */
function Resend({ sentAt, disabled, onResend }: { sentAt: number; disabled: boolean; onResend: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((sentAt + RESEND_AFTER * 1000 - now) / 1000));
  return (
    <button
      type="button"
      onClick={onResend}
      disabled={disabled || left > 0}
      className="justify-self-start text-[13.5px] font-semibold text-accent underline disabled:cursor-default disabled:text-muted disabled:no-underline"
    >
      {left > 0 ? `Resend in 0:${String(left).padStart(2, "0")}` : "Resend code"}
    </button>
  );
}
