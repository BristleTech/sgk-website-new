/**
 * LAYOUT EXPLORER  (/projects/timmiri-township/layout)
 * The aerial plot view with no plot selected. See components/projects/LayoutExplorer.tsx.
 */
import type { Metadata } from "next";
import { ExplorerPage } from "@/components/projects/ExplorerPage";
import { getProjectBySlug, getProjects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug);
  return p ? { title: `${p.name} layout`, description: `Find a plot and see which plots are available at ${p.name}, ${p.location}.` } : {};
}

export default async function LayoutPage({ params }: Props) {
  return <ExplorerPage slug={(await params).slug} />;
}
