"use client";

/**
 * "Reply on WhatsApp" (CRM: edit). Opens WhatsApp with the lead's number and a
 * prefilled message in a new tab, and adds a note to the lead saying who
 * opened it and when. The note can't tell whether the message was sent:
 * wa.me links only open the chat.
 */
import { useRouter } from "next/navigation";
import { WhatsAppIcon } from "@/components/ui/icons";
import { logWhatsAppReply } from "./actions";

export function ReplyOnWhatsApp({ id, href, compact, refresh }: { id: number; href: string; compact?: boolean; refresh?: boolean }) {
  const router = useRouter();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        void logWhatsAppReply(id).then((r) => r.ok && refresh && router.refresh());
      }}
      className="btn sm"
      style={{ background: "#1f9d55", borderColor: "#1f9d55", color: "#fff", display: "inline-flex", alignItems: "center", gap: 6, width: "max-content", ...(compact ? { fontSize: 12.5 } : {}) }}
    >
      <WhatsAppIcon className="size-4" />
      {compact ? "Reply" : "Reply on WhatsApp"}
      <span className="sr-only"> to this lead (opens in a new tab)</span>
    </a>
  );
}
