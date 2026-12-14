"use client";

/**
 * SIGN-IN FORM (demo). Accounts are not built yet, so pressing "Send code"
 * checks the email and then explains that sign-in is not available yet.
 * LATER (Supabase): call supabase.auth.signInWithOtp({ email }) here, then
 * ask for the 6-digit code and send the visitor on to `next`.
 */

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { DemoNotice } from "@/components/forms/DemoNotice";
import { TextField } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";

export function LoginForm({ next }: { next: string }) {
  const id = useId();
  const [error, setError] = useState("");
  const [email, setEmail] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setEmail(v);
  }

  if (email)
    return (
      <div role="status" className="grid gap-3">
        <h2>Sign-in is coming soon</h2>
        <p className="text-muted">
          <b className="text-fg">Demo only: no code was sent to {email}.</b> Accounts are not available on this demo website yet.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={next} className="font-semibold text-accent">
            ← Go back
          </Link>
        </div>
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3" aria-describedby={`${id}-demo`}>
      <TextField
        id={`${id}-email`}
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        error={error || undefined}
        hint="We'll email you a 6-digit code."
      />
      <div id={`${id}-demo`}>
        <DemoNotice />
      </div>
      <Button type="submit">Send code</Button>
    </form>
  );
}
