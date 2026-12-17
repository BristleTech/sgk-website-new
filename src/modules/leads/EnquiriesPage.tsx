/**
 * ENQUIRIES (/admin/enquiries): partner, JD / JV land and investment
 * enquiries, with every answer from the form. Each one is also a lead in the
 * CRM. Sales and Super admin can change the status, add notes and reply on
 * WhatsApp (notes and replies need CRM: edit).
 */
import Link from "next/link";
import { getLeadFollowUp } from "@/lib/content";
import { can, levelFor } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { AHead, FilterSearch, FilterSelect, filterButton, fmtShort, Pill, RoNote, StagePill, TableWrap } from "@/modules/admin/ui";
import { detailLabel, ENQUIRY_SOURCES, LEAD_STAGES, leadRef, sourceLabel } from "./constants";
import { listLeads, type LeadFilter } from "./data";
import { NoteForm } from "./NoteForm";
import { replyLink } from "./reply";
import { ReplyOnWhatsApp } from "./ReplyOnWhatsApp";
import { StageSelect } from "./StageSelect";

export async function EnquiriesPage({ session, filter }: { session: Session; filter: LeadFilter }) {
  const rows = await listLeads(session, { ...filter, sources: ENQUIRY_SOURCES }, "enquiries");
  const canStatus = can(session.role, "enquiries", "status");
  const canOpen = can(session.role, "crm", "view");
  const canWork = can(session.role, "crm", "edit");
  const followUp = canWork ? await getLeadFollowUp() : null;
  const filtered = !!(filter.q || filter.stage || filter.source);

  return (
    <>
      <AHead title="Enquiries" sub="Channel partner, JD / JV and investment enquiries from the website. Each one is also a lead in the CRM, and the team was emailed when it arrived." />
      <RoNote level={levelFor(session.role, "enquiries")} statusText="Your role can update an enquiry's status only." />

      <div className="card" style={{ display: "grid", gap: 10 }}>
      <form className="frow" action="/admin/enquiries">
        <FilterSearch value={filter.q ?? ""} placeholder="Name, phone, email" />
        <FilterSelect name="source" label="Type" value={filter.source ?? ""} options={[["", "All types"], ...ENQUIRY_SOURCES.map((s): [string, string] => [s, sourceLabel(s)])]} />
        <FilterSelect name="stage" label="Status" value={filter.stage ?? ""} options={[["", "All"], ...LEAD_STAGES.map((s): [string, string] => [s, s])]} />
        <button type="submit" className={filterButton}>
          Apply
        </button>
        {filtered && (
          <Link href="/admin/enquiries" className="btn ghost sm">
            Clear
          </Link>
        )}
      </form>

      <TableWrap head={["When", "Type", "Contact", "Details", "Status"]}>
        {rows.map((q) => (
          <tr key={q.id}>
            <td className="meta">
              {fmtShort(q.createdAt)}
              <br />
              {canOpen ? (
                <Link href={`/admin/crm/${q.id}`} className="mono">
                  {leadRef(q.id)}
                </Link>
              ) : (
                <span className="mono">{leadRef(q.id)}</span>
              )}
            </td>
            <td>
              <Pill tone={q.source === "jd-jv" ? undefined : q.source === "partner" ? "grey" : "gold"}>{sourceLabel(q.source)}</Pill>
            </td>
            <td>
              <b>{q.name}</b>
              <br />
              <span className="meta num">{q.mobile}</span>
              {q.email && (
                <>
                  <br />
                  <a href={`mailto:${q.email}`} className="meta">
                    {q.email}
                  </a>
                </>
              )}
            </td>
            <td className="meta" style={{ maxWidth: 360, overflowWrap: "anywhere" }}>
              {Object.entries(q.details).map(([k, v]) => (
                <div key={k}>
                  <b>{detailLabel(k)}:</b> {v.length > 160 ? `${v.slice(0, 160)}…` : v}
                </div>
              ))}
            </td>
            <td>
              <div style={{ display: "grid", gap: 8 }}>
                {canStatus ? <StageSelect id={q.id} stage={q.stage} label={`Status of ${leadRef(q.id)}`} /> : <StagePill stage={q.stage} />}
                {followUp &&
                  (() => {
                    const href = replyLink(q, session.fullName, followUp);
                    return href ? <ReplyOnWhatsApp id={q.id} href={href} compact /> : null;
                  })()}
                {canWork && (
                  <details className="meta">
                    <summary style={{ cursor: "pointer", fontWeight: 600 }}>Add a note</summary>
                    <div style={{ marginTop: 8, minWidth: 240 }}>
                      <NoteForm id={q.id} />
                    </div>
                  </details>
                )}
              </div>
            </td>
          </tr>
        ))}
        {rows.length === 0 && (
          <tr>
            <td colSpan={5} className="meta">
              {filtered ? "No enquiries match these filters." : "No enquiries yet. They come from the Channel Partner and Opportunities pages."}
            </td>
          </tr>
        )}
      </TableWrap>
      </div>
    </>
  );
}
