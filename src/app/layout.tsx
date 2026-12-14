/**
 * ROOT LAYOUT: the frame around every page.
 *
 * It loads the four Google fonts (served from this site by next/font, no
 * request to Google at runtime), sets the page title and description and the
 * light/dark theme. The header and footer come from src/app/(site)/layout.tsx
 * (public pages); the staff area has its own frame in src/app/admin/layout.tsx.
 */

import type { Metadata, Viewport } from "next";
import { Dancing_Script, Inter, JetBrains_Mono, Sora } from "next/font/google";
import type { ReactNode } from "react";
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${sora.variable} ${inter.variable} ${mono.variable} ${script.variable}`}>
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
