/**
 * SALESPERSON'S DASHBOARD (/admin for the Sales role; "My work" for admins).
 * Everything here is about the leads given to the signed-in person:
 *   - four numbers: open leads, new (not called yet), follow-ups due, visits today
 *   - "To do today": site visits today, overdue and today's follow-ups, new leads
 *     to call, each with Call and WhatsApp
 *   - my pipeline (leads per stage), my site visits this week, my newest leads
 *   - leads nobody has been given yet, and my updates this week
 * Every number links into the CRM with the matching filter already on.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { getLeadFollowUp } from "@/lib/content";
import { telLink } from "@/lib/format";
import { AHead, ago, fmtDay, StagePill, Tile } from "@/modules/admin/ui";
import type { Session } from "@/modules/auth/session";
import { LEAD_STAGES, leadRef, OPEN_STAGES, sourceLabel, STAGE_GUIDE, type LeadStage } from "./constants";
import { listLeads, salesExtras, type LeadRow } from "./data";
import { replyLink } from "./reply";

const istDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const addDays = (k: string, n: number) => {
  const d = new Date(`${k}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const dayLabel = (k: string) => new Date(`${k}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const firstName = (s: string) => s.trim().split(/\s+/)[0] ?? "";
/** Indian-time hour, for the greeting. */
const istHour = () => Number(new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }));
const greeting = (h: number) => (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
const projectText = (l: LeadRow) => (l.projectName ? l.projectName + (l.plotNo ? ` · plot ${l.plotNo}` : "") : "No project yet");

const crm = (p: Record<string, string>) => `/admin/crm?${new URLSearchParams({ who: "me", ...p })}`;

type Todo = { lead: LeadRow; why: string; tone: "visit" | "late" | "due" | "new"; order: number };

export async function SalesDashboard({ session, switcher }: { session: Session; switcher?: ReactNode }) {
  const [mine, extras, followUp] = await Promise.all([listLeads(session, { mine: true }), salesExtras(session), getLeadFollowUp()]);
  const today = istDay(new Date());
  const weekEnd = addDays(today, 6);
  const isOpen = (l: LeadRow) => OPEN_STAGES.includes(l.stage as LeadStage);
  const open = mine.filter(isOpen);
  const fresh = open.filter((l) => l.stage === "New");
  const due = open.filter((l) => l.followUp && l.followUp <= today);
  const visitsWeek = open
    .filter((l) => l.source === "visit" && l.details.date && l.details.date >= today && l.details.date <= weekEnd)
    .sort((a, b) => `${a.details.date}${a.details.slot ?? ""}`.localeCompare(`${b.details.date}${b.details.slot ?? ""}`));
  const visitsToday = visitsWeek.filter((l) => l.details.date === today);

  // One row per lead, with the most urgent reason.
  const todo = new Map<number, Todo>();
  const add = (t: Todo) => {
    const had = todo.get(t.lead.id);
    if (!had || t.order < had.order) todo.set(t.lead.id, t);
  };
  for (const l of visitsToday) add({ lead: l, why: `Site visit today${l.details.slot ? `, ${l.details.slot}` : ""}`, tone: "visit", order: 0 });
  for (const l of due)
    add(
      l.followUp! < today
        ? { lead: l, why: `Follow-up was due ${fmtDay(l.followUp!)}`, tone: "late", order: 1 }
        : { lead: l, why: "Follow-up today", tone: "due", order: 2 },
    );
  for (const l of fresh) add({ lead: l, why: `New: call them (came in ${ago(l.createdAt)})`, tone: "new", order: 3 });
  const todos = [...todo.values()].sort((a, b) => a.order - b.order || +a.lead.createdAt - +b.lead.createdAt);
  const shown = todos.slice(0, 12);

  const byStage = LEAD_STAGES.map((s) => ({ stage: s, n: mine.filter((l) => l.stage === s).length }));
  const most = Math.max(1, ...byStage.map((s) => s.n));
  const newest = mine.slice(0, 5);

  const callLinks = (l: LeadRow) => {
    const wa = replyLink(l, session.fullName, followUp);
    return (
      <span className="sd-acts">
        <a className="btn ghost sm" href={telLink(l.mobile)}>
          Call
        </a>
        {wa && (
          <a className="btn ghost sm" href={wa} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        )}
      </span>
    );
  };

  return (
    <>
      <AHead
        title={`${greeting(istHour())}${session.fullName ? `, ${firstName(session.fullName)}` : ""}`}
        sub="Your leads, follow-ups and site visits. Every number opens the CRM with that list."
        extra={switcher}
      />

      <div className="grid-4">
        <Tile value={open.length} label="My open leads" href={crm({})} />
        <Tile value={fresh.length} label="New: not called yet" href={crm({ stage: "New" })} />
        <Tile value={due.length} label="Follow-ups due" href={crm({ quick: "due" })} />
        <Tile value={visitsToday.length} label="Site visits today" href={`/admin/crm?tab=visits&mode=day&d=${today}`} />
      </div>

      <div className="card" style={{ display: "grid", gap: 8 }}>
        <div className="sheet-h">
          <h3>To do today</h3>
          <span className="meta">{todos.length ? `${todos.length} ${todos.length === 1 ? "lead" : "leads"}` : ""}</span>
        </div>
        <div className="alist sd-todo">
          {shown.map(({ lead: l, why, tone }) => (
            <div key={l.id}>
              <Link href={`/admin/crm/${l.id}`} className="sd-who">
                <span className={`sd-why t-${tone}`}>{why}</span>
                <b>{l.name}</b> <span className="meta mono">{leadRef(l.id)}</span>
                <br />
                <span className="meta">
                  {projectText(l)} · {l.stage}: {STAGE_GUIDE[l.stage as LeadStage]?.next ?? ""}
                </span>
              </Link>
              {callLinks(l)}
            </div>
          ))}
          {!todos.length && (
            <p className="meta">
              Nothing waiting. {open.length ? "All your leads are up to date." : "New website leads are given to you automatically, or take one that isn't assigned."}
            </p>
          )}
        </div>
        {todos.length > shown.length && (
          <Link className="meta" href={crm({})}>
            See all {todos.length} in the CRM →
          </Link>
        )}
      </div>

      <div className="two">
        <div className="card" style={{ display: "grid", gap: 10 }}>
          <h3>My pipeline</h3>
          <div className="sd-pipe" role="list">
            {byStage.map(({ stage, n }) => (
              <Link key={stage} role="listitem" href={crm({ stage })} className={n ? undefined : "zero"} title={`${stage}: ${STAGE_GUIDE[stage].means}`}>
                <span className="sd-st">{stage}</span>
                <span className="sd-bar" aria-hidden="true">
                  <span style={{ width: `${(n / most) * 100}%` }} className={stage === "Lost" ? "lost" : undefined} />
                </span>
                <b className="num">{n}</b>
              </Link>
            ))}
          </div>
          <p className="meta">{mine.length ? `${mine.length} leads given to you in all.` : "No leads given to you yet."}</p>
        </div>

        <div className="card" style={{ display: "grid", gap: 8 }}>
          <h3>My site visits this week</h3>
          <div className="alist">
            {visitsWeek.map((l) => (
              <Link key={l.id} href={`/admin/crm/${l.id}`}>
                <span>
                  <b>{l.name}</b> · {l.projectName ?? "Site visit"}
                  <br />
                  <span className="meta">
                    {l.details.date === today ? "Today" : dayLabel(l.details.date!)}
                    {l.details.slot ? `, ${l.details.slot}` : ""}
                    {l.details.people ? ` · ${l.details.people} people` : ""}
                  </span>
                </span>
                <StagePill stage={l.stage} />
              </Link>
            ))}
            {!visitsWeek.length && <p className="meta">No site visits booked for your leads in the next 7 days.</p>}
          </div>
          <Link className="meta" href="/admin/crm?tab=visits">
            Open the visits calendar →
          </Link>
        </div>
      </div>

      <div className="two">
        <div className="card" style={{ display: "grid", gap: 8 }}>
          <h3>My newest leads</h3>
          <div className="alist">
            {newest.map((l) => (
              <Link key={l.id} href={`/admin/crm/${l.id}`}>
                <span>
                  <b>{l.name}</b> · {sourceLabel(l.source)}
                  <br />
                  <span className="meta">
                    {projectText(l)} · {ago(l.createdAt)}
                  </span>
                </span>
                <StagePill stage={l.stage} />
              </Link>
            ))}
            {!newest.length && <p className="meta">None yet.</p>}
          </div>
        </div>

        <div className="card" style={{ display: "grid", gap: 10, alignContent: "start" }}>
          <h3>Team</h3>
          <Link className="sd-line" href="/admin/crm?quick=unassigned">
            <b className="num">{extras.unassigned}</b>
            <span>
              {extras.unassigned === 1 ? "open lead has" : "open leads have"} no salesperson yet.
              <span className="meta"> {extras.unassigned ? "Open one and set yourself as in charge." : "Every lead is taken."}</span>
            </span>
          </Link>
          <div className="sd-line">
            <b className="num">{extras.myUpdatesWeek}</b>
            <span>
              {extras.myUpdatesWeek === 1 ? "update" : "updates"} by you in the last 7 days
              <span className="meta"> (stage changes, follow-up dates and notes).</span>
            </span>
          </div>
          <Link className="meta" href="/admin/crm?tab=holds">
            Plots on hold →
          </Link>
        </div>
      </div>
    </>
  );
}
