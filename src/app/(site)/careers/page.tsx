/**
 * CAREERS  (/careers and /careers?tab=internships)
 * Why work at SGK, then open roles in two tabs: jobs and internships.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { ApplyButton } from "@/components/careers/ApplyForm";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { Pill } from "@/components/ui/Pill";
import { cn } from "@/lib/cn";
import { getCareersIntro, getOpenJobs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Careers",
  description: "Join a small team that sells land the honest way. Open jobs and internships at SGK.",
};

type Props = { searchParams: Promise<{ tab?: string | string[] }> };

export default async function CareersPage({ searchParams }: Props) {
  const tab = (await searchParams).tab === "internships" ? "internship" : "job";
  const [jobs, intro] = await Promise.all([getOpenJobs(), getCareersIntro()]);
  const list = jobs.filter((j) => j.kind === tab);
  const count = (k: "job" | "internship") => jobs.filter((j) => j.kind === k).length;
  const roles = jobs.map((j) => j.title);
  const tabs = [
    { k: "job" as const, href: "/careers", label: "Job Opportunities" },
    {
      k: "internship" as const,
      href: "/careers?tab=internships",
      label: "Internship Opportunities",
    },
  ];

  return (
    <PageShell>
      <PageHeader title="Careers" lede="Join a small team that sells land the honest way." />
      <section aria-labelledby="why-h" className="grid gap-3.5">
        <h2 id="why-h">Why work at SGK</h2>
        <div className="grid gap-4 min-[760px]:grid-cols-3">
          {intro.map(([t, d]) => (
            <Card key={t} className="grid gap-1.5">
              <h3>{t}</h3>
              <p className="text-[13.5px] text-muted">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      <section aria-label="Openings">
        <nav aria-label="Openings" className="mb-4 flex flex-wrap gap-1.5 border-b-2 border-line">
          {tabs.map((t) => (
            <Link
              key={t.k}
              href={t.href}
              aria-current={tab === t.k ? "page" : undefined}
              className={cn(
                "-mb-0.5 inline-flex items-center gap-2 rounded-t-lg border-b-[3px] px-4 py-2.5 font-semibold text-fg no-underline transition-colors hover:bg-accent-soft hover:text-accent",
                tab === t.k ? "border-gold text-accent" : "border-transparent",
              )}
            >
              {t.label}
              <span className="rounded-full bg-brand px-2 py-0.5 text-[12px] leading-snug font-bold text-gold-2 tabular-nums">{count(t.k)}</span>
            </Link>
          ))}
        </nav>
        {list.length ? (
          <div className="grid gap-4 min-[760px]:grid-cols-2 min-[1100px]:grid-cols-3">
            {list.map((j) => (
              <Card as="article" key={j.slug} className="grid content-start gap-2.5 transition-shadow hover:shadow-lift">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={tab === "job" ? "green" : "gold"}>{tab === "job" ? j.type || "Full time" : "Internship"}</Pill>
                  {j.team && <span className="text-[13px] text-muted">{j.team}</span>}
                </div>
                <h3>{j.title}</h3>
                <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-muted">
                  <span>📍 {j.location}</span>
                  <span>{tab === "job" ? `💼 ${j.experience || "Any experience"}` : `⏳ ${j.duration || j.experience || "Flexible"}`}</span>
                </p>
                <p className="text-[14px]">{j.description}</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  <ApplyButton roles={roles} role={j.title} />
                  <ButtonLink href={`/careers/${j.slug}`} variant="ghost">
                    Details<span className="sr-only">: {j.title}</span>
                  </ButtonLink>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="grid gap-3">
            <h3>No {tab === "job" ? "job" : "internship"} openings right now</h3>
            <p className="text-[13.5px] text-muted">Send us your resume and we&apos;ll get in touch when a role opens.</p>
            <div>
              <ApplyButton roles={roles} label="Send your resume" />
            </div>
          </Card>
        )}
      </section>
    </PageShell>
  );
}
