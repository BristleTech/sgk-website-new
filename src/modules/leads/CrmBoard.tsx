"use client";

/**
 * CRM LEADS, made simple:
 *   - The pipeline across the top shows every stage in order with its count.
 *     Click a stage to see only those leads.
 *   - Quick filters: my leads, not assigned, waiting 24 h+ for a first call,
 *     follow-ups due, created today.
 *   - Board (a column per stage) or List. Each card says what to do next and
 *     has a Call link and a "Move to" menu (works on phones; dragging works too).
 * Open a lead for its page: WhatsApp reply, notes, assignee, follow-up date.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { telLink } from "@/lib/format";
import { downloadCsv } from "@/modules/admin/csv";
import { useToast } from "@/modules/admin/Toast";
import { ago, fmtDay } from "@/modules/admin/ui";
import { isLeadStage, LEAD_SOURCES, LEAD_STAGES, type CrmQuick, leadRef, OPEN_STAGES, sourceLabel, STAGE_GUIDE, type LeadStage } from "./constants";
import { setLeadStage } from "./actions";

export type BoardLead = {
  id: number;
  name: string;
  mobile: string;
  source: string;
  projectName: string | null;
  plotNo: number | null;
  stage: string;
  assignedTo: string | null;
  assigneeName: string | null;
  followUp: string | null;
  visitDate: string | null;
  visitSlot: string | null;
  /** Who last worked on the lead (a change or a note), and when. Null: nobody yet. */
  lastBy: string | null;
  lastAt: string | null;
  lastWhat: string | null;
  createdAt: string;
  createdDay: string;
};

type Quick = CrmQuick;

/** Filters to open the board with (from links such as the dashboard's: ?who=me&quick=due&stage=New). */
export type BoardStart = { quick: Quick; stage: LeadStage | ""; person: string };

const H = 3600e3;
const stale = (l: BoardLead, now: number) => l.stage === "New" && now - new Date(l.createdAt).getTime() > 24 * H;
const fresh = (l: BoardLead, now: number) => l.source !== "staff" && now - new Date(l.createdAt).getTime() < 30 * 60e3;
const projectText = (l: BoardLead) => (l.projectName ? l.projectName + (l.plotNo ? ` · plot ${l.plotNo}` : "") : "No project yet");
const tone = (s: string) => (s === "Lost" ? "lost" : s === "New" ? "new" : "work");

export function CrmBoard({
  leads,
  me,
  canEdit,
  today,
  start: initial,
  now,
}: {
  leads: BoardLead[];
  me: string;
  canEdit: boolean;
  today: string;
  start: BoardStart;
  now: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const [, start] = useTransition();
  const [view, setView] = useState<"board" | "list">("board");
  const [quick, setQuick] = useState<Quick>(initial.quick);
  const [stage, setStage] = useState<LeadStage | "">(initial.stage);
  const [showLost, setShowLost] = useState(false);
  const [q, setQ] = useState("");
  const [src, setSrc] = useState("");
  const [person, setPerson] = useState(initial.person);
  const [moved, setMoved] = useState<Record<number, string>>({});
  const [over, setOver] = useState("");

  const stageOf = (l: BoardLead) => moved[l.id] ?? l.stage;
  const isOpen = (l: BoardLead) => OPEN_STAGES.includes(stageOf(l) as LeadStage);
  const due = (l: BoardLead) => !!l.followUp && l.followUp <= today && isOpen(l);
  const quickTest: Record<Quick, (l: BoardLead) => boolean> = {
    "": () => true,
    mine: (l) => l.assignedTo === me,
    unassigned: (l) => !l.assignedTo && isOpen(l),
    waiting: (l) => stageOf(l) === "New" && stale(l, now),
    due,
    today: (l) => l.createdDay === today,
  };
  const term = q.trim().toLowerCase();
  // Every website form (and "Added by staff"), with how many leads came from it; any unknown old source too.
  const sourceCount = (s: string) => leads.filter((l) => l.source === s).length;
  const sources = [...new Set([...Object.keys(LEAD_SOURCES), ...leads.map((l) => l.source)])];
  const people = [...new Map(leads.filter((l) => l.assignedTo).map((l) => [l.assignedTo!, l.assigneeName ?? "Staff"])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  // Keep the chosen person in the menu even when none of the leads is theirs yet.
  if (person && person !== "none" && !people.some(([id]) => id === person)) people.push([person, person === me ? "Me" : "Staff"]);
  // Everything except the stage choice: the pipeline counts use this.
  const base = leads.filter(
    (l) =>
      quickTest[quick](l) &&
      (!src || l.source === src) &&
      (!person || (person === "none" ? !l.assignedTo : l.assignedTo === person)) &&
      (!term || `${l.name} ${l.mobile} ${sourceLabel(l.source)} ${leadRef(l.id)} ${l.projectName ?? ""}`.toLowerCase().includes(term)),
  );
  const list = stage ? base.filter((l) => stageOf(l) === stage) : base;
  const count = (s: string) => base.filter((l) => stageOf(l) === s).length;
  const waitingN = leads.filter(quickTest.waiting).length;
  const dueN = leads.filter(due).length;

  function move(id: number, to: string) {
    const l = leads.find((x) => x.id === id);
    if (!l || stageOf(l) === to || !isLeadStage(to)) return;
    const before = stageOf(l);
    setMoved((m) => ({ ...m, [id]: to }));
    start(async () => {
      const r = await setLeadStage(id, to);
      if (!r.ok) {
        setMoved((m) => ({ ...m, [id]: before }));
        toast.show(r.error);
        return;
      }
      toast.show(`${l.name} moved to ${to}.`);
      router.refresh();
    });
  }

  function csv() {
    downloadCsv("leads", [
      ["ID", "Name", "Mobile", "Source", "Project", "Plot", "Stage", "In charge", "Last update by", "Last update at", "Follow-up", "Created"],
      ...list.map((l) => [leadRef(l.id), l.name, l.mobile, sourceLabel(l.source), l.projectName ?? "", l.plotNo ?? "", stageOf(l), l.assigneeName ?? "", l.lastBy ?? "", l.lastAt ?? "", l.followUp ?? "", l.createdAt]),
    ]);
  }

  /** The next step on a card: a visit date, a follow-up date, or the stage's usual next step. */
  function nextStep(l: BoardLead) {
    const s = stageOf(l) as LeadStage;
    if (s === "Visit scheduled" && l.visitDate) return { text: `Visit ${fmtDay(l.visitDate)}${l.visitSlot ? `, ${l.visitSlot}` : ""}`, late: false };
    if (l.followUp && isOpen(l)) return { text: `Follow up ${l.followUp === today ? "today" : fmtDay(l.followUp)}`, late: l.followUp <= today };
    return { text: STAGE_GUIDE[s]?.next ?? "", late: false };
  }

  const open = (id: number) => router.push(`/admin/crm/${id}`);
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  const moveMenu = (l: BoardLead) =>
    canEdit && (
      <select className="mini-in crm-move" aria-label={`Move ${l.name} to another stage`} value={stageOf(l)} onClick={stop} onKeyDown={stop} onChange={(e) => move(l.id, e.target.value)}>
        {LEAD_STAGES.map((s) => (
          <option key={s} value={s}>
            {s === stageOf(l) ? `Stage: ${s}` : `Move to ${s}`}
          </option>
        ))}
      </select>
    );

  const QUICK: [Quick, string, number?][] = [
    ["", "All leads"],
    ["mine", "My leads"],
    ["unassigned", "Not assigned"],
    ["waiting", "Waiting 24 h+ for a call", waitingN],
    ["due", "Follow-ups due", dueN],
    ["today", "Came in today"],
  ];

  const columns = stage ? [stage] : LEAD_STAGES.filter((s) => s !== "Lost" || showLost);

  return (
    <>
      {/* The pipeline: every stage in order, with counts. Click one to see only those. */}
      <div className="pipe" role="group" aria-label="Stages, in order. Choose one to see only those leads.">
        {LEAD_STAGES.map((s, i) => (
          <span key={s} className="pipe-step">
            {i > 0 && (
              <span className="pipe-arrow" aria-hidden="true">
                ›
              </span>
            )}
            <button
              type="button"
              className={`pipe-btn ${tone(s)}${stage === s ? " on" : ""}`}
              aria-pressed={stage === s}
              title={`${STAGE_GUIDE[s].means}. Next: ${STAGE_GUIDE[s].next}.`}
              onClick={() => setStage(stage === s ? "" : s)}
            >
              <span>{s}</span>
              <b className="num">{count(s)}</b>
            </button>
          </span>
        ))}
      </div>

      <div className="crm-bar">
        <label className="crm-search" htmlFor="crmQ">
          <span className="sr-only">Search leads</span>
          <input id="crmQ" value={q} placeholder="Search name, mobile, L-1001, project" onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="chips" role="group" aria-label="Quick filters">
          {QUICK.map(([k, label, n]) => (
            <button key={k || "all"} type="button" className={`chip${quick === k ? " on" : ""}${n ? " warn" : ""}`} aria-pressed={quick === k} onClick={() => setQuick(k)}>
              {label}
              {n !== undefined && <b className="num"> {n}</b>}
            </button>
          ))}
        </div>
        <div className="tbar">
          <select className="mini-in" aria-label="Salesperson in charge" value={person} onChange={(e) => setPerson(e.target.value)} style={{ width: "auto" }}>
            <option value="">Any salesperson</option>
            {people.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            <option value="none">Not assigned</option>
          </select>
          <select
            className="mini-in"
            aria-label="Which form the lead came from"
            title="Which form the lead came from"
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            style={{ width: "auto" }}
          >
            <option value="">Came from: all forms ({leads.length})</option>
            {sources.map((s) => (
              <option key={s} value={s} disabled={!sourceCount(s) && src !== s}>
                {sourceLabel(s)} ({sourceCount(s)})
              </option>
            ))}
          </select>
          <div className="seg" role="group" aria-label="View">
            <button type="button" className={view === "board" ? "on" : undefined} aria-pressed={view === "board"} onClick={() => setView("board")}>
              Board
            </button>
            <button type="button" className={view === "list" ? "on" : undefined} aria-pressed={view === "list"} onClick={() => setView("list")}>
              List
            </button>
          </div>
          <button type="button" className="btn ghost sm" onClick={csv}>
            Export
          </button>
        </div>
      </div>

      {(stage || quick || src || person || term) && (
        <p className="meta">
          Showing {list.length} of {leads.length} leads{stage ? ` in ${stage}` : ""}.{" "}
          <button
            type="button"
            className="linkish"
            onClick={() => {
              setStage("");
              setQuick("");
              setSrc("");
              setPerson("");
              setQ("");
            }}
          >
            Clear filters
          </button>
        </p>
      )}

      {view === "list" ? (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Lead</th>
                <th>Mobile</th>
                <th>Interested in</th>
                <th>Stage</th>
                <th>Next step</th>
                <th>In charge</th>
                <th>Last update</th>
                <th>Came in</th>
              </tr>
            </thead>
            <tbody>
              {list.map((l) => {
                const n = nextStep(l);
                return (
                  <tr key={l.id} className="clk" tabIndex={0} onClick={() => open(l.id)} onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && open(l.id)}>
                    <td>
                      <Link href={`/admin/crm/${l.id}`} onClick={stop}>
                        <b>{l.name}</b>
                      </Link>
                      <br />
                      <span className="meta mono">{leadRef(l.id)}</span> <span className="meta">· {sourceLabel(l.source)}</span>
                    </td>
                    <td className="num">
                      <a href={telLink(`+91${l.mobile}`)} onClick={stop}>
                        {l.mobile}
                      </a>
                    </td>
                    <td>{projectText(l)}</td>
                    <td>{moveMenu(l) || <span className={`stg ${tone(stageOf(l))}`}>{stageOf(l)}</span>}</td>
                    <td className={n.late ? "crm-late" : undefined}>{n.text}</td>
                    <td>{l.assigneeName ?? <span className="meta">Nobody yet</span>}</td>
                    <td title={l.lastWhat ?? undefined}>{l.lastBy ? <>{l.lastBy}<br /><span className="meta">{ago(l.lastAt!, now)}</span></> : <span className="meta">Not handled yet</span>}</td>
                    <td className="meta">{ago(l.createdAt, now)}</td>
                  </tr>
                );
              })}
              {!list.length && (
                <tr>
                  <td colSpan={8} className="meta">
                    {leads.length ? "No leads match these filters." : "No leads yet. They arrive from the forms on the website, or add one with New lead."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className={`crm-board${columns.length === 1 ? " one" : ""}`}>
            {columns.map((s) => {
              const cards = list.filter((l) => stageOf(l) === s);
              return (
                <section
                  key={s}
                  className={`crm-col ${tone(s)}${over === s ? " over" : ""}`}
                  aria-label={`${s}: ${cards.length}`}
                  onDragOver={(e) => {
                    if (!canEdit) return;
                    e.preventDefault();
                    setOver(s);
                  }}
                  onDragLeave={() => setOver((o) => (o === s ? "" : o))}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver("");
                    const id = Number(e.dataTransfer.getData("text/plain"));
                    if (canEdit && id) move(id, s);
                  }}
                >
                  <header>
                    <h4>
                      {s} <span className="num">{cards.length}</span>
                    </h4>
                    <span className="meta">{STAGE_GUIDE[s].means}</span>
                  </header>
                  {cards.map((l) => {
                    const n = nextStep(l);
                    return (
                      <div
                        key={l.id}
                        role="button"
                        tabIndex={0}
                        className={`crm-card${fresh(l, now) ? " fresh" : ""}`}
                        draggable={canEdit}
                        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(l.id))}
                        onClick={() => open(l.id)}
                        onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && open(l.id)}
                      >
                        <div className="crm-card-h">
                          <b>{l.name}</b>
                          {fresh(l, now) && <span className="badge gold">New</span>}
                          {stale(l, now) && <span className="badge">24 h+</span>}
                        </div>
                        <span className="meta">{projectText(l)}</span>
                        {n.text && <span className={`crm-next${n.late ? " late" : ""}`}>→ {n.text}</span>}
                        <span className="crm-who">
                          <span className="meta">In charge</span> <b>{l.assigneeName ?? "Not assigned"}</b>
                        </span>
                        <span className="crm-who" title={l.lastWhat ?? undefined}>
                          <span className="meta">Last update</span> {l.lastBy ? <b>{l.lastBy}</b> : <span className="meta">nobody yet</span>}
                          {l.lastAt && <span className="meta"> · {ago(l.lastAt, now)}</span>}
                        </span>
                        <span className="meta">
                          Came in {ago(l.createdAt, now)} · {sourceLabel(l.source)}
                        </span>
                        <div className="crm-card-f">
                          <a className="btn ghost sm" href={telLink(`+91${l.mobile}`)} onClick={stop}>
                            Call
                          </a>
                          {moveMenu(l)}
                        </div>
                      </div>
                    );
                  })}
                  {!cards.length && <p className="meta crm-empty">{canEdit ? "None. Drag a card here, or use Move to." : "None."}</p>}
                </section>
              );
            })}
          </div>
          <p className="meta">
            {canEdit ? "Change a stage with Move to on a card, or drag the card to another column. Click a card for the full lead." : "Click a card for the full lead."}{" "}
            {!stage && (
              <button type="button" className="linkish" onClick={() => setShowLost((v) => !v)}>
                {showLost ? "Hide Lost" : `Show Lost (${count("Lost")})`}
              </button>
            )}
          </p>
        </>
      )}
      {leads.length === 300 && <p className="meta">Showing the newest 300 leads.</p>}
      {toast.node}
    </>
  );
}
