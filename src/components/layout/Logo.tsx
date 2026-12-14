/**
 * LOGO: the full-colour SGK logo as a link to the home page.
 * "header" variant: no card in light mode, a white card in dark mode so the
 * logo colours stay correct. "card" variant: always on a white card (footer).
 */

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { SiteSettings } from "@/types/content";

/** Full-colour logo. "header" sits flush in the white header; "card" puts it on a white card (footer). */
export function Logo({ settings, variant, priority }: { settings: SiteSettings; variant: "header" | "card"; priority?: boolean }) {
  const { logo, brand } = settings;
  return (
    <Link
      href="/"
      aria-label={`${brand} home`}
      className={cn(
        "inline-block shrink-0 leading-none",
        variant === "header" &&
          "mr-auto rounded-[10px] transition-opacity hover:opacity-[.88] dark:bg-white dark:px-2.5 dark:py-1",
        variant === "card" &&
          "w-max rounded-[14px] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(0,0,0,.12)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(0,0,0,.18)]",
      )}
    >
      <Image
        src={logo.src}
        alt={logo.alt}
        width={logo.width}
        height={logo.height}
        priority={priority}
        sizes={variant === "header" ? "124px" : "200px"}
        className={cn("block h-auto", variant === "header" ? "h-[88px] w-auto max-[520px]:h-[62px]" : "w-[200px]")}
      />
    </Link>
  );
}
