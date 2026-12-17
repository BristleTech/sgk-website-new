"use client";

/**
 * PINCODE LOOKUP: the government guidance value, today's market range, the
 * trend and SGK projects nearby, for an area the SGK team keeps figures for
 * (Admin > Area rates).
 *
 * How a search finds its area:
 *   1. a pincode or area name we have figures for: that area;
 *   2. any other 6-digit pincode: the server finds it on the map
 *      (locatePincode) and the nearest area with figures within 40 km is shown,
 *      with its distance;
 *   3. "Use my location": the nearest area to the visitor. Their position
 *      stays in the browser: it is never sent to our server.
 */

import Link from "next/link";
import { useState, useTransition } from "react";
import { TextField } from "@/components/forms/Field";
import { Button, buttonClass } from "@/components/ui/Button";
import { kmBetween } from "@/lib/calc";
import { inr } from "@/lib/format";
import { isPincode, kmText, nearest, NEAREST_MAX_KM, type Point } from "@/lib/geo";
import { locatePincode } from "@/modules/tools/actions";
import type { AreaRate, AreaRateSources } from "@/types/content";
import { SourceNote } from "./SourceNote";

export type NearbyProject = { slug: string; name: string; lat: number; lng: number; availablePlots: number; fromRate: number | null };

type Props = { rates: AreaRate[]; sources: AreaRateSources; projects: NearbyProject[]; initial?: string };

/** Where the shown figures came from, when it isn't an exact match. */
type Found = { area: AreaRate; via?: { label: string; km: number; at: Point } };
type Miss = { label: string; at?: Point; message: string };

const card = "grid min-w-0 gap-1.5 rounded-card border border-line border-t-[3px] border-t-gold bg-surface p-[18px] text-fg";

export function PincodeLookup({ rates, sources, projects, initial = "" }: Props) {
  const [q, setQ] = useState(initial);
  const [remote, setRemote] = useState<{ query: string; result: Found | Miss } | null>(null);
  const [pending, start] = useTransition();
  const [locating, setLocating] = useState(false);

  const query = q.trim().toLowerCase();
  const exact = query ? rates.find((x) => x.pincode === query || x.area.toLowerCase() === query) : undefined;
  const partial = query && !exact ? rates.find((x) => x.pincode.startsWith(query) || x.area.toLowerCase().includes(query)) : undefined;
  const local = exact ?? partial;

  // What to show: an exact or partial local match wins; then the last map search for this text.
  const shown: Found | Miss | null = local ? { area: local } : remote && remote.query === query ? remote.result : null;
  const canSearchMap = isPincode(query) && !local;

  function searchMap() {
    const pin = query;
    start(async () => {
      const r = await locatePincode(pin);
      if (!r.ok) return setRemote({ query: pin, result: { label: pin, message: r.error } });
      const at = { lat: r.place.lat, lng: r.place.lng };
      const label = [r.place.place, r.place.district].filter(Boolean).join(", ") || pin;
      const near = nearest(rates, at);
      setRemote({
        query: pin,
        result: near
          ? { area: near.item, via: { label: `${pin} (${label})`, km: near.km, at } }
          : { label: `${pin} (${label})`, at, message: `We don't have figures within ${NEAREST_MAX_KM} km of ${label} yet.` },
      });
    });
  }

  function useMyLocation() {
    if (!("geolocation" in navigator)) return setRemote({ query, result: { label: "your location", message: "Your browser can't share its location." } });
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const at = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const near = nearest(rates, at);
        setQ("");
        setRemote({
          query: "",
          result: near
            ? { area: near.item, via: { label: "your location", km: near.km, at } }
            : { label: "your location", at, message: `We don't have figures within ${NEAREST_MAX_KM} km of you yet.` },
        });
      },
      () => {
        setLocating(false);
        setRemote({ query, result: { label: "your location", message: "We couldn't get your location. Check that location access is allowed, or type a pincode." } });
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 10 * 60_000 },
    );
  }

  return (
    <>
      <form
        className="grid max-w-[620px] gap-2.5 rounded-card border border-line bg-surface p-[18px]"
        onSubmit={(e) => {
          e.preventDefault();
          if (canSearchMap) searchMap();
        }}
      >
        <div className="flex flex-wrap items-end gap-2">
          <TextField
            id="pc-query"
            label="Pincode or area"
            value={q}
            autoComplete="postal-code"
            inputMode="search"
            placeholder="For example 562114 or Hoskote"
            onChange={(e) => setQ(e.target.value)}
            className="min-w-[220px] flex-1"
          />
          <Button type="submit" disabled={!canSearchMap || pending}>
            {pending ? "Searching…" : "Search"}
          </Button>
          <Button variant="ghost" onClick={useMyLocation} disabled={locating}>
            {locating ? "Finding you…" : "📍 Use my location"}
          </Button>
        </div>
        {canSearchMap && !pending && !shown && <p className="text-[13px] text-muted">We don&apos;t list {query} yet. Press Search to find the nearest area we have figures for.</p>}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Areas with figures">
          {rates.map((r) => (
            <button
              key={r.pincode}
              type="button"
              aria-pressed={!!shown && "area" in shown && shown.area.pincode === r.pincode && !shown.via}
              onClick={() => setQ(r.pincode)}
              className="rounded-full border-[1.5px] border-line bg-transparent px-3.5 py-2 font-body text-[13px] font-semibold leading-none text-fg tabular-nums hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-ink"
            >
              {r.area} · {r.pincode}
            </button>
          ))}
        </div>
      </form>
      <div aria-live="polite">
        {shown && "area" in shown ? (
          <AreaResult found={shown} sources={sources} projects={projects} />
        ) : shown ? (
          <NoData miss={shown} projects={projects} />
        ) : (
          <Prompt typed={!!query} />
        )}
      </div>
    </>
  );
}

function Prompt({ typed }: { typed: boolean }) {
  return (
    <div className="rounded-card border-[1.5px] border-dashed border-line p-[18px] text-muted">
      <h2 className="mb-1.5 text-[17px] text-fg">{typed ? "No area by that name yet" : "Enter a pincode or area"}</h2>
      <p>Type any 6-digit pincode and press Search, use your location, or pick one of the areas above.</p>
    </div>
  );
}

function NoData({ miss, projects }: { miss: Miss; projects: NearbyProject[] }) {
  const near = miss.at ? nearbyProjects(projects, miss.at, 60) : [];
  return (
    <div className="grid gap-3 rounded-card border-[1.5px] border-dashed border-line p-[18px] text-muted">
      <h2 className="text-[17px] text-fg">{miss.message}</h2>
      <p>Our team can share current rates for {miss.label}.</p>
      <Link href="/contact" className={buttonClass("gold", "md", "w-max")}>
        Ask our team
      </Link>
      {near.length > 0 && (
        <div className="grid gap-1.5">
          <h3 className="text-[15px] text-fg">SGK projects within 60 km</h3>
          <ProjectList items={near} />
        </div>
      )}
    </div>
  );
}

function nearbyProjects(projects: NearbyProject[], at: Point, maxKm: number) {
  return projects
    .map((p) => ({ p, km: kmBetween(at, p) }))
    .filter((x) => x.km <= maxKm)
    .sort((x, y) => x.km - y.km);
}

function ProjectList({ items }: { items: { p: NearbyProject; km: number }[] }) {
  return (
    <ul>
      {items.map(({ p, km }) => (
        <li key={p.slug}>
          <Link href={`/projects/${p.slug}`} className="flex items-center justify-between gap-2.5 border-b border-line py-2 text-fg no-underline hover:text-accent">
            <span>
              <b>{p.name}</b>
              <br />
              <span className="text-[13.5px] text-muted">
                {p.availablePlots} plots available{p.fromRate ? ` · from ${inr(p.fromRate)}/sqft` : ""}
              </span>
            </span>
            <span className="text-[13.5px] text-muted tabular-nums">{kmText(km)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function AreaResult({ found, sources, projects }: { found: Found; sources: AreaRateSources; projects: NearbyProject[] }) {
  const { area: a, via } = found;
  const t = a.trend ?? [];
  const firstT = t[0];
  const lastT = t[t.length - 1];
  const maxV = Math.max(1, ...t.map((x) => x[1]));
  const growth = firstT && lastT && t.length > 1 ? (lastT[1] / firstT[1] - 1) * 100 : null;
  // Projects near what was searched (the pincode or the visitor), else near the area.
  const near = nearbyProjects(projects, via?.at ?? a, 25);
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}`;

  return (
    <div className="grid gap-4">
      {via && (
        <p role="status" className="w-max max-w-full rounded-lg bg-gold-soft px-3 py-2 text-[13.5px] text-fg">
          No figures for {via.label} yet. Showing the nearest area we have: <b>{a.area}</b>, {kmText(via.km)} away.
        </p>
      )}
      <div className="grid gap-1">
        <h2>
          {a.area} · <span className="tabular-nums">{a.pincode}</span>
        </h2>
        <p className="text-[13.5px] text-muted">
          {[a.district, a.state].filter(Boolean).join(", ")} ·{" "}
          <a href={mapHref} target="_blank" rel="noopener noreferrer">
            See on map ↗
          </a>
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
          <small className="text-[13px] text-muted">{firstT && lastT && t.length > 1 ? `${lastT[0] - firstT[0]}-year change` : "Change over time"}</small>
          <b className="font-display text-[26px] font-bold leading-[1.1] text-accent tabular-nums">
            {growth === null ? "–" : `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`}
          </b>
          <span className="mt-1.5 block text-[11.5px] leading-[1.4] text-muted">
            {growth === null ? "Not enough years of figures yet" : `From ${firstT?.[0]} to ${lastT?.[0]} average market rate`}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 min-[760px]:grid-cols-2">
        <div className="grid min-w-0 content-start gap-2 rounded-card border border-line bg-surface p-[18px]">
          <h3>Trend</h3>
          {t.length ? (
            <svg
              viewBox={`0 0 ${Math.max(300, 30 + t.length * 90)} 156`}
              role="img"
              aria-label={`Average market rate per sqft: ${t.map(([y, v]) => `${y} ${inr(v)}`).join(", ")}`}
              className="h-auto w-full max-w-[420px]"
            >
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
              <line x1="20" x2={Math.max(290, 20 + t.length * 90)} y1="130" y2="130" stroke="var(--line)" />
            </svg>
          ) : (
            <p className="text-[13.5px] text-muted">No yearly figures for this area yet.</p>
          )}
          <SourceNote source={sources.trend} />
        </div>
        <div className="grid min-w-0 content-start gap-2.5 rounded-card border border-line bg-surface p-[18px]">
          <h3>SGK projects within 25 km</h3>
          {near.length ? (
            <ProjectList items={near} />
          ) : (
            <p className="text-[13.5px] text-muted">
              No SGK projects within 25 km. <Link href="/projects">See all projects</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
