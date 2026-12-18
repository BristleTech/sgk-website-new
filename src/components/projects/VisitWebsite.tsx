"use client";

/**
 * VISIT WEBSITE: opens the project's own website in a new tab.
 * A project with no website yet still shows the button; a click then says
 * "Website coming soon" for a few seconds instead of going anywhere.
 */

import { useEffect, useState } from "react";

export function VisitWebsite({ href, className }: { href: string; className: string }) {
  const [soon, setSoon] = useState(false);
  useEffect(() => {
    if (!soon) return;
    const t = setTimeout(() => setSoon(false), 3000);
    return () => clearTimeout(t);
  }, [soon]);

  if (href)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        Visit website <span aria-hidden="true">↗</span>
      </a>
    );
  return (
    <button type="button" className={className} onClick={() => setSoon(true)} aria-live="polite">
      {soon ? "Website coming soon" : "Visit website"}
    </button>
  );
}
