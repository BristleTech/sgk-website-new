"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { IconButton } from "./IconButton";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };

/**
 * Modal built on the native <dialog>: focus is kept inside, Escape closes it,
 * and focus returns to the button that opened it. Bottom sheet on phones.
 */
export function Dialog({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 mt-auto max-h-[88vh] w-full max-w-none overflow-auto rounded-t-[18px] bg-surface p-0 text-fg backdrop:bg-[rgba(10,14,9,.5)] sm:m-auto sm:w-[min(100%,460px)] sm:rounded-[18px] open:motion-safe:animate-[sheet-up_.25s_ease-out]"
    >
      <div className="grid gap-3.5 px-[18px] pb-[calc(22px+env(safe-area-inset-bottom,0px))] pt-[22px] sm:p-6">
        <div className="flex items-center justify-between gap-2.5">
          <h3>{title}</h3>
          <IconButton aria-label="Close" onClick={onClose}>
            <span aria-hidden="true">✕</span>
          </IconButton>
        </div>
        {open && children}
      </div>
    </dialog>
  );
}
