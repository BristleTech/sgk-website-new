/**
 * BREADCRUMBS: the small "Projects / Timmiri Township / Layout" trail above a
 * page title. The last item is the current page, so it is plain text.
 */

import Link from "next/link";
import { Fragment } from "react";
import { cn } from "@/lib/cn";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, onDark, className }: { items: Crumb[]; onDark?: boolean; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex flex-wrap gap-1.5 text-[13px]", onDark ? "text-[#dfe6d6]" : "text-muted", className)}>
      {items.map((c, i) => (
        <Fragment key={c.label}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.href ? (
            <Link href={c.href} className={onDark ? "text-[#dfe6d6]" : "text-muted"}>
              {c.label}
            </Link>
          ) : (
            <span aria-current="page">{c.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
