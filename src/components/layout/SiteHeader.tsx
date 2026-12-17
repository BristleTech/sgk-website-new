/**
 * SITE HEADER: the frosted-glass bar at the top of every page.
 * Sticky (stays visible while scrolling). Holds the logo on the left and the
 * menu and buttons on the right. The glass look (clear over the home banner,
 * frosted white elsewhere) is in GlassHeader; the interactive menu in HeaderNav.
 */

import { Container } from "@/components/ui/Container";
import type { SiteSettings } from "@/types/content";
import { GlassHeader } from "./GlassHeader";
import { HeaderNav } from "./HeaderNav";
import { Logo } from "./Logo";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <GlassHeader>
      <Container wide className="relative flex min-h-[96px] items-center gap-3 max-[520px]:min-h-[74px] max-[520px]:gap-2 [@media(max-height:500px)_and_(orientation:landscape)]:min-h-[64px]">
        <Logo settings={settings} variant="header" priority />
        <HeaderNav menu={settings.menu} />
      </Container>
    </GlassHeader>
  );
}
