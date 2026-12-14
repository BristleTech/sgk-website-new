/**
 * FAQ  (/faq)
 * Every question, with search and category chips, plus a "Still have a question?" form.
 * Also outputs FAQPage structured data so search engines can show the answers.
 */
import type { Metadata } from "next";
import { DemoEnquiryForm } from "@/components/forms/DemoEnquiryForm";
import { FaqExplorer } from "@/components/faq/FaqExplorer";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { getFaqs } from "@/lib/content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to what buyers ask most about buying land with SGK: approvals, loans, NRI purchases and site visits.",
};

export default async function FaqPage() {
  const faqs = await getFaqs();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PageHeader title="Frequently asked questions" lede="Answers to what buyers ask most about buying land with SGK." />
      <FaqExplorer faqs={faqs} />
      <Card goldTop className="max-w-[640px] p-[clamp(18px,3vw,26px)]">
        <DemoEnquiryForm
          heading={<h2>Still have a question?</h2>}
          intro={<p className="text-[13.5px] text-muted">Leave your number and we&apos;ll call you back with an answer.</p>}
          fields={[
            {
              name: "name",
              label: "Name",
              required: true,
              autoComplete: "name",
            },
            {
              name: "mobile",
              label: "Mobile",
              type: "tel",
              required: true,
              autoComplete: "tel-national",
              error: "Enter your name and a 10-digit mobile number.",
            },
            {
              name: "question",
              label: "Your question",
              type: "textarea",
              required: true,
              error: "Type your question.",
            },
          ]}
          submitLabel="Request callback"
          successText="On the live site our team would call you back with an answer."
        />
      </Card>
    </PageShell>
  );
}
