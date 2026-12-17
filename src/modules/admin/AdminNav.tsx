"use client";

/**
 * Staff menu (design: the sidebar nav). Highlights the current module, shows a
 * badge for new items, and "view" or "status" when the role can't edit.
 * Plots and Pricing share a page (?view=pricing); Media and Documents are tabs
 * of the project editor (?tab=media / ?tab=documents).
 */
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { Module } from "@/modules/auth/permissions";

export type NavItem = { module: Module; href: string; label: string; level: "view" | "status" | "edit"; badge?: number; soon?: boolean };

function isOn(module: Module, path: string, view: string | null, tab: string | null): boolean {
  const inProject = /^\/admin\/projects\/[^/]+$/.test(path);
  const inPlots = /^\/admin\/projects\/[^/]+\/plots$/.test(path);
  switch (module) {
    case "dash":
      return path === "/admin";
    case "projects":
      return path === "/admin/projects" || (inProject && tab !== "media" && tab !== "documents");
    case "plots":
      return inPlots && view !== "pricing";
    case "pricing":
      return inPlots && view === "pricing";
    case "media":
    case "documents":
      return inProject && tab === module;
    case "studio":
      return /^\/admin\/projects\/[^/]+\/3d$/.test(path);
    case "areaRates":
      return path.startsWith("/admin/area-rates");
    default:
      return path === `/admin/${module}` || path.startsWith(`/admin/${module}/`);
  }
}

export function AdminNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  const q = useSearchParams();
  const view = q.get("view");
  const tab = q.get("tab");
  return (
    <nav aria-label="Admin">
      {items.map((it) => {
        const on = isOn(it.module, path, view, tab);
        return (
          <Link
            key={it.module}
            href={it.href}
            className={[on && "on", it.soon && "soon"].filter(Boolean).join(" ") || undefined}
            aria-current={on ? "page" : undefined}
            title={it.soon ? "Coming soon: locked until it opens on the website" : undefined}
          >
            {it.label}
            {it.soon && <span aria-label=" (coming soon)"> 🔒</span>}
            {!!it.badge && (
              <>
                {" "}
                <span className="badge" title="New items waiting">
                  {it.badge}
                </span>
              </>
            )}
            {it.level !== "edit" && (
              <>
                {" "}
                <span className="ro">{it.level === "status" ? "status" : "view"}</span>
              </>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
