"use client";

/**
 * The design's dialog: a dark scrim with a card (".scrim > .sheet"). Escape or the ✕ closes it.
 * Focus moves to the first field once, when it opens. Callers often pass a new
 * onClose on every render (an inline arrow), so the open/close effect must not
 * depend on it, or every keystroke would send the cursor back to the first field.
 */
import { useEffect, useRef, type ReactNode } from "react";

export function Sheet({ title, onClose, children, wide, onSubmit }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; onSubmit?: () => void }) {
  const ref = useRef<HTMLFormElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input,select,textarea,button:not(.icon-btn)")?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      back?.focus();
    };
  }, []);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        ref={ref}
        className={`sheet${wide ? " wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.();
        }}
      >
        <div className="sheet-h">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </form>
    </div>
  );
}
