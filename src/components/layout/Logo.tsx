/**
 * LOGO: the full-colour SGK logo as a link to the home page.
 * "header" variant: sits straight on the header (the logo PNG is transparent).
 *   Over the home banner it swaps to a light version (dark lettering turned
 *   white) so it reads on the photo without a box behind it.
 * "card" variant: always on a white card (footer).
 */

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { SiteSettings } from "@/types/content";

// Light version of the standard logo, for dark photos. Made from logo-full.png
// (dark green text -> white, mid greens lightened, red and gold unchanged).
// Only used while the site uses that standard logo; a different logo set in
// admin is shown as-is everywhere.
const STANDARD_LOGO = "/img/logo-full.png";
const LIGHT_LOGO = "/img/logo-full-light.png";

const headerSize = "h-[88px] w-auto max-[520px]:h-[62px] [@media(max-height:500px)_and_(orientation:landscape)]:h-[54px]";

/** Full-colour logo. "header" sits flush in the header; "card" puts it on a white card (footer). */
export function Logo({ settings, variant, priority }: { settings: SiteSettings; variant: "header" | "card"; priority?: boolean }) {
  const { logo, brand } = settings;
  const hasLight = variant === "header" && logo.src === STANDARD_LOGO;
  return (
    <Link
      href="/"
      aria-label={`${brand} home`}
      className={cn(
        "inline-block shrink-0 leading-none",
        variant === "header" && "mr-auto transition-opacity hover:opacity-[.88]",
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
        className={cn(
          "block h-auto",
          variant === "header" ? headerSize : "w-[200px]",
          // Over the home banner: hide the standard logo and show the light one.
          hasLight && "group-data-[hero]/hdr:hidden",
          // A different logo with no light version: a soft glow helps it on the photo.
          variant === "header" && !hasLight && "group-data-[hero]/hdr:drop-shadow-[0_0_10px_rgba(255,255,255,.55)]",
        )}
      />
      {hasLight && (
        <Image
          src={LIGHT_LOGO}
          alt={logo.alt}
          width={logo.width}
          height={logo.height}
          priority={priority}
          sizes="124px"
          className={cn("hidden h-auto drop-shadow-[0_2px_8px_rgba(0,0,0,.35)] group-data-[hero]/hdr:block", headerSize)}
        />
      )}
    </Link>
  );
}
