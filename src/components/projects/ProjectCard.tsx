/**
 * PROJECT CARD: photo, status, name, location, plots available and the
 * lowest price per sq ft. The whole card is one link to the project page.
 */

import Image from "next/image";
import Link from "next/link";
import { StatusPill } from "@/components/ui/Pill";
import { inr } from "@/lib/format";
import type { ProjectSummary } from "@/types/content";

export function ProjectCard({ project: p }: { project: ProjectSummary }) {
  return (
    <Link
      href={`/projects/${p.slug}`}
      className="group grid min-w-0 content-start overflow-hidden rounded-card border border-line bg-surface text-fg no-underline transition-[transform,box-shadow,border-color] duration-200 hover:border-accent"
    >
      <div className="relative aspect-video bg-tint">
        <Image
          src={p.cover.src}
          alt={p.cover.alt}
          fill
          sizes="(min-width: 1200px) 290px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="grid gap-1.5 px-4 pb-4 pt-3.5">
        <StatusPill status={p.status} />
        <h3>{p.name}</h3>
        <p className="text-[13.5px] text-muted">
          {p.location}, {p.state}
        </p>
        {p.totalPlots > 0 && (
          <p className="text-[13.5px] text-muted tabular-nums">
            {p.availablePlots} of {p.totalPlots} plots available
          </p>
        )}
        {p.fromRatePerSqft !== null && <p className="font-semibold tabular-nums">from {inr(p.fromRatePerSqft)} /sqft</p>}
      </div>
    </Link>
  );
}
