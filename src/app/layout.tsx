/**
 * ROOT LAYOUT: the frame around every page.
 *
 * It loads the four Google fonts (served from this site by next/font, no
 * request to Google at runtime), sets the page title and description, and
 * places the same header, footer and floating contact buttons on every page.
 * Each page's own content is rendered where {children} is.
 */

import type { Metadata, Viewport } from "next";
import { Dancing_Script, Inter, JetBrains_Mono, Sora } from "next/font/google";
import type { ReactNode } from "react";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { getSiteSettings } from "@/lib/content";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const sora = Sora({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-sora", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains-mono", display: "swap" });
const script = Dancing_Script({ subsets: ["latin"], weight: ["600"], variable: "--font-dancing-script", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${s.brand} | ${s.logoTagline}`, template: `%s | ${s.brand}` },
    description: s.tagline,
    applicationName: s.brand,
    icons: { icon: "/img/favicon.png", apple: "/img/favicon.png" },
    openGraph: { type: "website", siteName: s.brand, locale: "en_IN", images: ["/img/hero-aerial.jpg"] },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a201b" },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${sora.variable} ${inter.variable} ${mono.variable} ${script.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body>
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
      </body>
    </html>
  );
}
