/**
 * ADMIN BUILDING BLOCKS with the design's own markup and class names
 * (styles: src/app/admin/design.css, generated from design/index.html).
 * Every admin page uses these, so the admin looks exactly like the design.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Level } from "@/modules/auth/permissions";

/* ---------- Dates ---------- */

/** "15 Dec 2026, 3:40 pm" in Indian time. */
export const fmtWhen = (d: Date | string): string =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** "15 Dec, 3:40 pm" (the design's "when"). */
export const fmtShort = (d: Date | string): string =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** "15 Dec 2026" from a date or "2026-12-15". */
export const fmtDay = (d: Date | string): string =>
  new Date(typeof d === "string" && d.length === 10 ? `${d}T12:00:00+05:30` : d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

/** "just now", "5 min ago", "3 h ago", "23 d ago" (the design's "ago"). */
export function ago(d: Date | string, now = Date.now()): string {
  const m = Math.round((now - new Date(d).getTime()) / 60e3);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`;
}

/* ---------- Page parts ---------- */

/** Page title with an optional line under it and buttons on the right (design: aHead). */
export function AHead({ title, sub, extra }: { title: ReactNode; sub?: ReactNode; extra?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="ahead">
        <div>
          <h1 style={{ fontSize: "clamp(24px,4vw,32px)" }}>{title}</h1>
          {typeof sub === "string" ? <p className="meta">{sub}</p> : sub}
        </div>
        {extra && <div className="tbar">{extra}</div>}
      </div>
    </div>
  );
}

/** "View only for your role." under the title (design: roNote). */
export function RoNote({ level, statusText = "Your role can change plot status only." }: { level: Level | null; statusText?: string }) {
  if (!level || level === "edit") return null;
  return <p className="ronote">{level === "status" ? statusText : "View only for your role."}</p>;
}

/** A row of pill links, e.g. one per project (design: projTabs / tags). */
export function Tags({ items, label }: { items: { href: string; label: string; on: boolean }[]; label?: string }) {
  return (
    <div className="tags" role={label ? "navigation" : undefined} aria-label={label}>
      {items.map((t) => (
        <Link key={t.href} href={t.href} className={cn("btn sm", !t.on && "ghost")} aria-current={t.on ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </div>
  );
}

/** Two-part switch, e.g. Board | Table (design: seg). */
export function Seg({ items }: { items: { href: string; label: string; on: boolean }[] }) {
  return (
    <div className="seg">
      {items.map((t) => (
        <Link key={t.href} href={t.href} className={t.on ? "on" : undefined} aria-current={t.on ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </div>
  );
}

export function Pill({ tone, children }: { tone?: "gold" | "grey"; children: ReactNode }) {
  return <span className={cn("pill", tone)}>{children}</span>;
}

export function StagePill({ stage }: { stage: string }) {
  return <Pill tone={stage === "New" || stage === "Hold" ? "gold" : stage === "Lost" ? "grey" : undefined}>{stage}</Pill>;
}

/** Live / Scheduled / Draft. */
export function RecordPill({ status }: { status: string }) {
  return <Pill tone={status === "Live" ? undefined : status === "Draft" ? "grey" : "gold"}>{status}</Pill>;
}

/** A dashboard number that links to its list (design: .card.stat.tile). */
export function Tile({ value, label, href }: { value: number | string; label: string; href: string }) {
  return (
    <Link className="card stat tile" href={href}>
      <b>{value}</b>
      <small>{label}</small>
    </Link>
  );
}

/** Scrolling table frame (design: .tablewrap). */
export function TableWrap({ head, children, id }: { head: ReactNode[]; children: ReactNode; id?: string }) {
  return (
    <div className="tablewrap" id={id}>
      <table>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** Status dot (available / hold / sold). */
export const Dot = ({ status }: { status: string }) => <span className={`dot s-${status}`} />;

/* ---------- Filter bars (GET forms) ---------- */

/** A labelled select in a filter bar (design: .frow .field). */
export function FilterSelect({ name, label, value, options, id }: { name: string; label: string; value: string; options: [string, string][]; id?: string }) {
  const fid = id ?? `f-${name}`;
  return (
    <label className="field" htmlFor={fid}>
      {label}
      <select id={fid} name={name} defaultValue={value}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FilterSearch({ value, placeholder, name = "q", label = "Search" }: { value: string; placeholder: string; name?: string; label?: string }) {
  return (
    <label className="field" htmlFor={`f-${name}`}>
      {label}
      <input id={`f-${name}`} name={name} defaultValue={value} placeholder={placeholder} />
    </label>
  );
}

/** The design's "Apply" for GET filter bars. */
export const filterButton = "btn ghost sm";
