/**
 * OTHER STAFF MODULES (/admin/projects, /admin/crm, ...): one page for all of
 * them until each gets its tables and screens. It still checks the role: a
 * role without access sees "Your role can't open this module", whatever the
 * menu shows.
 */
import { notFound } from "next/navigation";
import { levelFor } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { moduleBySlug } from "@/modules/admin/modules";
import { AdminHeading, NoAccess, ReadOnlyNote } from "@/modules/admin/notices";

type Props = { params: Promise<{ module: string }> };

export async function generateMetadata({ params }: Props) {
  const m = moduleBySlug((await params).module);
  return { title: m?.label ?? "Not found" };
}

export default async function AdminModulePage({ params }: Props) {
  const { module: slug } = await params;
  const m = moduleBySlug(slug);
  if (!m || m.built) notFound();
  const session = await requireStaff(`/admin/${slug}`);
  const level = levelFor(session.role, m.module);
  if (!level) return <NoAccess role={session.role} title={m.label} />;
  return (
    <>
      <AdminHeading title={m.label} intro={m.about} />
      <ReadOnlyNote level={level} />
      <div className="rounded-card border-[1.5px] border-dashed border-line p-[18px] text-muted">
        <h2 className="mb-1.5 text-[17px] text-fg">Coming in a later step</h2>
        <p>This module needs its own database tables, which aren&apos;t created yet. Sign-in, roles and permissions for it are already in place.</p>
      </div>
    </>
  );
}
