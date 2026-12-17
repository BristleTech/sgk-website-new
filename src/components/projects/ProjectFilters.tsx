"use client";

/**
 * PROJECTS FILTER BAR: status, city and approval drop-downs, a plot size
 * slider (two handles, plus number boxes).
 *
 * Client Component: it reacts to typing and dragging. It doesn't filter
 * anything itself; it writes the choices into the page address and the server
 * page re-renders the list. The slider writes the address when you let go, not on
 * every pixel of a drag.
 */

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SelectField } from "@/components/forms/Field";
import { sqft } from "@/lib/format";
import type { Bounds, ProjectFilterValues } from "@/lib/projects/filters";

type Props = {
  values: ProjectFilterValues;
  bounds: Bounds;
  cities: [value: string, label: string][];
  approvals: string[];
  /** The current address query, so a change keeps the other filters. */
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

  return (
    <form
      className="grid grid-cols-2 items-end gap-3 min-[900px]:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.3fr)]"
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
        id="s"
        label="Plot size"
        min={bounds.sizeMin}
        max={bounds.sizeMax}
        lo={values.smin}
        hi={values.smax}
        step={50}
        format={sqft}
        onCommit={(lo, hi) => apply({ smin: lo > bounds.sizeMin ? lo : null, smax: hi < bounds.sizeMax ? hi : null })}
      />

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
  onCommit: (lo: number, hi: number) => void;
};

/** One track with two handles, and two number boxes under it that stay in step. */
function DualRange({ id, label, min, max, lo: lo0, hi: hi0, step, format, onCommit }: DualProps) {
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

  const box = (which: "min" | "max", value: number) => (
    <label className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 text-[13px] text-muted transition-colors focus-within:border-accent">
      <span className="sr-only">
        {label} {which === "min" ? "minimum" : "maximum"} in sq ft
      </span>
      <input
        type="number"
        inputMode="decimal"
        className="no-spin w-[72px] border-0 bg-transparent py-1.5 font-body text-sm text-fg outline-none"
        key={`${which}-${value}`}
        defaultValue={value}
        min={min}
        max={max}
        step={step}
        onBlur={(e) => setFromBox(which, e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") setFromBox(which, e.currentTarget.value);
        }}
      />
      <span aria-hidden="true">sq ft</span>
    </label>
  );

  function setFromBox(which: "min" | "max", raw: string) {
    const v = Number(raw);
    if (!raw || !Number.isFinite(v)) return;
    const n = Math.min(max, Math.max(min, Math.round(v)));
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
