/**
 * FAQ: questions that open and close when clicked.
 * FaqList  - the list itself (reused on the full FAQ page later).
 * FaqPreview - the home page card with three questions and an "All FAQs" link.
 * Uses the browser's <details>/<summary>, so it works without JavaScript.
 */

import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Faq } from "@/types/content";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div>
      {faqs.map((f) => (
        <details key={f.q} className="group border-b border-line py-3">
          <summary className="summary-plain flex cursor-pointer justify-between gap-2.5 font-semibold after:font-bold after:text-accent after:content-['+'] group-open:after:content-['−']">
            {f.q}
          </summary>
          <p className="mt-2 text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqPreview({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="min-w-0 rounded-card border border-line bg-surface p-[18px]">
      <div className="mb-1.5">
        <SectionHeading id="faq-h" bar={false} action={{ label: "All FAQs", href: "/faq" }}>
          Questions buyers ask
        </SectionHeading>
      </div>
      <FaqList faqs={faqs} />
    </div>
  );
}
