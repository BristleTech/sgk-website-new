/**
 * LEGAL PAGE: shared layout for /privacy, /terms and /rera-disclaimer.
 * The wording is SAMPLE text: have a lawyer check it before launch.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { PageShell } from "@/components/ui/PageShell";
import { getLegalPage } from "@/lib/content";
import type { LegalPage as Legal } from "@/types/content";

export async function legalMetadata(slug: Legal["slug"]): Promise<Metadata> {
  const p = await getLegalPage(slug);
  return p ? { title: p.title, description: p.text.split("\n")[0]?.slice(0, 160) } : {};
}

export async function LegalPage({ slug }: { slug: Legal["slug"] }) {
  const p = await getLegalPage(slug);
  if (!p) notFound();
  return (
    <PageShell>
      <div className="mx-auto grid w-full max-w-[860px] gap-7">
        <header className="grid gap-2">
          <h1 className="heading-bar text-accent">{p.title}</h1>
          <p className="text-[13.5px] text-muted">Last updated {p.updated}</p>
        </header>
        <Card className="grid gap-3.5 p-[clamp(18px,3vw,30px)]">
          {p.text.split(/\n\s*\n/).map((t) => (
            <p key={t} className="leading-[1.75]">
              {t}
            </p>
          ))}
        </Card>
      </div>
    </PageShell>
  );
}
