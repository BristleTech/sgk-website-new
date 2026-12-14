/**
 * ARTICLE  (/insights/hoskote-plot-prices-2026 etc.)
 * Title, byline, hero image, body, two calls to action and two more articles.
 */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, ExternalButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { PageShell } from "@/components/ui/PageShell";
import { readMinutes, shortDate, whatsappLink } from "@/lib/format";
import { getInsights, getSiteSettings } from "@/lib/content";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getInsights()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const a = (await getInsights()).find((x) => x.slug === slug);
  return a
    ? {
        title: a.title,
        description: a.excerpt,
        openGraph: { type: "article", images: [a.image] },
      }
    : {};
}

export default async function InsightPage({ params }: Params) {
  const { slug } = await params;
  const [all, settings] = await Promise.all([getInsights(), getSiteSettings()]);
  const a = all.find((x) => x.slug === slug);
  if (!a) notFound();
  const more = all.filter((x) => x.slug !== a.slug).slice(0, 2);
  return (
    <PageShell>
      <div className="mx-auto grid w-full max-w-[820px] gap-7">
        <Breadcrumbs
          items={[
            { label: "Insights", href: "/insights" },
            {
              label: a.category,
              href: `/insights?cat=${encodeURIComponent(a.category)}`,
            },
            { label: a.title },
          ]}
        />
        <article className="grid gap-4">
          <header className="grid gap-2">
            <h1 className="text-[clamp(26px,4vw,38px)]">{a.title}</h1>
            <p className="text-[13.5px] text-muted">
              {a.author} · <time dateTime={a.date}>{shortDate(a.date)}</time> · {readMinutes(a.body)} min read
            </p>
          </header>
          <div className="relative aspect-[2.15/1] overflow-hidden rounded-card bg-tint">
            <Image src={a.image} alt="" fill priority sizes="(min-width: 860px) 820px, 100vw" className="object-cover" />
          </div>
          <Card className="grid gap-3.5 p-[clamp(18px,3vw,30px)]">
            {a.body.split(/\n\s*\n/).map((p) => (
              <p key={p} className="text-[16px] leading-[1.75]">
                {p}
              </p>
            ))}
          </Card>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href="/visit">Book a site visit</ButtonLink>
            <ExternalButtonLink
              href={whatsappLink(settings.whatsapp, `Hi SGK, I read "${a.title}" and have a question.`)}
              target="_blank"
              rel="noopener noreferrer"
              variant="ghost"
            >
              Ask on WhatsApp
            </ExternalButtonLink>
          </div>
        </article>
        {more.length > 0 && (
          <section aria-labelledby="more-h" className="grid gap-3">
            <h2 id="more-h">More insights</h2>
            <div className="grid gap-3 min-[640px]:grid-cols-2">
              {more.map((m) => (
                <Card key={m.slug} className="grid gap-1">
                  <Link href={`/insights/${m.slug}`} className="font-display font-semibold text-fg no-underline hover:text-accent">
                    {m.title}
                  </Link>
                  <span className="text-[12.5px] text-muted">
                    {shortDate(m.date)} · {readMinutes(m.body)} min read
                  </span>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </PageShell>
  );
}
