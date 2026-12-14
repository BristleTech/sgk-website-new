/**
 * SIGN-IN GATE: the gold "🔒 Sign in to see …" box shown where a page needs
 * an account. Sign-in isn't built yet, so the button leads to the /login page.
 */

import { ButtonLink } from "./Button";

export function SignInGate({ what, next }: { what: string; next: string }) {
  return (
    <div className="grid gap-2.5 rounded-card border-[1.5px] border-lock bg-lock-soft p-[18px] text-fg">
      <b className="text-lock">🔒 Sign in to see {what}</b>
      <p className="text-[13.5px] text-muted">Sign in with a code sent to your email. You&apos;ll come straight back here.</p>
      <ButtonLink href={`/login?next=${encodeURIComponent(next)}`} variant="gold" className="w-max">
        Sign in
      </ButtonLink>
    </div>
  );
}
