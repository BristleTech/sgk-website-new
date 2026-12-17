/**
 * DASHBOARD CHART TILES: the four top numbers drawn as small charts.
 *   Leads           bars per day for the last 14 days, today in full colour
 *   Visits          bars per day this week (Mon to Sun), today in full colour
 *   Plots sold      a ring: sold plots out of all plots
 *   Plots on hold   a ring: plots on hold out of all plots
 * Each tile still says its number in words and links to its list. Hover a bar
 * (or focus the tile) for the exact count; the SVGs have text alternatives.
 * Plain SVG with the design's colours, so it draws on the server.
 */
import Link from "next/link";

const W = 220;
const H = 64;

/** Bar path with a 4px rounded top, anchored to the baseline. */
function bar(x: number, w: number, h: number): string {
  if (h <= 0) return "";
  const r = Math.min(4, w / 2, h);
  const y = H - h;
  return `M${x},${H} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${H} Z`;
}

type Bar = { key: string; label: string; tip: string; n: number; now?: boolean };

function Bars({ bars, title }: { bars: Bar[]; title: string }) {
  const max = Math.max(1, ...bars.map((b) => b.n));
  const gap = 2;
  const w = (W - gap * (bars.length - 1)) / bars.length;
  return (
    <svg className="dc-svg" viewBox={`0 -2 ${W} ${H + 18}`} role="img" aria-label={title}>
      <line x1="0" x2={W} y1={H + 0.5} y2={H + 0.5} stroke="var(--line)" />
      {bars.map((b, i) => {
        const x = i * (w + gap);
        const h = b.n ? Math.max(3, (b.n / max) * (H - 4)) : 0;
        return (
          <g key={b.key} className="dc-bar">
            <title>{b.tip}</title>
            {/* hit area bigger than the mark */}
            <rect x={x} y={0} width={w} height={H} fill="transparent" />
            <path d={bar(x, w, h)} fill="var(--accent)" fillOpacity={b.now ? 1 : 0.4} />
            {b.label && (
              <text
                x={i === 0 && bars.length > 7 ? x : i === bars.length - 1 && bars.length > 7 ? x + w : x + w / 2}
                y={H + 13}
                textAnchor={i === 0 && bars.length > 7 ? "start" : i === bars.length - 1 && bars.length > 7 ? "end" : "middle"}
                className="dc-axis"
                fontWeight={b.now ? 600 : 400}
              >
                {b.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Ring({ part, total, colour, title }: { part: number; total: number; colour: string; title: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const share = total ? part / total : 0;
  return (
    <svg className="dc-ring" viewBox="0 0 64 64" role="img" aria-label={title}>
      <title>{title}</title>
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--line)" strokeWidth="8" />
      {part > 0 && (
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={colour}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${Math.max(0.5, share * c - 0.01)} ${c}`}
          transform="rotate(-90 32 32)"
        />
      )}
      <text x="32" y="36" textAnchor="middle" className="dc-pct">
        {Math.round(share * 100)}%
      </text>
    </svg>
  );
}

function Tile({ href, label, value, note, children }: { href: string; label: string; value: number; note: string; children: React.ReactNode }) {
  return (
    <Link className="card tile dchart" href={href}>
      <span className="dc-head">
        <small>{label}</small>
        <b className="num">{value}</b>
      </span>
      {children}
      <span className="meta dc-note">{note}</span>
    </Link>
  );
}

const dayName = (k: string, opts: Intl.DateTimeFormatOptions) => new Date(`${k}T00:00:00Z`).toLocaleDateString("en-IN", { ...opts, timeZone: "UTC" });
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function LeadsTile({ days, href }: { days: { day: string; n: number }[]; href: string }) {
  const today = days.at(-1);
  const total = days.reduce((s, d) => s + d.n, 0);
  return (
    <Tile href={href} label="Leads today" value={today?.n ?? 0} note={`${plural(total, "lead", "leads")} in the last ${days.length} days`}>
      <Bars
        title={`Leads per day, last ${days.length} days: ${days.map((d) => `${dayName(d.day, { day: "numeric", month: "short" })} ${d.n}`).join(", ")}`}
        bars={days.map((d, i) => ({
          key: d.day,
          n: d.n,
          now: i === days.length - 1,
          label: i === 0 ? dayName(d.day, { day: "numeric", month: "short" }) : i === days.length - 1 ? "Today" : "",
          tip: `${dayName(d.day, { weekday: "short", day: "numeric", month: "short" })}: ${plural(d.n, "lead", "leads")}`,
        }))}
      />
    </Tile>
  );
}

export function VisitsTile({ days, today, href }: { days: { day: string; n: number }[]; today: string; href: string }) {
  const total = days.reduce((s, d) => s + d.n, 0);
  return (
    <Tile href={href} label="Visits this week" value={total} note={`${plural(days.find((d) => d.day === today)?.n ?? 0, "visit", "visits")} today`}>
      <Bars
        title={`Site visits this week: ${days.map((d) => `${dayName(d.day, { weekday: "short" })} ${d.n}`).join(", ")}`}
        bars={days.map((d) => ({
          key: d.day,
          n: d.n,
          now: d.day === today,
          label: dayName(d.day, { weekday: "short" }).slice(0, 1),
          tip: `${dayName(d.day, { weekday: "short", day: "numeric", month: "short" })}: ${plural(d.n, "visit", "visits")}`,
        }))}
      />
    </Tile>
  );
}

export function RingTile({
  href,
  label,
  part,
  total,
  colour,
  rows,
}: {
  href: string;
  label: string;
  part: number;
  total: number;
  colour: string;
  rows: { name: string; n: number }[];
}) {
  const top = [...rows].sort((a, b) => b.n - a.n).filter((r) => r.n > 0).slice(0, 3);
  return (
    <Tile href={href} label={label} value={part} note={`${part} of ${plural(total, "plot", "plots")}`}>
      <span className="dc-ringrow">
        <Ring part={part} total={total} colour={colour} title={`${label}: ${part} of ${total} plots`} />
        <span className="dc-list">
          {top.map((r) => (
            <span key={r.name}>
              <span className="dc-name">{r.name}</span> <b className="num">{r.n}</b>
            </span>
          ))}
          {!top.length && <span className="meta">None yet</span>}
        </span>
      </span>
    </Tile>
  );
}
