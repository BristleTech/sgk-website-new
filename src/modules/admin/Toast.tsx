"use client";

/**
 * The design's toast: a short message at the bottom of the screen after a
 * save (#toast in design.css). Errors also stay on the page next to the form.
 *   const toast = useToast();  toast.show("Saved.");  ...  {toast.node}
 */
import { useCallback, useEffect, useRef, useState } from "react";

export function useToast() {
  const [text, setText] = useState("");
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const show = useCallback((t: string) => {
    setText(t);
    setOn(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOn(false), 4200);
  }, []);

  const node = (
    <div id="toast" role="status" className={on ? "on" : undefined}>
      {text}
    </div>
  );
  return { show, node };
}
