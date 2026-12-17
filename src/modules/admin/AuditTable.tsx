"use client";

/** The audit log table (design: aAudit): record type filter, search and CSV. */
import Link from "next/link";
import { useState } from "react";
import { leadRef } from "@/modules/leads/constants";
import { downloadCsv } from "./csv";
import type { AuditRow } from "./data";

type Row = Omit<AuditRow, "at"> & { at: string };
import { fmtWhen } from "./ui";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function recordLink(a: Row) {
  if (a.entity === "lead") return <Link href={`/admin/crm/${a.entityId}`} className="mono">{leadRef(Number(a.entityId))}</Link>;
  if (a.entity === "project") return <Link href={`/admin/projects/${a.entityId}`} className="mono">{a.entityId}</Link>;
  if (a.entity === "plot") {
    const [pid, no] = a.entityId.split("#");
    return <Link href={`/admin/projects/${pid}/plots${no ? `?sel=${no}` : ""}`} className="mono">{no ? `${pid} · plot ${no}` : pid}</Link>;
  }
  if (a.entity === "pricing") return <Link href={`/admin/projects/${a.entityId}/plots?view=pricing`} className="mono">{a.entityId}</Link>;
  return <span className="mono">{a.entityId}</span>;
}

export function AuditTable({ rows, csv }: { rows: Row[]; csv: boolean }) {
  const [ent, setEnt] = useState("");
  const [q, setQ] = useState("");
  const types = [...new Set(rows.map((r) => r.entity))].sort();
  const term = q.trim().toLowerCase();
  const list = rows.filter((a) => (!ent || a.entity === ent) && (!term || `${a.summary} ${a.by} ${a.entity} ${a.entityId}`.toLowerCase().includes(term)));
  return (
    <>
      <div className="frow">
        <label className="field" htmlFor="auEnt">
          Record type
          <select id="auEnt" value={ent} onChange={(e) => setEnt(e.target.value)}>
            <option value="">All</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {cap(t)}
              </option>
            ))}
          </select>
        </label>
        <label className="field" htmlFor="auQ">
          Search
          <input id="auQ" value={q} placeholder="Action, person or record" onChange={(e) => setQ(e.target.value)} />
        </label>
        {csv && (
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => downloadCsv("audit-log", [["When", "Who", "Record type", "Record", "Change"], ...list.map((a) => [a.at, a.by, a.entity, a.entityId, a.summary])])}
          >
            CSV
          </button>
        )}
      </div>
      <div className="tablewrap" id="auTable">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>Record</th>
              <th>Change</th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td className="meta">{fmtWhen(a.at)}</td>
                <td>{a.by}</td>
                <td>
                  <span className="pill grey">{cap(a.entity)}</span> {recordLink(a)}
                </td>
                <td>{a.summary}</td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td colSpan={4} className="meta">
                  {rows.length ? "Nothing matches." : "Nothing recorded yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
