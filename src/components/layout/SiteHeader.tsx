/**
 * SITE HEADER: the white bar at the top of every page.
 * Sticky (stays visible while scrolling). Holds the logo on the left and the
 * menu and buttons on the right. The interactive part is in HeaderNav.
 */

import { Container } from "@/components/ui/Container";
import type { SiteSettings } from "@/types/content";
import { HeaderNav } from "./HeaderNav";
import { Logo } from "./Logo";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface text-fg shadow-[0_2px_10px_rgba(0,0,0,.05)]">
      <Container wide className="relative flex min-h-[96px] items-center gap-3 max-[520px]:min-h-[74px] max-[520px]:gap-2">
        <Logo settings={settings} variant="header" priority />
        <HeaderNav menu={settings.menu} />
      </Container>
    </header>
  );
}
