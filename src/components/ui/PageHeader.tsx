/**
 * PAGE HEADER: the green page title with the gold bar under it, and an
 * optional intro line ("lede") or other content below.
 */

import type { ReactNode } from "react";

export function PageHeader({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <div className="grid gap-2.5">
      <h1 className="heading-bar text-accent">{title}</h1>
      {lede && <p className="max-w-[65ch] text-base text-muted">{lede}</p>}
      {children}
    </div>
  );
}
