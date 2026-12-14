/**
 * PROJECT DOCUMENTS  (/projects/timmiri-township/documents)
 * Documents are for signed-in buyers. Sign-in works, but the document files
 * aren't stored yet, so everyone still sees the "Sign in" gate for now.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { SignInGate } from "@/components/ui/SignInGate";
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
      <SignInGate what="project documents" next={here} />
    </PageShell>
  );
}
