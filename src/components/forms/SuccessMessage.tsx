/**
 * SUCCESS MESSAGE: green tick and text shown after a form is submitted.
 */

import type { ReactNode } from "react";

/** Green tick and message shown after a form is submitted. */
export function SuccessMessage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" className="grid justify-items-center gap-2.5 py-2.5 text-center">
      <div
        aria-hidden="true"
        className="grid size-16 place-items-center rounded-full bg-accent text-[26px] text-accent-ink motion-safe:animate-[pop_.45s_ease-out]"
      >
        ✓
      </div>
      <h3>{title}</h3>
      <div className="text-[13.5px] text-muted">{children}</div>
    </div>
  );
}
