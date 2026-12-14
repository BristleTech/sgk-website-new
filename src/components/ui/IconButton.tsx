/**
 * ICON BUTTON: small square button that shows only an icon (☰, ◐, arrows).
 * aria-label is required, so screen readers can say what the button does.
 */

import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

/** Square 38 px icon button. Always pass an aria-label. */
export function IconButton({
  className,
  onDark,
  type = "button",
  ...rest
}: ComponentPropsWithoutRef<"button"> & { "aria-label": string; onDark?: boolean }) {
  return (
    <button
      type={type}
      className={cn(
        "grid size-[38px] place-items-center rounded-[10px] border bg-transparent transition-[transform,background-color,border-color,color] duration-150 active:scale-[.93]",
        onDark
          ? "border-white/45 text-white hover:border-white hover:bg-white/15"
          : "border-line text-fg hover:border-accent hover:bg-accent-soft hover:text-accent",
        className,
      )}
      {...rest}
    />
  );
}
