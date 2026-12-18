/**
 * SITE FOOTER: deep green block at the bottom of every page.
 * Columns: logo, tagline and social icons | Quick links | Buyer support | office address.
 * Links and contact details come from src/data/site.ts.
 */

import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SocialIcon } from "@/components/ui/icons";
import { telLink } from "@/lib/format";
import type { SiteSettings } from "@/types/content";
import { Logo } from "./Logo";

const heading = "mb-2.5 font-body text-xs font-semibold uppercase leading-none tracking-[.08em] text-gold-2";
const link = "block py-[3px] text-sm text-[#e6eee0] no-underline transition-colors hover:text-gold-2";
const label = "block text-xs text-[#e6eee0]/70";

/** Adds a ready-made opening message to a wa.me link that has none. */
function withWhatsAppText(url: string): string {
  if (!/^https:\/\/wa\.me\//.test(url) || /[?&]text=/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}text=${encodeURIComponent("Hi SGK, I'd like to know more about your projects.")}`;
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  // On phones, extra space at the bottom so the floating buttons never cover the last lines.
  return (
    <footer className="mt-5 border-t-[3px] border-gold bg-brand-deep pb-7 pt-9 text-[#e6eee0] max-[760px]:pb-[calc(120px+env(safe-area-inset-bottom,0px))]">
      <Container>
        <div className="grid grid-cols-2 gap-6 min-[860px]:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div className="col-span-full min-[860px]:col-span-1">
            <Logo settings={settings} variant="card" />
            <p className="mt-3.5 text-[13.5px] text-[#e6eee0]/70">{settings.tagline}</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Social media">
              {settings.social
                .filter((s) => s.enabled && s.url.trim())
                .map((s) => (
                  <li key={s.name}>
                    <a
                      href={s.name === "WhatsApp" ? withWhatsAppText(s.url) : s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${settings.brand} on ${s.name}`}
                      title={s.name}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/25 text-[#e6eee0] transition-[background-color,border-color,color,transform] hover:border-gold-2 hover:bg-white/10 hover:text-gold-2 active:scale-[.92]"
                    >
                      <SocialIcon name={s.name} />
                    </a>
                  </li>
                ))}
            </ul>
          </div>

          {settings.footerColumns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className={heading}>{col.title}</h2>
              {col.links.map((l) => (
                <Link key={l.label} href={l.href} className={link}>
                  {l.label}
                </Link>
              ))}
            </nav>
          ))}

          <div>
            <h2 className={heading}>{settings.office.name}</h2>
            <address className="grid gap-2 text-sm not-italic">
              <p>{settings.office.address}</p>
              <p>
                <span className={label}>Phone</span>
                <a href={telLink(settings.phone)} className="text-[#e6eee0] tabular-nums no-underline hover:text-gold-2">
                  {settings.phone}
                </a>
              </p>
              <p>
                <span className={label}>Email</span>
                <a href={`mailto:${settings.email}`} className="break-all text-[#e6eee0] no-underline hover:text-gold-2">
                  {settings.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-between gap-2.5 border-t border-white/15 pt-4 text-[13px] text-[#e6eee0]/75 sm:pr-16">
          <span>
            © {year} {settings.brand}
          </span>
          <span>
            <Link href="/privacy" className="text-[#e6eee0]/85">
              Privacy
            </Link>
            {" · "}
            <Link href="/terms" className="text-[#e6eee0]/85">
              Terms
            </Link>
            {" · "}
            <Link href="/rera-disclaimer" className="text-[#e6eee0]/85">
              RERA disclaimer
            </Link>
          </span>
        </div>
      </Container>
    </footer>
  );
}
