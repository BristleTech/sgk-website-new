/**
 * SITE CHROME: the public website's frame: skip link, header, main area,
 * footer and floating contact buttons. Used by the (site) layout and by the
 * 404 page. The staff area (/admin) has its own frame instead.
 */
import type { ReactNode } from "react";
import { getSiteSettings } from "@/lib/content";
import { FloatingContact } from "./FloatingContact";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export async function SiteChrome({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[100] rounded-lg bg-accent px-4 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader settings={settings} />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <FloatingContact phone={settings.phone} whatsapp={settings.whatsapp} />
    </>
  );
}
