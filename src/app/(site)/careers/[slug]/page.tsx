/**
 * JOB DETAIL  (/careers/sales-executive etc.)
 * About the role, what you'll do, and the demo apply form.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/careers/ApplyForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { PageShell } from "@/components/ui/PageShell";
import { getOpenJobs } from "@/lib/content";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getOpenJobs()).map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const j = (await getOpenJobs()).find((x) => x.slug === slug);
  return j ? { title: `${j.title} · Careers`, description: j.description } : {};
}

export default async function JobPage({ params }: Params) {
  const { slug } = await params;
  const jobs = await getOpenJobs();
  const j = jobs.find((x) => x.slug === slug);
  if (!j) notFound();
  const facts = [j.team, j.location, j.kind === "internship" ? j.duration : j.experience, j.type].filter(Boolean).join(" · ");
  return (
    <PageShell>
      <Breadcrumbs
        items={[
          {
            label: "Careers",
            href: j.kind === "internship" ? "/careers?tab=internships" : "/careers",
          },
          { label: j.title },
        ]}
      />
      <header className="grid gap-2.5">
        <h1 className="heading-bar text-accent">{j.title}</h1>
        <p className="text-base text-muted">{facts}</p>
      </header>
      <div className="grid items-start gap-5 min-[900px]:grid-cols-[1fr_1.1fr]">
        <Card className="grid gap-3">
          <h2>About the role</h2>
          <p>{j.description}</p>
          <h2 className="mt-2">What you&apos;ll do</h2>
          <ul className="grid list-disc gap-1.5 pl-5">
            {j.duties.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </Card>
        <Card goldTop className="grid gap-3" id="apply">
          <h2>Apply</h2>
          <ApplyForm roles={jobs.map((x) => x.title)} role={j.title} />
        </Card>
      </div>
    </PageShell>
  );
}
