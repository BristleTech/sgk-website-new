"use client";

/**
 * FLOATING CONTACT BUTTONS: the round gold (callback) and green (WhatsApp)
 * buttons fixed at the bottom-right corner of every page.
 * Client Component: the callback button opens a pop-up form.
 */

import { usePathname } from "next/navigation";
import { useState } from "react";
import { CallbackForm } from "@/components/forms/CallbackForm";
import { Dialog } from "@/components/ui/Dialog";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { whatsappLink } from "@/lib/format";

// 54 px buttons; 46 px on phones so they cover less of the page.
const fab = "grid size-[54px] max-[760px]:size-[46px] place-items-center rounded-full border-0 shadow-card no-underline transition-transform hover:-translate-y-0.5 active:scale-95";

/** Opening WhatsApp message, naming the page being viewed. */
function message(path: string, title = ""): string {
  const page = (title.split(/\s[|·–-]\s/)[0] ?? "").trim();
  if (path === "/" || !page) return "Hi SGK, I'm on your website and would like to know more about your projects.";
  return `Hi SGK, I'm looking at "${page}" on your website and have a question.`;
}

/** Round callback and WhatsApp buttons, fixed at the bottom right of every page. */
export function FloatingContact({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <>
      <div data-floaters className="fixed bottom-[calc(16px+env(safe-area-inset-bottom,0px))] right-[calc(16px+env(safe-area-inset-right,0px))] z-40 grid justify-items-end gap-2.5 max-[760px]:bottom-[calc(12px+env(safe-area-inset-bottom,0px))] max-[760px]:right-[calc(12px+env(safe-area-inset-right,0px))] max-[760px]:gap-2">
        <button type="button" className={`${fab} bg-gold text-gold-ink`} aria-label="Request a callback" onClick={() => setOpen(true)}>
          <PhoneIcon className="size-[26px] max-[760px]:size-[22px]" />
        </button>
        <a
          className={`${fab} bg-whatsapp text-white`}
          href={whatsappLink(whatsapp, message(path))}
          // Name the page by its title (e.g. the project's name) at the moment of the click.
          onClick={(e) => {
            e.currentTarget.href = whatsappLink(whatsapp, message(path, document.title));
          }}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
        >
          <WhatsAppIcon className="size-[26px] max-[760px]:size-[22px]" />
        </a>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Request a callback">
        <CallbackForm phone={phone} withTime onDone={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
