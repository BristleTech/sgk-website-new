/**
 * CARD: the white rounded panel used all over the site.
 * goldTop adds the 3 px gold line along the top edge.
 */

import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/cn";

type Props<T extends ElementType> = { as?: T; goldTop?: boolean } & ComponentPropsWithoutRef<T>;

/** White rounded panel with a thin border (design ".card"). goldTop adds the 3 px gold top edge. */
export function Card<T extends ElementType = "div">({ as, goldTop, className, ...rest }: Props<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag
      className={cn(
        "min-w-0 rounded-card border border-line bg-surface p-[18px] text-fg",
        goldTop && "border-t-[3px] border-t-gold",
        className,
      )}
      {...rest}
    />
  );
}
