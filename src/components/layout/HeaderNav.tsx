"use client";

/**
 * HEADER MENU AND BUTTONS
 *
 * Client Component because it reacts to clicks (opening dropdowns and the
 * phone menu) and needs the current address to highlight the active link.
 *
 * Two layouts:
 *   - 1240 px and wider: menu in a row, dropdowns open on hover or click.
 *   - narrower: a menu button (☰) opens a full-width panel below the header.
 * The menu items come from src/data/site.ts (settings.menu).
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { buttonClass } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";
import { useSignedIn } from "@/modules/auth/useSignedIn";
import type { NavItem, NavLink } from "@/types/content";

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
const hasChildren = (m: NavItem): m is { label: string; children: NavLink[] } => "children" in m;

const navLink =
  "whitespace-nowrap rounded-lg px-[9px] py-2 font-body text-sm font-medium leading-[1.6] text-fg no-underline transition-colors hover:bg-accent-soft hover:text-accent" +
  // Over the home banner (clear glass header): white text, white-tint hover.
  " group-data-[hero]/hdr:text-white group-data-[hero]/hdr:[text-shadow:0_1px_2px_rgba(0,0,0,.35)] group-data-[hero]/hdr:hover:bg-white/15 group-data-[hero]/hdr:hover:text-white";
const navLinkOn = "bg-accent-soft text-accent group-data-[hero]/hdr:bg-white/20 group-data-[hero]/hdr:text-white";
// "Sign in" outline and the menu button, turned white over the home banner.
const onHeroOutline = "group-data-[hero]/hdr:border-white/70 group-data-[hero]/hdr:text-white group-data-[hero]/hdr:hover:border-white group-data-[hero]/hdr:hover:bg-white group-data-[hero]/hdr:hover:text-accent";

/** Desktop menu with dropdowns, action buttons, and the mobile menu (below 1240 px). */
export function HeaderNav({ menu }: { menu: NavItem[] }) {
  // The current address, e.g. "/projects", to highlight the matching menu item.
  const path = usePathname();
  // Signed in? Only changes the "Sign in" button text; access is checked on the server.
  const signedIn = useSignedIn();
  // Which desktop dropdown is open (its position in the menu), or null for none.
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  // Whether the phone/tablet menu panel is open.
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Close the open dropdown on outside click or Escape.
  useEffect(() => {
    if (openDropdown === null) return;
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenDropdown(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openDropdown]);

  // Following a link closes the menus.
  const closeOnLink = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) {
      setOpenDropdown(null);
      setMobileOpen(false);
    }
  };

  return (
    <>
      {/* DESKTOP MENU (1240 px and wider). Plain links, or a button that opens a dropdown.
          A dropdown also opens on mouse hover and on keyboard focus (CSS group-hover / group-focus-within). */}
      <nav ref={navRef} aria-label="Main" onClick={closeOnLink} className="hidden items-center gap-1 nav:flex">
        {menu.map((m, i) => {
          if (!hasChildren(m)) {
            const on = isActive(path, m.href);
            return (
              <Link key={m.label} href={m.href} className={cn(navLink, on && navLinkOn)} aria-current={on ? "page" : undefined}>
                {m.label}
              </Link>
            );
          }
          const open = openDropdown === i;
          const on = m.children.some((c) => isActive(path, c.href));
          return (
            <div key={m.label} className="group relative">
              <button
                type="button"
                aria-expanded={open}
                aria-haspopup="true"
                onClick={() => setOpenDropdown(open ? null : i)}
                className={cn(navLink, "inline-flex items-center gap-1 border-0 bg-transparent", (on || open) && navLinkOn)}
              >
                {m.label}
                <span aria-hidden="true" className={cn("text-[11px] transition-transform", open && "rotate-180")}>
                  ▾
                </span>
              </button>
              <div
                className={cn(
                  "absolute left-0 top-full z-[60] min-w-[210px] gap-0.5 rounded-[10px] border border-line border-t-[3px] border-t-gold bg-surface p-1.5 shadow-card",
                  "group-focus-within:grid [@media(hover:hover)]:group-hover:grid",
                  open ? "grid" : "hidden",
                )}
              >
                {m.children.map((c) => {
                  const cOn = isActive(path, c.href);
                  return (
                    <Link
                      key={c.href}
                      href={c.href}
                      aria-current={cOn ? "page" : undefined}
                      className={cn(
                        "rounded-lg px-2.5 py-2 text-sm font-medium text-fg no-underline hover:bg-accent-soft hover:text-accent",
                        cOn && navLinkOn,
                      )}
                    >
                      {c.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* BUTTONS ON THE RIGHT: Sign in (desktop only), Book a visit and the theme toggle
          (hidden on small phones; they move into the menu panel), and the menu button (below 1240 px). */}
      <div className="flex items-center gap-2">
        {/* Signed in: "My dashboard" (/account sends staff on to /admin). */}
        <Link href={signedIn ? "/account" : "/login"} className={buttonClass("ghost", "sm", cn("max-nav:hidden", onHeroOutline))}>
          {signedIn ? "My dashboard" : "Sign in"}
        </Link>
        <Link href="/visit" className={buttonClass("primary", "sm", "max-[520px]:hidden")}>
          Book a visit
        </Link>
        <IconButton
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((v) => !v)}
          className={cn("nav:hidden", onHeroOutline)}
        >
          <span aria-hidden="true">{mobileOpen ? "✕" : "☰"}</span>
        </IconButton>
      </div>

      {/* PHONE AND TABLET MENU PANEL, shown under the header when the menu button is pressed.
          Groups with sub-pages use <details>, which opens and closes without extra code. */}
      {mobileOpen && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          onClick={closeOnLink}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--hdr-h))] overflow-y-auto border-t border-line bg-surface pb-3.5 pt-2 shadow-card nav:hidden"
        >
          <div className="mx-auto max-w-header px-4">
            {menu.map((m) =>
              hasChildren(m) ? (
                <details key={m.label} className="group/m border-b border-line" open={m.children.some((c) => isActive(path, c.href))}>
                  <summary className="summary-plain flex cursor-pointer items-center justify-between px-1 py-2.5 font-medium text-fg">
                    {m.label}
                    <span aria-hidden="true" className="text-xs text-muted transition-transform group-open/m:rotate-180">
                      ▾
                    </span>
                  </summary>
                  {m.children.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      className={cn(
                        "block py-2 pl-[18px] pr-1 text-muted no-underline last:pb-3",
                        isActive(path, c.href) && "font-semibold text-accent",
                      )}
                    >
                      {c.label}
                    </Link>
                  ))}
                </details>
              ) : (
                <Link
                  key={m.label}
                  href={m.href}
                  className={cn(
                    "block border-b border-line px-1 py-2.5 font-medium text-fg no-underline",
                    isActive(path, m.href) && "font-semibold text-accent",
                  )}
                >
                  {m.label}
                </Link>
              ),
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Link href={signedIn ? "/account" : "/login"} className={buttonClass("ghost", "sm")}>
                {signedIn ? "My dashboard" : "Sign in"}
              </Link>
              <Link href="/visit" className={buttonClass("primary", "sm")}>
                Book a visit
              </Link>
            </div>
          </div>
        </nav>
      )}
    </>
  );
}
