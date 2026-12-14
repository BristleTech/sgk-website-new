/**
 * STAFF DASHBOARD (/admin): what your role can do, and for a Super admin the
 * number of people in each role and the latest role changes.
 * The design's sales figures, leads and alerts arrive with their tables later.
 */
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { can, levelFor, ROLE_LABEL, ROLES } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { recentRoleChanges, roleCounts } from "./data";
import { ADMIN_MODULES, adminHref } from "./modules";
import { AdminHeading } from "./notices";

const LEVEL_TEXT = { view: "View", status: "Change status", edit: "Full access" } as const;

export async function Dashboard({ session }: { session: Session }) {
  const isUserAdmin = can(session.role, "users", "view");
  const [counts, changes] = isUserAdmin ? await Promise.all([roleCounts(), recentRoleChanges()]) : [null, []];
  const mine = ADMIN_MODULES.flatMap((m) => {
    const level = levelFor(session.role, m.module);
    return level && m.module !== "dash" ? [{ ...m, level }] : [];
  });
  const first = session.fullName.split(/\s+/)[0] || session.email;

  return (
    <>
      <AdminHeading title={`Welcome, ${first}`} intro={`You're signed in as ${ROLE_LABEL[session.role]}.`} />
      {counts && (
        <section aria-label="People by role" className="grid grid-cols-2 gap-3 min-[700px]:grid-cols-4">
          {ROLES.map((r) => (
            <Card key={r} className="grid gap-1">
              <span className="text-[12.5px] text-muted">{ROLE_LABEL[r]}</span>
              <b className="font-display text-[26px] tabular-nums">{counts[r]}</b>
            </Card>
          ))}
        </section>
      )}
      <div className="grid gap-4 min-[1000px]:grid-cols-2">
        <Card className="grid content-start gap-2">
          <h2 className="text-[18px]">What your role can do</h2>
          <div className="grid">
            {mine.map((m) => (
              <Link
                key={m.module}
                href={adminHref(m)}
                className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line py-2.5 text-[14px] text-fg no-underline first:border-t-0 hover:text-accent"
              >
                <span>
                  <b>{m.label}</b>
                  <br />
                  <span className="text-muted">{m.about}</span>
                </span>
                <span className="text-[12.5px] text-muted">{LEVEL_TEXT[m.level]}</span>
              </Link>
            ))}
          </div>
        </Card>
        {isUserAdmin && (
          <Card className="grid content-start gap-2">
            <h2 className="text-[18px]">Recent role changes</h2>
            {changes.length ? (
              <div className="grid">
                {changes.map((c) => (
                  <div key={c.id} className="border-t border-line py-2.5 text-[14px] first:border-t-0">
                    <b>{c.user}</b>: {ROLE_LABEL[c.from]} → {ROLE_LABEL[c.to]}
                    <br />
                    <span className="text-[12.5px] text-muted">
                      by {c.by} · {new Date(c.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13.5px] text-muted">No role changes yet. Change roles in Users.</p>
            )}
            <Link href="/admin/users?tab=staff" className="text-[13.5px]">
              Manage staff and roles →
            </Link>
          </Card>
        )}
      </div>
    </>
  );
}
