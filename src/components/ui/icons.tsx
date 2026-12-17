/**
 * ICONS: small SVG icons copied from the design (social media, WhatsApp,
 * phone and the stats-card icons). They take the text colour (currentColor).
 */

import type { SVGProps } from "react";
import type { SocialName, StatIcon as StatIconName } from "@/types/content";

type IconProps = SVGProps<SVGSVGElement>;

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Line-style social icons from the design footer. */
export function SocialIcon({ name, ...props }: { name: SocialName } & IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" {...line} {...props}>
      {name === "Facebook" && <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />}
      {name === "Instagram" && (
        <>
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.5 6.5h.01" />
        </>
      )}
      {name === "YouTube" && (
        <>
          <path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </>
      )}
      {name === "LinkedIn" && (
        <>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </>
      )}
      {name === "WhatsApp" && (
        <>
          <path d="M3 21l1.65-4.6A9 9 0 1 1 7.7 19.4z" />
          <path d="M9 8.6c0 3.4 2.9 6.4 6.4 6.4l1.1-1.6-2-1-1 .9c-1-.4-2.4-1.8-2.8-2.8l.9-1-1-2z" />
        </>
      )}
      {name === "X" && (
        <>
          <path d="M4 4h4.5L20 20h-4.5z" />
          <path d="M20 4l-6.8 7.4M4 20l6.8-7.4" />
        </>
      )}
      {name === "Threads" && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.9 7.9" />
        </>
      )}
      {name === "Telegram" && (
        <>
          <path d="M21.5 3.5 2.5 11l6.5 2.2 2.3 6.8 3.4-4.4 5.3 3.9z" />
          <path d="m9 13.2 8.5-6.2" />
        </>
      )}
      {name === "Pinterest" && (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M11.2 21.8 13 13.5" />
          <path d="M9.3 14.8a4.3 4.3 0 0 1-1-3.4 4.1 4.1 0 0 1 4.4-3.6c2.3.2 3.8 2 3.5 4.3-.3 2.2-1.8 3.7-3.5 3.5-1-.1-1.6-.9-1.4-1.9l.7-2.6" />
        </>
      )}
    </svg>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z" />
    </svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...props}>
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}

/** Icons on the stats cards. */
export function StatIcon({ name, ...props }: { name: StatIconName } & IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" {...props}>
      {name === "plot" && (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1" />
          <rect x="13" y="3" width="8" height="8" rx="1" />
          <rect x="3" y="13" width="8" height="8" rx="1" />
          <path d="M13 17h8M17 13v8" />
        </>
      )}
      {name === "area" && (
        <>
          <path d="M2 19 9 7l4 6 3-4 6 10Z" />
          <circle cx="17" cy="5" r="2" />
        </>
      )}
      {name === "family" && (
        <>
          <path d="M3 11 12 4l9 7" />
          <path d="M5 10v10h14V10" />
          <path d="M10 20v-5h4v5" />
        </>
      )}
      {name === "project" && (
        <>
          <path d="M5 21V4" />
          <path d="M5 4h12l-2.5 4L17 12H5" />
        </>
      )}
    </svg>
  );
}
