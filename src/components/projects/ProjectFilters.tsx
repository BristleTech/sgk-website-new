"use client";

/**
 * PROJECTS FILTER BAR: status, city and approval drop-downs, price and plot
 * size sliders (two handles each, plus number boxes), and the Grid / Map switch.
 *
 * Client Component: it reacts to typing and dragging. It doesn't filter
 * anything itself; it writes the choices into the page address and the server
 * page re-renders the list. Sliders write the address when you let go, not on
 * every pixel of a drag.
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SelectField } from "@/components/forms/Field";
import { cn } from "@/lib/cn";
import { lakhOrCrore, sqft } from "@/lib/format";
import type { Bounds, ProjectFilterValues } from "@/lib/projects/filters";

type Props = {
  values: ProjectFilterValues;
  bounds: Bounds;
  cities: [value: string, label: string][];
  approvals: string[];
  /** The current address query, used to build the Grid / Map links. */
  query: string;
};

const STATUSES: [string, string][] = [
  ["upcoming", "Upcoming"],
  ["ongoing", "Ongoing"],
  ["completed", "Completed"],
  ["sold out", "Sold out"],
];

export function ProjectFilters({ values, bounds, cities, approvals, query }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  /** Writes changed keys into the address. A value equal to the default is dropped to keep links short. */
  const apply = (changes: Record<string, string | number | null>) => {
    const next = new URLSearchParams(query);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, String(v));
    }
    const s = next.toString();
    startTransition(() => router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false }));
  };

  const viewHref = (view: "grid" | "map") => {
    const next = new URLSearchParams(query);
    if (view === "map") next.set("view", "map");
    else next.delete("view");
    const s = next.toString();
    return s ? `${pathname}?${s}` : pathname;
  };

  return (
    <form
      className="grid grid-cols-2 items-end gap-3 min-[900px]:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.3fr)_minmax(0,1.3fr)_auto]"
      onSubmit={(e) => e.preventDefault()}
      aria-label="Filter projects"
    >
      <SelectField id="fStatus" label="Status" value={values.status} onChange={(e) => apply({ status: e.target.value })}>
        <option value="">All</option>
        {STATUSES.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </SelectField>
      <SelectField id="fCity" label="City" value={values.city} onChange={(e) => apply({ city: e.target.value })}>
        <option value="">All</option>
        {cities.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </SelectField>
      <SelectField id="fApproval" label="Approval" value={values.approval} onChange={(e) => apply({ approval: e.target.value })}>
        <option value="">All</option>
        {approvals.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </SelectField>

      <DualRange
        id="p"
        label="Price band"
        min={bounds.priceMin}
        max={bounds.priceMax}
        lo={values.pmin}
        hi={values.pmax}
        step={100000}
        format={lakhOrCrore}
        boxUnit="lakh"
        onCommit={(lo, hi) => apply({ pmin: lo > bounds.priceMin ? lo : null, pmax: hi < bounds.priceMax ? hi : null })}
      />
      <DualRange
        id="s"
        label="Plot size"
        min={bounds.sizeMin}
        max={bounds.sizeMax}
        lo={values.smin}
        hi={values.smax}
        step={50}
        format={sqft}
        boxUnit="sqft"
        onCommit={(lo, hi) => apply({ smin: lo > bounds.sizeMin ? lo : null, smax: hi < bounds.sizeMax ? hi : null })}
      />

      <div role="group" aria-label="View" className="inline-flex w-max overflow-hidden rounded-full border-[1.5px] border-accent">
        {(["grid", "map"] as const).map((v) => (
          <Link
            key={v}
            href={viewHref(v)}
            scroll={false}
            aria-current={values.view === v ? "page" : undefined}
            className={cn(
              "px-3.5 py-2 font-body text-[13px] font-semibold leading-none no-underline",
              values.view === v ? "bg-accent text-accent-ink" : "text-accent",
            )}
          >
            {v === "grid" ? "Grid" : "Map"}
          </Link>
        ))}
      </div>
    </form>
  );
}

type DualProps = {
  id: string;
  label: string;
  min: number;
  max: number;
  lo: number;
  hi: number;
  step: number;
  format: (n: number) => string;
  /** Price boxes are typed in lakh (₹ 25 = ₹ 25 lakh); size boxes in sq ft. */
  boxUnit: "lakh" | "sqft";
  onCommit: (lo: number, hi: number) => void;
};

/** One track with two handles, and two number boxes under it that stay in step. */
function DualRange({ id, label, min, max, lo: lo0, hi: hi0, step, format, boxUnit, onCommit }: DualProps) {
  // Local copy while dragging. Re-synced from the address when it changes
  // (e.g. after "Clear filters"), by comparing with the last values received.
  const [lo, setLo] = useState(lo0);
  const [hi, setHi] = useState(hi0);
  const [seen, setSeen] = useState([lo0, hi0]);
  if (seen[0] !== lo0 || seen[1] !== hi0) {
    setSeen([lo0, hi0]);
    setLo(lo0);
    setHi(hi0);
  }

  const pc = (v: number) => (max > min ? ((v - min) / (max - min)) * 100 : 0);
  const commit = () => onCommit(lo, hi);
  const isLakh = boxUnit === "lakh";
  const toBox = (v: number) => (isLakh ? +(v / 1e5).toFixed(1) : v);
  const fromBox = (v: number) => (isLakh ? Math.round(v * 1e5) : Math.round(v));

  const box = (which: "min" | "max", value: number) => (
    <label className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 text-[13px] text-muted transition-colors focus-within:border-accent">
      <span className="sr-only">
        {label} {which === "min" ? "minimum" : "maximum"} {isLakh ? "in lakh" : "in sq ft"}
      </span>
      {isLakh && <span aria-hidden="true">₹</span>}
      <input
        type="number"
        inputMode="decimal"
        className="no-spin w-[72px] border-0 bg-transparent py-1.5 font-body text-sm text-fg outline-none"
        key={`${which}-${value}`}
        defaultValue={toBox(value)}
        min={toBox(min)}
        max={toBox(max)}
        step={isLakh ? 0.5 : step}
        onBlur={(e) => setFromBox(which, e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") setFromBox(which, e.currentTarget.value);
        }}
      />
      <span aria-hidden="true">{isLakh ? "L" : "sq ft"}</span>
    </label>
  );

  function setFromBox(which: "min" | "max", raw: string) {
    const v = Number(raw);
    if (!raw || !Number.isFinite(v)) return;
    const n = Math.min(max, Math.max(min, fromBox(v)));
    const nlo = which === "min" ? Math.min(n, hi) : lo;
    const nhi = which === "max" ? Math.max(n, lo) : hi;
    setLo(nlo);
    setHi(nhi);
    if (nlo !== lo0 || nhi !== hi0) onCommit(nlo, nhi);
  }

  const rangeProps = { min, max, step, onPointerUp: commit, onKeyUp: commit, onTouchEnd: commit };

  return (
    <div className="col-span-full grid gap-2 text-[13.5px] font-medium min-[900px]:col-span-1">
      <span id={`${id}-label`}>
        {label}{" "}
        <span className="font-normal text-muted tabular-nums">
          {format(lo)} to {format(hi)}
        </span>
      </span>
      <div className="dual">
        <span className="trk" />
        <span className="fill" style={{ left: `${pc(lo)}%`, right: `${100 - pc(hi)}%` }} />
        <input
          type="range"
          aria-label={`${label} minimum`}
          value={lo}
          onChange={(e) => setLo(Math.min(Number(e.target.value), hi))}
          // When both handles meet at the top end, the lower one must be on top or it can't be dragged back.
          style={{ zIndex: lo > min + (max - min) / 2 ? 4 : 2 }}
          {...rangeProps}
        />
        <input
          type="range"
          aria-label={`${label} maximum`}
          value={hi}
          onChange={(e) => setHi(Math.max(Number(e.target.value), lo))}
          {...rangeProps}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {box("min", lo)}
        <span className="text-[13px] font-normal text-muted">to</span>
        {box("max", hi)}
      </div>
    </div>
  );
}
