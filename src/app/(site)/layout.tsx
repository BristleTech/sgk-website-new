/**
 * PUBLIC WEBSITE LAYOUT: every page in the (site) folder gets the header,
 * footer and floating buttons. "(site)" is a route group: it does not appear
 * in the URL (src/app/(site)/faq/page.tsx is /faq).
 */
import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
