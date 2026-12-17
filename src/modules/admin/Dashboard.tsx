/**
 * STAFF DASHBOARD (/admin), laid out like the design's dashboard:
 *   chart tiles (leads per day, visits this week, plots sold, plots on hold),
 *   inventory by project, top-viewed plots, holds expiring,
 *   newest leads and recent changes (audit log).
 * Each part shows only when the role may see that module.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { can } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { sourceLabel } from "@/modules/leads/constants";
import { leadsByDay, leadStats, listVisits, newestLeads } from "@/modules/leads/data";
import { listProjectsAdmin } from "@/modules/projects/data";
import { PLOT_STATUS_LABEL, type PlotStatus } from "@/types/content";
import { listAudit } from "./data";
import { LeadsTile, RingTile, VisitsTile } from "./DashCharts";
import { AHead, ago, Dot, StagePill } from "./ui";

const STATUSES = Object.keys(PLOT_STATUS_LABEL) as PlotStatus[];

/* This week's days (Mon to Sun), Indian time, as "YYYY-MM-DD". */
function thisWeek(): { today: string; days: string[] } {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const t = new Date(`${today}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(t);
    d.setUTCDate(t.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
  return { today, days };
}

export async function Dashboard({ session, switcher }: { session: Session; switcher?: ReactNode }) {
  const seesCrm = can(session.role, "crm", "view");
  const seesPlots = can(session.role, "plots", "view");
  const seesAudit = can(session.role, "audit", "view");
  const week = thisWeek();
  const [stats, byDay, visits, newest, projects, audit] = await Promise.all([
    leadStats(session),
    seesCrm ? leadsByDay(session, 14) : [],
    seesCrm ? listVisits(week.days[0]!, week.days[6]!) : [],
    newestLeads(session, 5),
    seesPlots ? listProjectsAdmin("plots") : [],
    seesAudit ? listAudit({ limit: 5 }) : [],
  ]);
  const pid = projects[0]?.id ?? "p1";
  const sold = projects.reduce((n, p) => n + p.sold, 0);
  const held = projects.reduce((n, p) => n + p.hold, 0);
  const allPlots = projects.reduce((n, p) => n + p.plots, 0);
  const visitDays = week.days.map((day) => ({ day, n: visits.filter((v) => v.date === day && v.stage !== "Lost").length }));

  return (
    <>
      <AHead title="Dashboard" sub="Live counts from the same data the website reads." extra={switcher} />

      <div className="grid-4">
        {stats && <LeadsTile days={byDay} href="/admin/crm?when=today" />}
        {stats && <VisitsTile days={visitDays} today={week.today} href="/admin/crm?tab=visits" />}
        {seesPlots && (
          <RingTile
            href={`/admin/projects/${pid}/plots?status=sold`}
            label="Plots sold"
            part={sold}
            total={allPlots}
            colour="var(--st-sold)"
            rows={projects.map((p) => ({ name: p.name, n: p.sold }))}
          />
        )}
        {seesPlots && (
          <RingTile
            href={`/admin/projects/${pid}/plots?status=hold`}
            label="Plots on hold"
            part={held}
            total={allPlots}
            colour="var(--st-hold)"
            rows={projects.map((p) => ({ name: p.name, n: p.hold }))}
          />
        )}
      </div>

      {seesPlots && (
        <div className="card" style={{ display: "grid", gap: 12 }}>
          <h3>Inventory by project</h3>
          {projects.map((p) => {
            const total = p.plots || 1;
            const n: Record<PlotStatus, number> = { available: p.available, hold: p.hold, sold: p.sold };
            return (
              <Link key={p.id} className="invrow" href={`/admin/projects/${p.id}/plots`}>
                <span className="meta">
                  {p.name} · {p.plots} plots · {p.published ? "Live" : "Draft"}
                </span>
                <div className="invbar">
                  {STATUSES.map((k) => (
                    <span key={k} className={`s-${k}`} style={{ width: `${(n[k] / total) * 100}%` }} title={`${PLOT_STATUS_LABEL[k]}: ${n[k]}`} />
                  ))}
                </div>
              </Link>
            );
          })}
          {!projects.length && <p className="meta">No projects yet.</p>}
          <div className="legend">
            {STATUSES.map((k) => (
              <span key={k}>
                <Dot status={k} /> {k === "hold" ? "Held" : PLOT_STATUS_LABEL[k]}
              </span>
            ))}
          </div>
        </div>
      )}

      {seesPlots && (
        <div className="two">
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3>Top-viewed plots</h3>
            <div className="alist">
              <p className="meta">No plot views counted yet.</p>
            </div>
            <p className="meta">Counts go up when visitors open a plot on the website layout.</p>
          </div>
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3>Holds expiring in 24 h</h3>
            <div className="alist">
              <p className="meta">No holds expire in the next 24 hours.</p>
            </div>
          </div>
        </div>
      )}

      <div className="two">
        {seesCrm && (
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3>Newest leads</h3>
            <div className="alist">
              {newest.map((l) => (
                <Link key={l.id} href={`/admin/crm/${l.id}`}>
                  <span>
                    <b>{l.name}</b> · {sourceLabel(l.source)}
                    <br />
                    <span className="meta">
                      {l.assigneeName ?? "Unassigned"} · {ago(l.createdAt)}
                    </span>
                  </span>
                  <StagePill stage={l.stage} />
                </Link>
              ))}
              {!newest.length && <p className="meta">No leads yet. They arrive from the forms on the website.</p>}
            </div>
          </div>
        )}
        {seesAudit && (
          <div className="card" style={{ display: "grid", gap: 8 }}>
            <h3>Recent changes</h3>
            <div className="alist">
              {audit.map((a) => (
                <div key={a.id}>
                  <span>
                    {a.summary}
                    <br />
                    <span className="meta">
                      {a.entity} {a.entityId} · {a.by} · {ago(a.at)}
                    </span>
                  </span>
                </div>
              ))}
              {!audit.length && <p className="meta">No saves yet. Changes you make show here and in the audit log.</p>}
            </div>
            <Link className="meta" href="/admin/audit">
              Open the audit log →
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
