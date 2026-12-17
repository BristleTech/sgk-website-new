/**
 * ONE PROJECT (/admin/projects/[id]?tab=basics|story|amenities|media|plots|documents|seo),
 * laid out like the design's project editor. The forms are in
 * src/modules/projects/ProjectEditor.tsx.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoAccess } from "@/modules/admin/notices";
import { AHead, RecordPill, RoNote, Tags } from "@/modules/admin/ui";
import { can, levelFor, type Module } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { getProjectAdmin, listProjectsAdmin } from "@/modules/projects/data";
import { ProjectActions } from "@/modules/projects/ProjectActions";
import { ProjectEditor, type EditorTab } from "@/modules/projects/ProjectEditor";
import { listSitePictures, listUploads } from "@/lib/uploads";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string | string[] }> };

export const metadata = { title: "Edit project" };

const TABS: [EditorTab, string, Module][] = [
  ["basics", "Basics", "projects"],
  ["story", "Story", "projects"],
  ["amenities", "Amenities", "projects"],
  ["media", "Media", "media"],
  ["plots", "Plots", "plots"],
  ["documents", "Documents", "documents"],
  ["seo", "SEO", "projects"],
];

export default async function AdminProject({ params, searchParams }: Props) {
  const { id } = await params;
  const session = await requireStaff(`/admin/projects/${id}`);
  const level = levelFor(session.role, "projects");
  if (!level) return <NoAccess role={session.role} title="Projects" />;
  const [p, rows] = await Promise.all([getProjectAdmin(id), listProjectsAdmin()]);
  if (!p) notFound();

  const tabs = TABS.filter(([, , m]) => can(session.role, m, "view"));
  const asked = (await searchParams).tab;
  const tab = tabs.find(([k]) => k === asked)?.[0] ?? "basics";
  const row = rows.find((r) => r.id === id);
  const canEdit = level === "edit";
  const library = tab === "media" ? { uploads: await listUploads(), site: await listSitePictures() } : { uploads: [], site: [] };

  return (
    <>
      <AHead
        title={
          <>
            {p.data.name} ·{" "}
            <span style={{ verticalAlign: "middle" }}>
              <RecordPill status={p.published ? "Live" : "Draft"} />
            </span>
          </>
        }
        extra={<ProjectActions id={p.id} slug={p.slug} published={p.published} canEdit={canEdit} canAudit={can(session.role, "audit", "view")} />}
      />
      <Tags label="Projects" items={rows.map((r) => ({ href: `/admin/projects/${r.id}?tab=${tab}`, label: r.name, on: r.id === id }))} />
      <RoNote level={level} />
      <nav className="tabs" aria-label="Project editor">
        {tabs.map(([k, l]) => (
          <Link key={k} href={`/admin/projects/${p.id}?tab=${k}`} className={tab === k ? "on" : undefined} aria-current={tab === k ? "page" : undefined}>
            {l}
          </Link>
        ))}
      </nav>
      <ProjectEditor
        key={p.id}
        id={p.id}
        tab={tab}
        initial={{ slug: p.slug, sortOrder: p.sortOrder, published: p.published, data: p.data }}
        canStudio={can(session.role, "studio", "view")}
        library={library}
        counts={{ available: row?.available ?? 0, hold: row?.hold ?? 0, sold: row?.sold ?? 0 }}
        canEdit={canEdit}
        canPlots={can(session.role, "plots", "view")}
      />
    </>
  );
}
