/**
 * STAFF AREA FRAME (design: .admin / .aside / .amain): sidebar with the menu
 * on the left (a scrolling row on phones), a top bar with "Back to website",
 * who is signed in and "Sign out", then the page.
 * One frame for all staff roles; the menu is built from the permission table.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { levelFor, ROLE_LABEL } from "@/modules/auth/permissions";
import type { Session } from "@/modules/auth/session";
import { SignOutButton } from "@/modules/auth/SignOutButton";
import { AdminNav, type NavItem } from "./AdminNav";
import { ADMIN_MODULES, adminHref } from "./modules";

export function AdminShell({ session, children }: { session: Session; children: ReactNode }) {
  const items: NavItem[] = ADMIN_MODULES.flatMap((m) => {
    const level = levelFor(session.role, m.module);
    return level ? [{ href: adminHref(m), label: m.label, level }] : [];
  });
  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] content-start min-[900px]:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="border-b border-line bg-surface px-4 py-3 min-[900px]:sticky min-[900px]:top-0 min-[900px]:h-screen min-[900px]:overflow-auto min-[900px]:border-r min-[900px]:border-b-0">
        <Link href="/admin" className="mb-2.5 flex items-center gap-2 font-display text-[17px] font-bold text-brand no-underline dark:text-accent">
          {/* eslint-disable-next-line @next/next/no-img-element -- small fixed-size logo */}
          <img src="/img/logo-mark.png" alt="" width={44} height={44} className="h-11 w-auto rounded-lg bg-white p-1" />
          Admin
        </Link>
        <AdminNav items={items} />
      </aside>
      <main id="main" className="grid min-w-0 content-start gap-[22px] px-4 pt-[22px] pb-[60px] min-[900px]:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line pb-3">
          <ButtonLink href="/" variant="ghost" size="sm">
            ← Back to website
          </ButtonLink>
          <span className="flex flex-wrap items-center gap-2.5">
            <span className="text-[13.5px] text-muted">
              Signed in as <b className="text-fg">{session.email}</b> · {ROLE_LABEL[session.role]}
            </span>
            <SignOutButton />
          </span>
        </div>
        {children}
      </main>
    </div>
  );
}
