/** Notices from the design: "Your role can't open this module" and "View only for your role". */
import { ButtonLink } from "@/components/ui/Button";
import { ROLE_LABEL, type Level, type Role } from "@/modules/auth/permissions";

export function NoAccess({ role, title }: { role: Role; title: string }) {
  return (
    <div role="alert" className="grid gap-2.5 rounded-card border-[1.5px] border-lock bg-lock-soft p-[18px]">
      <b className="text-lock">Your role can&apos;t open this module</b>
      <p className="text-[13.5px] text-muted">
        {ROLE_LABEL[role]} doesn&apos;t have access to {title}. Ask a Super admin if you need it, or go back to the dashboard.
      </p>
      <ButtonLink href="/admin" className="w-max">
        Dashboard
      </ButtonLink>
    </div>
  );
}

export function ReadOnlyNote({ level }: { level: Level | null }) {
  if (level === "edit" || level === null) return null;
  return (
    <p className="w-max max-w-full rounded-lg bg-admin-soft px-2.5 py-[7px] text-[13px] text-admin">
      {level === "status" ? "Your role can change status only." : "View only for your role."}
    </p>
  );
}

export function AdminHeading({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="grid gap-1.5">
      <h1 className="text-[clamp(24px,3.4vw,32px)]">{title}</h1>
      {intro && <p className="text-[13.5px] text-muted">{intro}</p>}
    </div>
  );
}
