/**
 * CONTAINER: centres content in a column, 1200 px wide at most
 * (1360 px with "wide", used by the header), with 16 px space at the sides.
 */

import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/cn";

type Props<T extends ElementType> = { as?: T; wide?: boolean } & ComponentPropsWithoutRef<T>;

/** Centred page column: 1200 px (or 1360 px for the header) with 16 px side padding. */
export function Container<T extends ElementType = "div">({ as, wide, className, ...rest }: Props<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag
      className={cn(
        "mx-auto w-full px-[max(16px,env(safe-area-inset-left,0px))]",
        wide ? "max-w-header" : "max-w-site",
        className,
      )}
      {...rest}
    />
  );
}
