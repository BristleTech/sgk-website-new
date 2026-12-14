"use client";

/**
 * PINCODE LOOKUP: type a pincode or area name to see the government
 * guidance value, today's market range, the 3-year trend, and SGK projects
 * within 25 km. Client Component: results update as you type.
 */

import Link from "next/link";
import { useState } from "react";
import { TextField } from "@/components/forms/Field";
import { kmBetween } from "@/lib/calc";
import { inr } from "@/lib/format";
import type { AreaRate, AreaRateSources } from "@/types/content";
import { SourceNote } from "./SourceNote";

export type NearbyProject = { slug: string; name: string; lat: number; lng: number; availablePlots: number; fromRate: number | null };

type Props = { rates: AreaRate[]; sources: AreaRateSources; projects: NearbyProject[]; initial?: string };

const card = "grid min-w-0 gap-1.5 rounded-card border border-line border-t-[3px] border-t-gold bg-surface p-[18px] text-fg";

export function PincodeLookup({ rates, sources, projects, initial = "562114" }: Props) {
  const [q, setQ] = useState(initial);
  const query = q.trim().toLowerCase();
  const a = query ? rates.find((x) => x.pincode.startsWith(query) || x.area.toLowerCase().includes(query)) : undefined;

  return (
    <>
      <div className="grid max-w-[560px] gap-2.5 rounded-card border border-line bg-surface p-[18px]">
        <TextField id="pc-query" label="Pincode or area" value={q} autoComplete="off" placeholder="For example 562114 or Hoskote" onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Areas with data">
          {rates.map((r) => (
            <button
              key={r.pincode}
              type="button"
              aria-pressed={a?.pincode === r.pincode}
              onClick={() => setQ(r.pincode)}
              className="rounded-full border-[1.5px] border-line bg-transparent px-3.5 py-2 font-body text-[13px] font-semibold leading-none text-fg tabular-nums hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink"
            >
              {r.area} · {r.pincode}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">{a ? <AreaResult a={a} sources={sources} projects={projects} /> : <NoData typed={!!query} />}</div>
    </>
  );
}

function NoData({ typed }: { typed: boolean }) {
  return (
    <div className="rounded-card border-[1.5px] border-dashed border-line p-[18px] text-muted">
      <h2 className="mb-1.5 text-[17px] text-fg">{typed ? "No data for that pincode or area yet" : "Enter a pincode or area"}</h2>
      <p>Rates are added by the SGK team. Try one of the areas above.</p>
    </div>
  );
}

function AreaResult({ a, sources, projects }: { a: AreaRate; sources: AreaRateSources; projects: NearbyProject[] }) {
  const t = a.trend;
  const firstT = t[0];
  const lastT = t[t.length - 1];
  const maxV = Math.max(...t.map((x) => x[1]));
  const growth = firstT && lastT ? (lastT[1] / firstT[1] - 1) * 100 : 0;
  const near = projects
    .map((p) => ({ p, km: kmBetween(a, p) }))
    .filter((x) => x.km <= 25)
    .sort((x, y) => x.km - y.km);

  return (
    <div className="grid gap-4">
      <div className="grid gap-1">
        <h2>
          {a.area} · <span className="tabular-nums">{a.pincode}</span>
        </h2>
        <p className="text-[13.5px] text-muted">
          {a.district}, {a.state}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3.5 min-[760px]:grid-cols-3">
        <div className={card}>
          <small className="text-[13px] text-muted">Guidance value (government figure)</small>
          <b className="font-display text-[26px] font-bold leading-[1.1] text-accent tabular-nums">
            {inr(a.guidance)}
            <span className="ml-[3px] font-body text-[13px] font-medium text-muted">/sqft</span>
          </b>
          <SourceNote source={sources.guidance} />
        </div>
        <div className={card}>
          <small className="text-[13px] text-muted">Market range</small>
          <b className="font-display text-[26px] font-bold leading-[1.1] text-accent tabular-nums">
            {inr(a.marketLow)} to {inr(a.marketHigh)}
            <span className="ml-[3px] font-body text-[13px] font-medium text-muted">/sqft</span>
          </b>
          <SourceNote source={sources.market} />
        </div>
        <div className={card}>
          <small className="text-[13px] text-muted">3-year change</small>
          <b className="font-display text-[26px] font-bold leading-[1.1] text-accent tabular-nums">
            {growth >= 0 ? "+" : ""}
            {growth.toFixed(1)}%
          </b>
          <span className="mt-1.5 block text-[11.5px] leading-[1.4] text-muted">
            From {firstT?.[0]} to {lastT?.[0]} average market rate
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 min-[760px]:grid-cols-2">
        <div className="grid min-w-0 gap-2 rounded-card border border-line bg-surface p-[18px]">
          <h3>3-year trend</h3>
          <svg viewBox="0 0 300 156" role="img" aria-label={`Average market rate per sqft: ${t.map(([y, v]) => `${y} ${inr(v)}`).join(", ")}`} className="h-auto w-full max-w-[420px]">
            {t.map(([yr, v], i) => {
              const h = (v / maxV) * 110;
              const x = 30 + i * 90;
              return (
                <g key={yr}>
                  <rect x={x} y={130 - h} width="52" height={h} rx="4" fill={i === t.length - 1 ? "var(--accent)" : "var(--line)"} />
                  <text x={x + 26} y={124 - h} textAnchor="middle" fontSize="12" fill="var(--fg)" fontWeight="600">
                    {inr(v)}
                  </text>
                  <text x={x + 26} y="148" textAnchor="middle" fontSize="12" fill="var(--muted)">
                    {yr}
                  </text>
                </g>
              );
            })}
            <line x1="20" x2="290" y1="130" y2="130" stroke="var(--line)" />
          </svg>
          <SourceNote source={sources.trend} />
        </div>
        <div className="grid min-w-0 content-start gap-2.5 rounded-card border border-line bg-surface p-[18px]">
          <h3>SGK projects within 25 km</h3>
          {near.length ? (
            <ul>
              {near.map(({ p, km }) => (
                <li key={p.slug}>
                  <Link href={`/projects/${p.slug}`} className="flex items-center justify-between gap-2.5 border-b border-line py-2 text-fg no-underline hover:text-accent">
                    <span>
                      <b>{p.name}</b>
                      <br />
                      <span className="text-[13.5px] text-muted">
                        {p.availablePlots} plots available{p.fromRate ? ` · from ${inr(p.fromRate)}/sqft` : ""}
                      </span>
                    </span>
                    <span className="text-[13.5px] text-muted tabular-nums">{km < 1 ? "under 1" : km.toFixed(0)} km</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13.5px] text-muted">
              No SGK projects within 25 km of {a.area}. <Link href="/projects">See all projects</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
