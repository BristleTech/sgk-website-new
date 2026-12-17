/**
 * PARTNER PROGRAMME  (/partners/growth, /partners/channel, /partners/strategic)
 * Intro, video (or photo with "Video coming soon"), FAQs and a register band.
 * When the programme has `enquiryForm`, the video is smaller and the enquiry
 * form sits beside it (below it on phones). When it has `comingSoon`, only the
 * intro, photo and a "coming soon" notice show.
 */
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PartnerEnquiryForm } from "@/components/forms/PartnerEnquiryForm";
import { ButtonLink, ExternalButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageShell } from "@/components/ui/PageShell";
import { cn } from "@/lib/cn";
import { youTubeId } from "@/lib/format";
import { getPartnerType, getPartnerTypes } from "@/lib/content";
import type { PartnerType } from "@/types/content";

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
  const withForm = t.enquiryForm === true;

  const media = (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-card bg-brand-deep", !withForm && "max-w-[980px]")}>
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
          <Image
            src={t.photo}
            alt=""
            fill
            loading="eager"
            sizes={withForm ? "(min-width: 900px) 620px, 100vw" : "(min-width: 1000px) 980px, 100vw"}
            className="object-cover opacity-70"
          />
          <p className="absolute inset-x-0 bottom-0 bg-black/55 px-4 py-3 text-center font-semibold text-white">Video coming soon</p>
        </>
      )}
    </div>
  );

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

      {t.comingSoon ? (
        <>
          <div className="relative aspect-video w-full max-w-[760px] overflow-hidden rounded-card bg-brand-deep">
            <Image src={t.photo} alt="" fill loading="eager" sizes="(min-width: 800px) 760px, 100vw" className="object-cover opacity-60" />
            <p className="absolute inset-x-0 bottom-0 bg-black/55 px-4 py-3 text-center font-semibold text-white">Coming soon</p>
          </div>
          <div className="grid max-w-[760px] gap-2.5 rounded-card border-[1.5px] border-lock bg-lock-soft p-[18px] text-fg">
            <b className="text-lock">🔒 The {t.name} programme is coming soon</b>
            <p className="text-[13.5px] text-muted">
              We&apos;re getting the programme ready and registrations will open shortly. Until then, our team is happy to talk about a tie-up.
            </p>
            <ButtonLink href="/contact" variant="gold" className="w-max">
              Talk to our team
            </ButtonLink>
          </div>
        </>
      ) : withForm ? (
        <div className="grid items-start gap-6 min-[900px]:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          {media}
          <Card goldTop className="p-[clamp(18px,3vw,26px)]">
            <PartnerEnquiryForm programme={t.name} />
          </Card>
        </div>
      ) : (
        media
      )}

      {!t.comingSoon && <PartnerDetails faqs={t.faqs} name={t.name} registerUrl={withForm ? null : t.registerUrl} />}
    </PageShell>
  );
}

/**
 * FAQs and the "Become a …" register band (all hidden while a programme is
 * coming soon). The band is left out when registerUrl is null: pages with the
 * enquiry form use the form instead.
 */
function PartnerDetails({ faqs, name, registerUrl }: Pick<PartnerType, "faqs" | "name"> & { registerUrl: string | null }) {
  return (
    <>
      <section aria-labelledby="faq-h" className="grid max-w-[980px] gap-3">
        <h2 id="faq-h">Frequently asked questions</h2>
        {faqs.map((f, i) => (
          <details key={f.q} open={i === 0} className="group rounded-xl border border-line border-l-4 border-l-gold bg-surface px-4 py-3">
            <summary className="summary-plain flex cursor-pointer justify-between gap-3 font-semibold after:text-[20px] after:leading-none after:text-gold after:transition-transform after:content-['+'] group-open:after:rotate-45">
              {f.q}
            </summary>
            <p className="mt-2 text-muted">{f.a}</p>
          </details>
        ))}
      </section>

      {registerUrl && (
        <section className="grid justify-items-start gap-2.5 rounded-[18px] bg-[linear-gradient(135deg,var(--brand),var(--brand-deep))] px-[clamp(20px,4vw,40px)] py-7 text-white">
          <h2 className="text-white">Become a {name}</h2>
          <p className="text-white/80">Registration opens on the {name} portal in a new tab.</p>
          <ExternalButtonLink href={registerUrl} target="_blank" rel="noopener noreferrer" variant="gold">
            Register ↗<span className="sr-only"> (opens in a new tab)</span>
          </ExternalButtonLink>
        </section>
      )}
    </>
  );
}
