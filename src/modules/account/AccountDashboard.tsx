/**
 * CUSTOMER DASHBOARD (/account?tab=...): the design's tabs on the left (top on
 * phones), "Hello, name" and the tab's content.
 * Shortlist, compare, visits, bookings and documents need their own tables,
 * which come in a later step, so those tabs show the design's empty states.
 */
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { SignOutButton } from "@/modules/auth/SignOutButton";
import type { Session } from "@/modules/auth/session";
import { ProfileForm } from "./ProfileForm";
import { ACCOUNT_TABS, type AccountTab } from "./tabs";

function Empty({ text, href, label }: { text: string; href?: string; label?: string }) {
  return (
    <div className="rounded-card border-[1.5px] border-dashed border-line p-[18px] text-muted">
      <p>{text}</p>
      {href && label && (
        <ButtonLink href={href} variant="ghost" size="sm" className="mt-2">
          {label}
        </ButtonLink>
      )}
    </div>
  );
}

function TabBody({ tab, session }: { tab: AccountTab; session: Session }) {
  switch (tab) {
    case "shortlist":
      return (
        <>
          <h2>Shortlist</h2>
          <Empty text="You haven't shortlisted any plots yet." href="/projects" label="Browse projects" />
        </>
      );
    case "compare":
      return (
        <>
          <h2>Compare plots</h2>
          <Empty text="Pick 2 or 3 plots from your shortlist to compare them side by side." href="/account?tab=shortlist" label="Go to shortlist" />
        </>
      );
    case "visits":
      return (
        <>
          <h2>Site visits</h2>
          <Empty text="No site visits yet." href="/visit" label="Book a site visit" />
        </>
      );
    case "bookings":
      return (
        <>
          <h2>Holds and bookings</h2>
          <Empty text="No hold requests yet. Open a plot on a layout and press Request hold." href="/projects" label="Browse projects" />
          <p className="text-[13.5px] text-muted">
            Holds are approved by sales. Pay the token at our office before the hold expires to book the plot. No payments are taken online.
          </p>
        </>
      );
    case "documents":
      return (
        <>
          <h2>Documents</h2>
          <Empty text="Documents for projects you shortlist will show here." href="/projects" label="Browse projects" />
        </>
      );
    case "profile":
      return (
        <>
          <h2>Profile</h2>
          <ProfileForm fullName={session.fullName} email={session.email} mobile={session.mobile} />
        </>
      );
    default:
      return (
        <>
          <Empty text="No shortlisted plots yet." href="/projects" label="Browse projects" />
          <h3>Upcoming visit</h3>
          <Empty text="No visits booked." href="/visit" label="Book a site visit" />
          <h3>Holds and bookings</h3>
          <Empty text="No hold requests yet." />
        </>
      );
  }
}

export function AccountDashboard({ session, tab }: { session: Session; tab: AccountTab }) {
  const first = session.fullName.split(/\s+/)[0] || "there";
  return (
    <div className="grid gap-5 min-[900px]:grid-cols-[210px_minmax(0,1fr)]">
      <nav
        aria-label="Dashboard"
        className="flex gap-1 overflow-x-auto border-b border-line pb-1.5 [scrollbar-width:none] min-[900px]:sticky min-[900px]:top-[calc(var(--hdr-h)+16px)] min-[900px]:grid min-[900px]:content-start min-[900px]:self-start min-[900px]:border-b-0"
      >
        {ACCOUNT_TABS.map(([k, label]) => (
          <Link
            key={k}
            href={k ? `/account?tab=${k}` : "/account"}
            aria-current={tab === k ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-[14px] font-medium whitespace-nowrap text-fg no-underline",
              tab === k ? "bg-acct-soft font-semibold text-acct" : "hover:bg-acct-soft/60",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="grid min-w-0 content-start gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[clamp(24px,4vw,34px)]">Hello, {first}</h1>
          <SignOutButton variant="ghost" />
        </div>
        <TabBody tab={tab} session={session} />
      </div>
    </div>
  );
}
