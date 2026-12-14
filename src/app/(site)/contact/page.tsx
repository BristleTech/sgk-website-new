/**
 * CONTACT  (/contact)
 * Branch cards with a map, and a "Send us a message" demo form.
 */
import type { Metadata } from "next";
import { BranchCards } from "@/components/contact/BranchCards";
import { DemoEnquiryForm } from "@/components/forms/DemoEnquiryForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { getBranches } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Visit, call or message any SGK branch: Hoskote, Chittoor, Tirupati, Vellore, Arcot, Chennai and Hyderabad.",
};

export default async function ContactPage() {
  const branches = await getBranches();
  return (
    <PageShell>
      <PageHeader title="Contact" lede={`Visit, call or message any of our ${branches.length} branches. Tap a branch to see it on the map.`} />
      <BranchCards branches={branches} />
      <Card className="max-w-[820px] p-[clamp(18px,3vw,26px)]">
        <DemoEnquiryForm
          heading={<h2>Send us a message</h2>}
          twoColumns
          fields={[
            {
              name: "name",
              label: "Name",
              required: true,
              autoComplete: "name",
              error: "Enter your name and a 10-digit phone number.",
            },
            {
              name: "phone",
              label: "Phone",
              type: "tel",
              required: true,
              autoComplete: "tel-national",
              error: "Enter your name and a 10-digit phone number.",
            },
            {
              name: "email",
              label: "Email",
              type: "email",
              autoComplete: "email",
              wide: true,
            },
            { name: "message", label: "Message", type: "textarea" },
          ]}
          submitLabel="Send"
          successText="On the live site our team would reply within one working day."
        />
      </Card>
    </PageShell>
  );
}
