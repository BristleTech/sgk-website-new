/**
 * STAFF AREA FRAME, as in the design (adminShell): the sidebar with the logo
 * and the menu, then the main column with the top bar ("Back to website",
 * who is signed in, "Sign out") and the page.
 *
 * Everything sits inside .sgk-admin, which scopes the design's stylesheet
 * (src/app/admin/design.css) to the admin. The menu is built from the
 * permission table; modules the role can't edit say "view" or "status".
 * CRM and Enquiries show a badge with the number of new items.
 */
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { getSiteSettings } from "@/lib/content";
import { levelFor, ROLE_LABEL } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { signOut } from "@/modules/auth/actions";
import { leadStats, newEnquiryCount } from "@/modules/leads/data";
import { firstProjectId } from "@/modules/projects/data";
import { AdminNav, type NavItem } from "./AdminNav";
import { ADMIN_MODULES } from "./modules";

export async function AdminShell({ session, children }: { session: Session; children: ReactNode }) {
  const [settings, stats, newEnquiries, pid] = await Promise.all([
    getSiteSettings(),
    leadStats(session),
    levelFor(session.role, "enquiries") ? newEnquiryCount() : 0,
    firstProjectId(),
  ]);
  const badges: Partial<Record<string, number>> = { crm: stats?.newLeads ?? 0, enquiries: newEnquiries };
  const items: NavItem[] = ADMIN_MODULES.flatMap((m) => {
    const level = levelFor(session.role, m.module);
    return level ? [{ module: m.module, href: m.href(pid), label: m.label, level, badge: badges[m.module] ?? 0, soon: !m.built }] : [];
  });

  return (
    <div className="sgk-admin">
      <div className="admin">
        <aside className="aside">
          <Link className="logo" href="/admin" aria-label="Admin home">
            {/* eslint-disable-next-line @next/next/no-img-element -- the design's logo mark, fixed height */}
            <img className="logo-mark" src={settings.logo.src} alt={settings.brand} />
            <span>Admin</span>
          </Link>
          <Suspense fallback={<nav aria-label="Admin" />}>
            <AdminNav items={items} />
          </Suspense>
        </aside>
        <div className="amain" id="main">
          <div className="atop">
            <Link className="btn ghost sm" href="/">
              ← Back to website
            </Link>
            <span className="atop-who">
              <span className="meta">
                Signed in as <b>{session.email}</b> · {ROLE_LABEL[session.role]}
              </span>
              <form action={signOut}>
                <button type="submit" className="btn sm">
                  Sign out
                </button>
              </form>
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
