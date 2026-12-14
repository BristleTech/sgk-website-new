/**
 * PARTNER PROGRAMME  (/partners/growth, /partners/channel, /partners/strategic)
 * Intro, video (or photo with "Video coming soon"), FAQs and a register band.
 */
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ExternalButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageShell } from "@/components/ui/PageShell";
import { youTubeId } from "@/lib/format";
import { getPartnerType, getPartnerTypes } from "@/lib/content";

type Params = { params: Promise<{ type: string }> };

export async function generateStaticParams() {
  return (await getPartnerTypes()).map((t) => ({ type: t.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const t = await getPartnerType((await params).type);
  return t ? { title: t.name, description: t.intro.slice(0, 160) } : {};
}

export default async function PartnerTypePage({ params }: Params) {
  const t = await getPartnerType((await params).type);
  if (!t) notFound();
  const vid = youTubeId(t.video);
  return (
    <PageShell>
      <Breadcrumbs items={[{ label: "Partners", href: "/partners" }, { label: t.name }]} />
      <header className="grid gap-2.5">
        <Eyebrow>Partner with SGK</Eyebrow>
        <h1 className="heading-bar text-accent">{t.name}</h1>
        {t.intro.split(/\n\s*\n/).map((p) => (
          <p key={p} className="max-w-[70ch] text-base text-muted">
            {p}
          </p>
        ))}
      </header>

      <div className="relative aspect-video w-full max-w-[980px] overflow-hidden rounded-card bg-brand-deep">
        {vid ? (
          <iframe
            className="absolute inset-0 size-full"
            src={`https://www.youtube-nocookie.com/embed/${vid}`}
            title={`${t.name}: video`}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <>
            <Image src={t.photo} alt="" fill loading="eager" sizes="(min-width: 1000px) 980px, 100vw" className="object-cover opacity-70" />
            <p className="absolute inset-x-0 bottom-0 bg-black/55 px-4 py-3 text-center font-semibold text-white">Video coming soon</p>
          </>
        )}
      </div>

      <section aria-labelledby="faq-h" className="grid max-w-[980px] gap-3">
        <h2 id="faq-h">Frequently asked questions</h2>
        {t.faqs.map((f, i) => (
          <details key={f.q} open={i === 0} className="group rounded-xl border border-line border-l-4 border-l-gold bg-surface px-4 py-3">
            <summary className="summary-plain flex cursor-pointer justify-between gap-3 font-semibold after:text-[20px] after:leading-none after:text-gold after:transition-transform after:content-['+'] group-open:after:rotate-45">
              {f.q}
            </summary>
            <p className="mt-2 text-muted">{f.a}</p>
          </details>
        ))}
      </section>

      <section className="grid justify-items-start gap-2.5 rounded-[18px] bg-[linear-gradient(135deg,var(--brand),var(--brand-deep))] px-[clamp(20px,4vw,40px)] py-7 text-white">
        <h2 className="text-white">Become a {t.name}</h2>
        <p className="text-white/80">Registration opens on the {t.name} portal in a new tab.</p>
        <ExternalButtonLink href={t.registerUrl} target="_blank" rel="noopener noreferrer" variant="gold">
          Register ↗<span className="sr-only"> (opens in a new tab)</span>
        </ExternalButtonLink>
      </section>
    </PageShell>
  );
}
