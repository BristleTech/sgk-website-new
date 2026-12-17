/**
 * PLOT EDITOR (/admin/projects/[id]/plots) and PRICING TABLE (?view=pricing),
 * laid out like the design. ?status= dims the other statuses, ?sel= selects a plot.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoAccess } from "@/modules/admin/notices";
import { AHead, RoNote, Seg, Tags } from "@/modules/admin/ui";
import { can, levelFor } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { listPlotsAdmin, listProjectsAdmin } from "@/modules/projects/data";
import { PlotEditor } from "@/modules/projects/PlotEditor";
import { PricingTable } from "@/modules/projects/PricingTable";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const metadata = { title: "Plot editor" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminPlotEditor({ params, searchParams }: Props) {
  const { id } = await params;
  const q = await searchParams;
  const pricing = one(q.view) === "pricing";
  const session = await requireStaff(`/admin/projects/${id}/plots${pricing ? "?view=pricing" : ""}`);
  const mod = pricing ? "pricing" : "plots";
  const level = levelFor(session.role, mod);
  if (!level) return <NoAccess role={session.role} title={pricing ? "Pricing" : "Plot editor"} />;

  const rows = await listProjectsAdmin(mod);
  const project = rows.find((r) => r.id === id);
  if (!project) notFound();
  const plots = await listPlotsAdmin(id, mod);
  const canPlots = can(session.role, "plots", "view");
  const canPricing = can(session.role, "pricing", "view");

  return (
    <>
      <AHead
        title={pricing ? "Price list" : "Plot layout"}
        sub={`${project.name} · ${plots.length} plots`}
        extra={
          can(session.role, "projects", "view") ? (
            <Link className="btn ghost sm" href={`/admin/projects/${id}`}>
              Project details
            </Link>
          ) : null
        }
      />
      <Tags
        label="Projects"
        items={rows.map((r) => ({ href: `/admin/projects/${r.id}/plots${pricing ? "?view=pricing" : ""}`, label: r.name, on: r.id === id }))}
      />
      <Seg
        items={[
          ...(canPlots ? [{ href: `/admin/projects/${id}/plots`, label: "Layout", on: !pricing }] : []),
          ...(canPricing ? [{ href: `/admin/projects/${id}/plots?view=pricing`, label: "Price list", on: pricing }] : []),
        ]}
      />
      <RoNote level={level} />
      {pricing ? (
        <PricingTable key={id} projectId={id} plots={plots} readOnly={level !== "edit"} />
      ) : (
        <PlotEditor
          key={id}
          projectId={id}
          projectName={project.name}
          layoutHref={`/projects/${project.slug}/layout`}
          live={project.published}
          plots={plots}
          level={level}
          pricingEdit={can(session.role, "pricing", "edit")}
          initialStatus={one(q.status)}
          initialSel={one(q.sel) ? [Number(one(q.sel))] : []}
        />
      )}
    </>
  );
}
