/** PROJECTS (/admin/projects), like the design: every project, Draft ones too, with plot counts by status. */
import { isDbConfigured } from "@/db";
import { NoAccess } from "@/modules/admin/notices";
import { AHead, RoNote } from "@/modules/admin/ui";
import { levelFor } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { listProjectsAdmin } from "@/modules/projects/data";
import { NewProjectButton } from "@/modules/projects/NewProjectButton";
import { ProjectsTable } from "@/modules/projects/ProjectsTable";

export const metadata = { title: "Projects" };

export default async function AdminProjects() {
  const session = await requireStaff("/admin/projects");
  const level = levelFor(session.role, "projects");
  if (!level) return <NoAccess role={session.role} title="Projects" />;
  const rows = await listProjectsAdmin();

  return (
    <>
      <AHead title="Projects" extra={level === "edit" && isDbConfigured() ? <NewProjectButton /> : null} />
      <RoNote level={level} />
      {!isDbConfigured() && <p className="err">The database isn&apos;t set up. Run the steps in docs/DATABASE.md.</p>}
      <ProjectsTable rows={rows} csvButton />
    </>
  );
}
