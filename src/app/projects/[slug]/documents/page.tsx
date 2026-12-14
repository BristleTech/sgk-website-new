/**
 * PROJECT DOCUMENTS  (/projects/timmiri-township/documents)
 * Documents are for signed-in buyers. Sign-in isn't built yet, so everyone
 * sees the "Sign in" gate.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { getProjectBySlug, getProjects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug);
  return p ? { title: `Documents, ${p.name}`, robots: { index: false } } : {};
}

export default async function DocumentsPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) notFound();
  const here = `/projects/${p.slug}/documents`;
  return (
    <PageShell>
      <div className="grid gap-2.5">
        <Breadcrumbs items={[{ label: p.name, href: `/projects/${p.slug}` }, { label: "Documents" }]} />
        <PageHeader title="Documents" />
      </div>
      <div className="grid gap-2.5 rounded-card border-[1.5px] border-lock bg-lock-soft p-[18px] text-fg">
        <b className="text-lock">🔒 Sign in to see project documents</b>
        <p className="text-[13.5px] text-muted">Sign in with a code sent to your email. You&apos;ll come straight back here.</p>
        <ButtonLink href={`/login?next=${encodeURIComponent(here)}`} variant="gold" className="w-max">
          Sign in
        </ButtonLink>
      </div>
    </PageShell>
  );
}
