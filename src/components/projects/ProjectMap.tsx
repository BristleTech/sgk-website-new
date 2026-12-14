"use client";

/**
 * PROJECTS MAP: a simple drawn map with one pin per project, placed by its
 * latitude and longitude. The number in a pin is how many plots are available.
 * Clicking a pin shows that project's card under the map.
 *
 * PLACEHOLDER: the live site can swap this for Google Maps or Mapbox later.
 * Client Component: the pins respond to clicks.
 */

import { useState } from "react";
import type { ProjectSummary } from "@/types/content";
import { ProjectCard } from "./ProjectCard";

const W = 640;
const H = 360;
// The map's edges, in degrees. Covers Bengaluru to Tirupati.
const LNG0 = 77.3;
const LNG1 = 79.6;
const LAT0 = 12.7;
const LAT1 = 13.6;
const x = (lng: number) => 30 + ((lng - LNG0) / (LNG1 - LNG0)) * (W - 60);
const y = (lat: number) => H - 30 - ((lat - LAT0) / (LAT1 - LAT0)) * (H - 60);

export function ProjectMap({ projects }: { projects: ProjectSummary[] }) {
  const [slug, setSlug] = useState<string | null>(null);
  const picked = projects.find((p) => p.slug === slug);

  return (
    <>
      <div className="relative overflow-hidden rounded-card border border-line bg-surface">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="group" aria-label="Map of projects">
          <rect width={W} height={H} fill="var(--accent-soft)" />
          <path d={`M${x(77.4)} ${y(13.02)} L${x(79.5)} ${y(13.2)}`} stroke="var(--line)" strokeWidth="6" fill="none" />
          <path d={`M${x(77.59)} ${y(12.97)} L${x(78.0)} ${y(13.1)}`} stroke="var(--line)" strokeWidth="4" fill="none" />
          <g transform={`translate(${x(77.59)},${y(12.97)})`} aria-hidden="true">
            <rect x="-5" y="-5" width="10" height="10" fill="var(--muted)" />
            <text x="10" y="4" fontSize="12" fill="var(--muted)">
              Bengaluru
            </text>
          </g>
          {projects.map((p) => {
            // Pins can sit right at an edge, so keep each name inside the map:
            // below the pin when it is near the top, right-aligned near the right edge.
            const px = Math.min(W - 16, Math.max(16, x(p.lng)));
            const py = Math.min(H - 16, Math.max(16, y(p.lat)));
            const below = py < 50;
            const anchor = px > W - 110 ? "end" : px < 110 ? "start" : "middle";
            const dx = anchor === "end" ? 14 : anchor === "start" ? -14 : 0;
            return (
              <g
                key={p.slug}
                className="pin"
                transform={`translate(${px},${py})`}
                tabIndex={0}
                role="button"
                aria-pressed={slug === p.slug}
                aria-label={`${p.name}, ${p.availablePlots} plots available`}
                onClick={() => setSlug(p.slug)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSlug(p.slug);
                  }
                }}
              >
                <circle r="13" fill="var(--accent)" stroke="var(--surface)" strokeWidth="3" />
                <text y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent-ink)">
                  {p.availablePlots}
                </text>
                <text x={dx} y={below ? 30 : -20} textAnchor={anchor} fontSize="12" fontWeight="600" fill="var(--fg)">
                  {p.name}
                </text>
              </g>
            );
          })}
          <text x={W - 12} y={H - 12} textAnchor="end" fontSize="11" fill="var(--muted)">
            Map placeholder · numbers show available plots
          </text>
        </svg>
      </div>
      <div aria-live="polite" className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
        {picked ? <ProjectCard project={picked} /> : <p className="text-[13.5px] text-muted">Tap a pin to see the project.</p>}
      </div>
    </>
  );
}
