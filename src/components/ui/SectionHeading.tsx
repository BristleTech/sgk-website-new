/**
 * SECTION HEADING: an <h2> with the short gold bar under it.
 * Can also show a link on the right ("See all projects") or other content
 * such as carousel arrows.
 */

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  children: ReactNode;
  id?: string;
  /** Optional link on the right, e.g. "See all projects". */
  action?: { label: string; href: string };
  /** Extra content on the right instead of a link (carousel arrows). */
  aside?: ReactNode;
  /** White heading and gold link, for the deep green bands. */
  onDark?: boolean;
  /** Draws the short gold bar under the heading. */
  bar?: boolean;
};

export function SectionHeading({ children, id, action, aside, onDark, bar = true }: Props) {
  const heading = (
    <h2 id={id} className={cn(bar && "heading-bar", onDark && "text-white")}>
      {children}
    </h2>
  );
  if (!action && !aside) return heading;
  return (
    <div className="flex flex-wrap items-end justify-between gap-2.5">
      {heading}
      {action && (
        <Link href={action.href} className={cn(onDark ? "font-semibold text-gold-2" : "text-accent")}>
          {action.label}
        </Link>
      )}
      {aside}
    </div>
  );
}
