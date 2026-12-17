"use client";

/**
 * AFTER AN ENQUIRY: "Taking you to WhatsApp in 2 seconds…", then opens the
 * company's WhatsApp chat with the message filled in (the visitor presses
 * Send). "Continue on WhatsApp" is the fallback if the browser blocks the
 * redirect; "Stay on this page" cancels it.
 */
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";

export function WhatsAppRedirect({ url, delaySecs }: { url: string; delaySecs: number }) {
  const [left, setLeft] = useState(delaySecs);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    if (cancelled) return;
    if (left <= 0) {
      window.location.assign(url);
      return;
    }
    const t = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left, cancelled, url]);

  return (
    <div className="grid justify-items-center gap-2 text-center">
      <p role="status" className="text-[13.5px] text-muted">
        {cancelled ? "You can message us on WhatsApp any time." : left > 0 ? `Taking you to WhatsApp in ${left} second${left === 1 ? "" : "s"}…` : "Opening WhatsApp…"}
      </p>
      <a href={url} className={buttonClass("primary", "md", "bg-whatsapp border-whatsapp text-white")}>
        <WhatsAppIcon className="size-[18px]" /> Continue on WhatsApp
      </a>
      {!cancelled && left > 0 && (
        <button type="button" onClick={() => setCancelled(true)} className="text-[13px] text-muted underline">
          Stay on this page
        </button>
      )}
    </div>
  );
}
