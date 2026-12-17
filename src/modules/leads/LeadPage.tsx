/**
 * ONE LEAD (/admin/crm/123): contact buttons (call, Reply on WhatsApp, email),
 * all the answers from the website form, the editor (stage, given to,
 * follow-up), notes and the change history. Contact buttons, the editor and
 * "Add a note" are for roles with CRM: edit; Viewer only reads.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLeadFollowUp } from "@/lib/content";
import { telLink } from "@/lib/format";
import { can } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { AHead, fmtDay, fmtWhen, StagePill } from "@/modules/admin/ui";
import { detailLabel, leadRef, sourceLabel } from "./constants";
import { assignableStaff, getLead } from "./data";
import { LeadEditor } from "./LeadEditor";
import { NoteForm } from "./NoteForm";
import { replyLink } from "./reply";
import { ReplyOnWhatsApp } from "./ReplyOnWhatsApp";

export async function LeadPage({ session, id }: { session: Session; id: number }) {
  const found = await getLead(id);
  if (!found) notFound();
  const { lead: l, notes, history } = found;
  // Who last worked on it: the newest change or note.
  const latest = [history[0], notes[0]].filter((x) => !!x).sort((a, b) => +b.at - +a.at)[0];
  const editable = can(session.role, "crm", "edit");
  const staff = editable ? await assignableStaff() : [];
  const wa = editable ? replyLink(l, session.fullName, await getLeadFollowUp()) : null;

  const facts: [string, string][] = [
    ["Source", sourceLabel(l.source)],
    ["Mobile", `+91 ${l.mobile}`],
    ...(l.email ? [["Email", l.email] as [string, string]] : []),
    ...(l.projectName ? [["Project", `${l.projectName}${l.plotNo ? `, plot ${l.plotNo}` : ""}`] as [string, string]] : []),
    ...Object.entries(l.details).map(([k, v]): [string, string] => [detailLabel(k), k === "date" ? fmtDay(v) : v]),
    ["Received", fmtWhen(l.createdAt)],
  ];

  return (
    <>
      <AHead
        title={
          <>
            {l.name}{" "}
            <span style={{ verticalAlign: "middle" }}>
              <StagePill stage={l.stage} />
            </span>
          </>
        }
        sub={
          <p className="meta">
            <Link href="/admin/crm">← All leads</Link> · <span className="mono">{leadRef(l.id)}</span> ·{" "}
            {l.assigneeName ? <>In charge: <b>{l.assigneeName}</b></> : "Not assigned yet"}
            {latest ? <> · Last update by <b>{latest.by}</b>, {fmtWhen(latest.at)}</> : " · Nobody has worked on it yet"}
            {l.followUp ? ` · Follow-up ${fmtDay(l.followUp)}` : ""}
          </p>
        }
        extra={
          editable ? (
            <>
              <a href={telLink(`+91${l.mobile}`)} className="btn sm">
                Call
              </a>
              {wa && <ReplyOnWhatsApp id={l.id} href={wa} refresh />}
              {l.email && (
                <a href={`mailto:${l.email}`} className="btn ghost sm">
                  Email
                </a>
              )}
            </>
          ) : null
        }
      />

      <div className="two">
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3>Details</h3>
            <div className="alist">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <span className="meta">{k}</span>
                  <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", textAlign: "right" }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ display: "grid", gap: 10 }}>
            <h3>Notes</h3>
            {editable && <NoteForm id={l.id} />}
            <div className="alist">
              {notes.map((n) => (
                <div key={n.id}>
                  <span>
                    <span style={{ whiteSpace: "pre-wrap" }}>{n.text}</span>
                    <br />
                    <span className="meta">
                      {n.by} · {fmtWhen(n.at)}
                    </span>
                  </span>
                </div>
              ))}
              {!notes.length && <p className="meta">No notes yet.</p>}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          {editable && (
            <div className="card" style={{ display: "grid", gap: 10 }}>
              <h3>Update this lead</h3>
              <LeadEditor id={l.id} stage={l.stage} assignedTo={l.assignedTo} followUp={l.followUp} staff={staff} />
            </div>
          )}
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3>History</h3>
            <div className="alist">
              {history.map((h) => (
                <div key={h.id}>
                  <span>
                    {h.summary}
                    <br />
                    <span className="meta">
                      {h.by} · {fmtWhen(h.at)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
