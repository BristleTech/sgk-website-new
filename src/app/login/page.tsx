/**
 * SIGN IN  (/login?next=/somewhere)
 * Demo only: accounts come with Supabase later. See LoginForm.
 */
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageShell } from "@/components/ui/PageShell";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const raw = (await searchParams).next;
  // Only allow paths on this site (no "//evil.com" or full URLs).
  const next = typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  return (
    <PageShell>
      <div className="mx-auto grid w-full max-w-[520px] gap-7">
        <Card goldTop className="grid gap-3.5 p-[clamp(20px,4vw,32px)]">
          <Eyebrow>Step 1 · Sign in</Eyebrow>
          <h1 className="text-[clamp(22px,3vw,28px)]">Sign in or create an account</h1>
          <LoginForm next={next} />
        </Card>
      </div>
    </PageShell>
  );
}
