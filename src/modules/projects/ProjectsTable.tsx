"use client";

/** The Projects list (design: aProjects): search, record-status filter, table and CSV. */
import Link from "next/link";
import { useState } from "react";
import { downloadCsv } from "@/modules/admin/csv";
import { ago, RecordPill } from "@/modules/admin/ui";
import type { ProjectListRow } from "./data";

const record = (p: ProjectListRow) => (p.published ? "Live" : "Draft");

export function ProjectsTable({ rows, csvButton }: { rows: ProjectListRow[]; csvButton?: boolean }) {
  const [q, setQ] = useState("");
  const [st, setSt] = useState("");
  const term = q.trim().toLowerCase();
  const list = rows.filter((p) => (!term || `${p.name} ${p.city} ${p.slug}`.toLowerCase().includes(term)) && (!st || record(p) === st));

  function csv() {
    downloadCsv("projects", [
      ["Project", "Slug", "Record", "City", "Plots", "Available", "Held", "Sold", "Last change"],
      ...list.map((p) => [p.name, p.slug, record(p), p.city, p.plots, p.available, p.hold, p.sold, new Date(p.updatedAt).toISOString()]),
    ]);
  }

  return (
    <>
      <div className="frow">
        <label className="field" htmlFor="apQ">
          Search
          <input id="apQ" value={q} placeholder="Name, city or slug" onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="field" htmlFor="apSt">
          Record status
          <select id="apSt" value={st} onChange={(e) => setSt(e.target.value)}>
            {["", "Draft", "Live"].map((s) => (
              <option key={s} value={s}>
                {s || "All"}
              </option>
            ))}
          </select>
        </label>
        {csvButton && (
          <button type="button" className="btn ghost sm" onClick={csv}>
            Download CSV
          </button>
        )}
      </div>
      <div className="tablewrap" id="apTable">
        <table>
          <thead>
            <tr>
              {["Project", "Record", "City", "Plots", "Available", "Held", "Sold", "Last change"].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>
                  <Link href={`/admin/projects/${p.id}`}>
                    <b>{p.name}</b>
                  </Link>
                  <br />
                  <span className="meta mono">{p.slug}</span>
                </td>
                <td>
                  <RecordPill status={record(p)} />
                </td>
                <td>{p.city || "—"}</td>
                {[p.plots, p.available, p.hold, p.sold].map((n, i) => (
                  <td key={i} className="num">
                    {n}
                  </td>
                ))}
                <td className="meta">{ago(p.updatedAt)}</td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td colSpan={9} className="meta">
                  {rows.length ? "No projects match." : "No projects yet. Load the samples with npm run db:seed, or press New project."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
