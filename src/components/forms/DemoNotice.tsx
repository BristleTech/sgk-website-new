/**
 * DEMO NOTICE: the dashed gold box on a form that is still a demo (today only
 * the careers application). It tells visitors that nothing they type is sent
 * or saved.
 */

import { cn } from "@/lib/cn";

/**
 * Shown on demo forms that send nothing (today only the careers application).
 * Remove it (and the demo success text) when submissions are saved for real.
 */
export function DemoNotice({ className }: { className?: string }) {
  return (
    <p
      role="note"
      className={cn(
        "flex items-start gap-2 rounded-[10px] border border-dashed border-lock bg-lock-soft px-3 py-2 text-[13px] leading-snug text-fg",
        className,
      )}
    >
      <span aria-hidden="true" className="font-bold text-lock">
        !
      </span>
      <span>
        <b className="text-lock">Demo form.</b> This website is not connected yet, so nothing you enter here is sent or saved.
      </span>
    </p>
  );
}
