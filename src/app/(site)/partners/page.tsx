/**
 * PARTNERS  (/partners)
 * Partner logos, then three paths: channel partners, land owners and investors.
 */
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageShell } from "@/components/ui/PageShell";
import { getPartnerLogos, getPartnerTypes } from "@/lib/content";

export const metadata: Metadata = {
  title: "Partners",
  description: "Bring buyers, bring land, or invest with SGK. Each path has its own team and a clear next step.",
};

export default async function PartnersPage() {
  const [logos, types] = await Promise.all([getPartnerLogos(), getPartnerTypes()]);
  const channel = types.find((t) => t.slug === "channel") ?? types[0];
  return (
    <PageShell>
      <section className="grid gap-2.5 rounded-[18px] bg-accent-soft px-[clamp(20px,4vw,40px)] py-[clamp(26px,4vw,40px)]">
        <Eyebrow>Partners</Eyebrow>
        <h1 className="heading-bar text-accent">Grow with SGK</h1>
        <p className="max-w-[60ch] text-base text-muted">
          Bring buyers, bring land, or invest with us. Each path has its own team and a clear next step.
        </p>
      </section>

      <section aria-labelledby="logos-h" className="grid gap-3">
        <h2 id="logos-h" className="text-[18px]">
          Banks and partners we work with
        </h2>
        {/* SAMPLE: placeholder names until the real partner logos arrive. */}
        <ul role="list" className="grid grid-cols-3 gap-2.5 min-[760px]:grid-cols-6">
          {logos.map((l) => (
            <li
              key={l}
              className="grid min-h-[64px] place-items-center rounded-xl border border-dashed border-line bg-surface p-2 text-center text-[12.5px] font-semibold text-muted"
            >
              {l}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Ways to partner" className="grid gap-4 min-[860px]:grid-cols-3">
        <Card goldTop className="grid content-start gap-2.5">
          <h2 className="text-[19px]">Channel partners</h2>
          <p className="text-muted">Brokers and agents who bring buyers to SGK projects.</p>
          <ul className="grid list-disc gap-1 pl-5 text-[14px]">
            <li>Commission paid on every registered sale</li>
            <li>Site-visit support and marketing kits</li>
          </ul>
          {channel && (
            <ButtonLink href={`/partners/${channel.slug}`} className="mt-1 justify-self-start">
              Apply →
            </ButtonLink>
          )}
        </Card>
        <Card goldTop className="grid content-start gap-2.5">
          <h2 className="text-[19px]">Land owners</h2>
          <p className="text-muted">Own land near our corridors? Develop it with us through a joint development or joint venture.</p>
          <ButtonLink href="/opportunities/jd-jv" className="mt-1 justify-self-start">
            Submit land
          </ButtonLink>
        </Card>
        <Card goldTop className="grid content-start gap-2.5">
          <h2 className="text-[19px]">Investors</h2>
          <p className="text-muted">Invest in upcoming plotted projects with clear titles and quarterly updates.</p>
          <p className="text-[13.5px] text-muted">Sign in to see the investor deck.</p>
          <div className="mt-1 flex flex-wrap gap-2">
            <ButtonLink href="/login?next=/partners" variant="ghost" size="sm">
              Sign in
            </ButtonLink>
            <ButtonLink href="/opportunities/investment" size="sm">
              Talk to us
            </ButtonLink>
          </div>
        </Card>
      </section>

      <section aria-labelledby="types-h" className="grid gap-3">
        <h2 id="types-h" className="text-[18px]">
          Partner programmes
        </h2>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <ButtonLink key={t.slug} href={`/partners/${t.slug}`} variant="ghost" size="sm">
              {t.name}
              {t.comingSoon && <span className="text-[12px] font-normal text-muted"> · Coming soon</span>}
            </ButtonLink>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
