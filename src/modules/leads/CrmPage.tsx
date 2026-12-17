/**
 * CRM (/admin/crm?tab=leads|visits|holds), laid out like the design.
 *   Leads               Board | Table, filters, drag to change stage (CrmBoard)
 *   Visits calendar     site-visit bookings by day and time slot (?mode=week|day&d=YYYY-MM-DD)
 *   Plots on hold       plots on hold now; hold requests with
 *                       expiry times come in a later update
 * Open a lead for its page: call, WhatsApp, stage, notes.
 */
import Link from "next/link";
import { getProjects, getVisitSlots } from "@/lib/content";
import { can, levelFor } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { AHead, ago, Dot, RoNote, Seg } from "@/modules/admin/ui";
import { listHeldPlots } from "@/modules/projects/data";
import { PLOT_STATUS_LABEL, type PlotStatus } from "@/types/content";
import { CrmBoard } from "./CrmBoard";
import { isCrmQuick, isLeadStage } from "./constants";
import { lastActivity, listLeads, listVisits, type VisitRow } from "./data";
import { NewLeadButton } from "./NewLeadButton";

export type CrmTab = "leads" | "visits" | "holds";

const TABS: [CrmTab, string][] = [
  ["leads", "Leads"],
  ["visits", "Site visits"],
  ["holds", "Plots on hold"],
];

const TAB_HELP: Record<CrmTab, string> = {
  leads: "Everyone who asked about a plot, from every website form, phone call or walk-in. Move each lead along the stages until a plot is on hold for them, or they drop out (Lost).",
  visits: "Site visits booked on the website, by day and time. Click a name to open the lead.",
  holds: "Plots kept for a buyer (Hold) right now.",
};

/* Dates as "YYYY-MM-DD" in Indian time. */
const istDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const addDays = (k: string, n: number) => {
  const d = new Date(`${k}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const weekStart = (k: string) => addDays(k, -((new Date(`${k}T00:00:00Z`).getUTCDay() + 6) % 7));
const dayLabel = (k: string) => new Date(`${k}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const mins = (t: string) => {
  const m = t.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i);
  if (!m) return 9999;
  let h = Number(m[1]);
  if (m[3]) h = (h % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0);
  return h * 60 + Number(m[2]);
};
/** The time this page is drawn (server components draw once per request). */
const requestTime = () => Date.now();

const visitState = (stage: string) =>
  stage === "Lost" ? "cancelled" : stage === "New" || stage === "Contacted" ? "requested" : stage === "Visit scheduled" ? "confirmed" : "completed";

export async function CrmPage({ session, tab, query }: { session: Session; tab: CrmTab; query: Record<string, string> }) {
  const canEdit = can(session.role, "crm", "edit");
  const projects = canEdit && tab === "leads" ? await getProjects() : [];

  let body: React.ReactNode;
  if (tab === "leads") {
    const rows = await listLeads(session, {});
    const last = await lastActivity(rows.map((r) => r.id));
    body = (
      <CrmBoard
        leads={rows.map((l) => ({
          id: l.id,
          name: l.name,
          mobile: l.mobile,
          source: l.source,
          projectName: l.projectName,
          plotNo: l.plotNo,
          stage: l.stage,
          assignedTo: l.assignedTo,
          assigneeName: l.assigneeName,
          followUp: l.followUp,
          visitDate: l.details.date ?? null,
          visitSlot: l.details.slot ?? null,
          lastBy: last.get(l.id)?.by ?? null,
          lastAt: last.get(l.id)?.at.toISOString() ?? null,
          lastWhat: last.get(l.id)?.what ?? null,
          createdAt: new Date(l.createdAt).toISOString(),
          createdDay: istDay(new Date(l.createdAt)),
        }))}
        me={session.userId}
        canEdit={canEdit}
        today={istDay(new Date())}
        start={{
          quick: query.when === "today" ? "today" : isCrmQuick(query.quick) ? query.quick : "",
          stage: isLeadStage(query.stage) ? query.stage : "",
          person: query.who === "me" ? session.userId : query.who === "none" ? "none" : "",
        }}
        now={requestTime()}
      />
    );
  } else if (tab === "visits") {
    body = await Visits(query);
  } else {
    body = await Holds();
  }

  return (
    <>
      <AHead
        title="CRM"
        sub={TAB_HELP[tab]}
        extra={tab === "leads" && canEdit ? <NewLeadButton projects={projects.map((p) => ({ slug: p.slug, name: p.name }))} /> : null}
      />
      <nav className="tabs" aria-label="CRM">
        {TABS.map(([k, l]) => (
          <Link key={k} href={`/admin/crm?tab=${k}`} className={tab === k ? "on" : undefined} aria-current={tab === k ? "page" : undefined}>
            {l}
          </Link>
        ))}
      </nav>
      <RoNote level={levelFor(session.role, "crm")} />
      {body}
    </>
  );
}

/* ---------- Visits calendar ---------- */

async function Visits(query: Record<string, string>) {
  const today = istDay(new Date());
  const mode = query.mode === "day" ? "day" : "week";
  const at = isDay(query.d ?? "") ? query.d! : today;
  const from = mode === "week" ? weekStart(at) : at;
  const days = mode === "week" ? Array.from({ length: 7 }, (_, i) => addDays(from, i)) : [from];
  const [slots, visits] = await Promise.all([getVisitSlots(), listVisits(days[0]!, days[days.length - 1]!)]);
  const cap = Math.max(1, slots.capacity);
  const href = (m: string, d: string) => `/admin/crm?tab=visits&mode=${m}&d=${d}`;
  const step = mode === "week" ? 7 : 1;

  const slotBox = (k: string, t: string) => {
    const list = visits.filter((v) => v.date === k && v.slot === t && visitState(v.stage) !== "cancelled");
    const n = list.length;
    return (
      <div className="wslot" key={t}>
        <span className="sheet-h">
          <b className="num">{t}</b>
          <span className="meta num">
            {n}/{cap}
          </span>
        </span>
        <span className={`cap${n >= cap ? " full" : ""}`}>
          <i style={{ width: `${Math.min(100, (n / cap) * 100)}%` }} />
        </span>
        {list.map((v: VisitRow) => (
          <Link key={v.id} className={`vchip ${visitState(v.stage)}`} href={`/admin/crm/${v.id}`}>
            <b>
              {v.name}
              {v.people ? ` · ${v.people} ${v.people === "1" ? "person" : "people"}` : ""}
            </b>
            <span className="meta">
              {v.projectName ?? "No project"} · {visitState(v.stage)}
            </span>
          </Link>
        ))}
      </div>
    );
  };

  const dayCol = (k: string) => {
    const wd = new Date(`${k}T00:00:00Z`).getUTCDay();
    const closed = slots.blackout.includes(k);
    const base = closed ? [] : (slots.byWeekday[wd] ?? []);
    const extra = [...new Set(visits.filter((v) => v.date === k && !base.includes(v.slot)).map((v) => v.slot))];
    return (
      <div key={k} className={`wday${k === today ? " today" : ""}`}>
        <Link className="dayh" href={href("day", k)}>
          {dayLabel(k)}
        </Link>
        {closed && <span className="meta">Closed (blackout)</span>}
        {[...base, ...extra].sort((a, b) => mins(a) - mins(b)).map((t) => slotBox(k, t))}
      </div>
    );
  };

  return (
    <>
      <div className="tbar">
        <Seg
          items={[
            { href: href("week", at), label: "Week", on: mode === "week" },
            { href: href("day", at), label: "Day", on: mode === "day" },
          ]}
        />
        <Link className="icon-btn" href={href(mode, addDays(from, -step))} aria-label="Previous">
          ‹
        </Link>
        <b>{mode === "week" ? `Week of ${dayLabel(from)}` : dayLabel(from)}</b>
        <Link className="icon-btn" href={href(mode, addDays(from, step))} aria-label="Next">
          ›
        </Link>
        <Link className="btn ghost sm" href={href(mode, today)}>
          Today
        </Link>
        <span className="meta">{cap} groups per slot. Website bookings land here as requested.</span>
      </div>
      <div className={`wk${mode === "day" ? " day" : ""}`}>{days.map(dayCol)}</div>
      <p className="meta">Requested = new or contacted, confirmed = visit scheduled, completed = visited or later. Change it with the lead&apos;s stage.</p>
    </>
  );
}

/* ---------- Holds and bookings ---------- */

async function Holds() {
  const rows = await listHeldPlots();
  return (
    <>
      <p className="meta">
        Plots on hold right now. Change a plot&apos;s status in the plot editor. Hold requests from website users, with 24-hour expiry, come in a
        later update.
      </p>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Plot</th>
              <th>Plot now</th>
              <th>Since</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.projectId}#${r.no}`}>
                <td>{r.projectName}</td>
                <td className="num">{r.no}</td>
                <td>
                  <Dot status={r.status} /> {PLOT_STATUS_LABEL[r.status as PlotStatus] ?? r.status}
                </td>
                <td className="meta">{ago(r.updatedAt)}</td>
                <td>
                  <Link className="btn ghost sm" href={`/admin/projects/${r.projectId}/plots?sel=${r.no}`}>
                    Open in plot editor
                  </Link>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={5} className="meta">
                  No plots are on hold.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
