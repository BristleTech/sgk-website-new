/**
 * INSIGHTS  (/insights and /insights?cat=Legal)
 * Article cards, filtered by the category tabs.
 */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pillTab } from "@/components/tools/ToolTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { Pill } from "@/components/ui/Pill";
import { readMinutes, shortDate } from "@/lib/format";
import { getInsights } from "@/lib/content";

export const metadata: Metadata = {
  title: "Insights",
  description: "Market updates, buying guides and legal basics from the SGK team.",
};

type Props = { searchParams: Promise<{ cat?: string | string[] }> };

export default async function InsightsPage({ searchParams }: Props) {
  const all = await getInsights();
  const cats = [...new Set(all.map((a) => a.category))];
  const raw = (await searchParams).cat;
  const cat = typeof raw === "string" && cats.includes(raw) ? raw : "All";
  const list = cat === "All" ? all : all.filter((a) => a.category === cat);
  return (
    <PageShell>
      <PageHeader title="Insights" lede="Market updates, buying guides and legal basics from the SGK team." />
      <nav aria-label="Categories" className="flex flex-wrap gap-2">
        {["All", ...cats].map((c) => (
          <Link
            key={c}
            href={c === "All" ? "/insights" : `/insights?cat=${encodeURIComponent(c)}`}
            aria-current={cat === c ? "page" : undefined}
            className={pillTab(cat === c)}
          >
            {c}
          </Link>
        ))}
      </nav>
      <div className="grid gap-4 min-[700px]:grid-cols-2 min-[1000px]:grid-cols-3">
        {list.map((a, i) => (
          <article
            key={a.slug}
            className="group relative grid min-w-0 content-start overflow-hidden rounded-card border border-line bg-surface transition-[transform,box-shadow] hover:-translate-y-[3px] hover:shadow-lift"
          >
            <div className="relative h-[150px] bg-tint">
              <Image src={a.image} alt="" fill loading={i < 3 ? "eager" : "lazy"} sizes="(min-width: 1000px) 380px, (min-width: 700px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="grid gap-2 p-4">
              <Pill>{a.category}</Pill>
              <h3>
                <Link href={`/insights/${a.slug}`} className="text-fg no-underline after:absolute after:inset-0 group-hover:text-accent">
                  {a.title}
                </Link>
              </h3>
              <p className="text-[14px] text-muted">{a.excerpt}</p>
              <p className="text-[12.5px] text-muted">
                {shortDate(a.date)} · {readMinutes(a.body)} min read
              </p>
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}
