/**
 * OPPORTUNITIES  (/opportunities/jd-jv and /opportunities/investment)
 * Green info panel with the key points, and a demo enquiry form.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoEnquiryForm, type DemoField } from "@/components/forms/DemoEnquiryForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PageShell } from "@/components/ui/PageShell";
import { getOpportunities, getProjects } from "@/lib/content";

type Params = { params: Promise<{ type: string }> };

export async function generateStaticParams() {
  return (await getOpportunities()).map((o) => ({ type: o.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { type } = await params;
  const o = (await getOpportunities()).find((x) => x.slug === type);
  return o ? { title: o.title, description: o.intro } : {};
}

const contact: DemoField[] = [
  { name: "name", label: "Full name", required: true, autoComplete: "name" },
  {
    name: "phone",
    label: "Phone",
    type: "tel",
    required: true,
    autoComplete: "tel-national",
  },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
];

export default async function OpportunityPage({ params }: Params) {
  const { type } = await params;
  const all = await getOpportunities();
  const o = all.find((x) => x.slug === type);
  if (!o) notFound();
  const other = all.find((x) => x.slug !== o.slug);
  const projects = await getProjects();

  const fields: DemoField[] =
    o.slug === "jd-jv"
      ? [
          ...contact,
          {
            name: "location",
            label: "Land location",
            required: true,
            placeholder: "Village, taluk, district",
            error: "Enter where the land is.",
          },
          {
            name: "size",
            label: "Land size",
            type: "number",
            required: true,
            placeholder: "e.g. 5",
            error: "Enter the land size.",
          },
          {
            name: "unit",
            label: "Unit",
            type: "select",
            options: ["acres", "sq ft", "guntas"],
            defaultValue: "acres",
          },
          {
            name: "maps",
            label: "Google Maps link",
            type: "url",
            wide: true,
            placeholder: "https://maps.google.com/…",
          },
          {
            name: "files",
            label: "Land documents or photos",
            type: "file",
            multiple: true,
            accept: ".pdf,.jpg,.jpeg,.png",
            maxMb: 10,
            hint: "PDF, JPG or PNG, up to 10 MB each",
          },
          {
            name: "message",
            label: "Anything else we should know",
            type: "textarea",
          },
        ]
      : [
          ...contact,
          { name: "city", label: "City", autoComplete: "address-level2" },
          {
            name: "range",
            label: "Investment range",
            type: "select",
            required: true,
            options: o.ranges ?? [],
            error: "Choose an investment range.",
          },
          {
            name: "preference",
            label: "Preference",
            type: "select",
            options: [...(o.types ?? []), ...projects.map((p) => p.name)],
          },
          { name: "message", label: "Message", type: "textarea" },
        ];

  return (
    <PageShell>
      <Breadcrumbs items={[{ label: "Opportunities with SGK" }, { label: o.name }]} />
      <header className="grid gap-2.5">
        <Eyebrow>Opportunities with SGK</Eyebrow>
        <h1 className="heading-bar text-accent">{o.title}</h1>
        <p className="max-w-[65ch] text-base text-muted">{o.intro}</p>
      </header>
      <div className="grid items-start gap-5 min-[900px]:grid-cols-[1fr_1.15fr]">
        <section
          className="grid gap-3.5 rounded-[18px] bg-[linear-gradient(150deg,var(--brand),var(--brand-deep))] p-[clamp(20px,3vw,32px)] text-white"
          aria-labelledby="why-h"
        >
          <h2 id="why-h" className="text-white">
            {o.whyTitle}
          </h2>
          <ul className="grid gap-2.5">
            {o.points.map((p) => (
              <li key={p} className="flex gap-2.5">
                <span aria-hidden="true" className="font-bold text-gold-2">
                  ✓
                </span>
                <span className="text-white/90">{p}</span>
              </li>
            ))}
          </ul>
          {other && (
            <p className="text-[13.5px] text-white/75">
              Also see:{" "}
              <Link href={`/opportunities/${other.slug}`} className="font-semibold text-gold-2 underline">
                {other.title}
              </Link>
            </p>
          )}
        </section>
        <Card className="border-t-4 border-t-gold p-[clamp(18px,3vw,28px)]">
          <DemoEnquiryForm
            fields={fields}
            twoColumns
            gold
            heading={<h2>{o.formTitle}</h2>}
            submitLabel="Send enquiry"
            successText={
              o.slug === "jd-jv"
                ? "On the live site our land team would call you within 2 working days."
                : "On the live site our investment team would call you within 2 working days."
            }
          />
        </Card>
      </div>
    </PageShell>
  );
}
