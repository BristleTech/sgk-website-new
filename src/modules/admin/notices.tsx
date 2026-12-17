/** The design's "Your role can't open this module" (gate). */
import Link from "next/link";
import { ROLE_LABEL, type Role } from "@/modules/auth/permissions";
import { AHead } from "./ui";

export function NoAccess({ role, title }: { role: Role; title: string }) {
  return (
    <>
      <AHead title={title} />
      <div className="gate">
        <b>Your role can&apos;t open this module</b>
        <p className="meta">
          {ROLE_LABEL[role]} doesn&apos;t have access to {title}. Ask a Super admin if you need it, or go back to the dashboard.
        </p>
        <Link className="btn" style={{ width: "max-content" }} href="/admin">
          Dashboard
        </Link>
      </div>
    </>
  );
}
