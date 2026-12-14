/**
 * ONE PLOT  (/projects/timmiri-township/plot/7)
 * The layout explorer with this plot's panel already open, so a plot can be shared as a link.
 */
import type { Metadata } from "next";
import { ExplorerPage } from "@/components/projects/ExplorerPage";
import { getProjectBySlug, getProjects, getPublicPlots } from "@/lib/content";

type Props = { params: Promise<{ slug: string; no: string }> };

export async function generateStaticParams() {
  const projects = await getProjects();
  const all = await Promise.all(projects.map(async (p) => (await getPublicPlots(p.id)).map((x) => ({ slug: p.slug, no: String(x.no) }))));
  return all.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, no } = await params;
  const p = await getProjectBySlug(slug);
  return p ? { title: `Plot ${no}, ${p.name}`, description: `Plot ${no} in the ${p.name} layout, ${p.location}.` } : {};
}

export default async function PlotPage({ params }: Props) {
  const { slug, no } = await params;
  return <ExplorerPage slug={slug} plotNo={no} />;
}
