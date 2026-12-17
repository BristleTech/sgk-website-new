/**
 * SIGN IN  (/login?next=/somewhere)
 * One page for everyone: customers and staff sign in with an emailed code.
 * Already signed in -> a short "Continue" card instead of the form.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageShell } from "@/components/ui/PageShell";
import { signOut } from "@/modules/auth/actions";
import { isSignInReady } from "@/modules/auth/config";
import { LoginForm } from "@/modules/auth/LoginForm";
import { ROLE_LABEL } from "@/modules/auth/permissions";
import { afterSignIn, cleanNext } from "@/modules/auth/redirects";
import { getSession } from "@/modules/auth/session";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const next = cleanNext((await searchParams).next);
  const session = await getSession();

  let body;
  if (!isSignInReady()) {
    body = (
      <div className="grid gap-3">
        <h1 className="text-[clamp(22px,3vw,28px)]">Sign-in is coming soon</h1>
        <p className="text-muted">Accounts aren&apos;t set up on this website yet. You can still browse projects and book a site visit.</p>
        <Link href={next ?? "/"} className="font-semibold text-accent">
          ← Go back
        </Link>
      </div>
    );
  } else if (session) {
    body = (
      <div className="grid gap-3">
        <h1 className="text-[clamp(22px,3vw,28px)]">You&apos;re signed in</h1>
        <p className="text-muted">
          {session.email} · {ROLE_LABEL[session.role]}
        </p>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={afterSignIn(session.role, next)}>Continue</ButtonLink>
          <form action={signOut}>
            <Button type="submit" variant="ghost">
              Sign out
            </Button>
          </form>
        </div>
      </div>
    );
  } else {
    body = <LoginForm next={next} />;
  }

  return (
    <PageShell>
      <div className="mx-auto grid w-full max-w-[520px] gap-7">
        <Card goldTop className="grid gap-3.5 p-[clamp(20px,4vw,32px)]">
          {body}
        </Card>
        {!session && isSignInReady() && (
          <p className="text-center text-sm text-muted">
            Sales team and staff: sign in here with your work email. You go straight to your dashboard. No account yet? Ask your admin to add you.
          </p>
        )}
      </div>
    </PageShell>
  );
}
