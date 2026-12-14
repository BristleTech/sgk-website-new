"use client";

/** Staff menu. Highlights the current page; shows "view" or "status" when the role can't edit a module. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type NavItem = { href: string; label: string; level: "view" | "status" | "edit" };

export function AdminNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto pb-1 min-[900px]:grid min-[900px]:overflow-visible">
      {items.map((it) => {
        const on = it.href === "/admin" ? path === "/admin" : path === it.href || path.startsWith(it.href + "/");
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "rounded-lg px-2.5 py-[7px] text-[14px] whitespace-nowrap text-fg no-underline",
              on ? "bg-admin-soft font-semibold text-admin" : "hover:bg-admin-soft/60",
            )}
          >
            {it.label}
            {it.level !== "edit" && <span className="ml-1.5 text-[11px] font-medium text-muted">{it.level}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
