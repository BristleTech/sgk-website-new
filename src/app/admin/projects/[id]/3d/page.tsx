/**
 * 3D STUDIO (/admin/projects/[id]/3d): the scene studio. Place and edit the
 * landmark pins on the aerial picture that the website's layout page shows
 * (/projects/[slug]/layout). See modules/projects/SceneStudio.tsx.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { aerialArtMarkup, PANO_IMAGE_URL } from "@/lib/aerial-art";
import { makeProjection } from "@/lib/aerial-geometry";
import { NoAccess } from "@/modules/admin/notices";
import { AHead, Tags } from "@/modules/admin/ui";
import { can, levelFor } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { getStudioData, listProjectsAdmin } from "@/modules/projects/data";
import { SceneStudio } from "@/modules/projects/SceneStudio";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "3D studio" };

export default async function AdminStudio({ params }: Props) {
  const { id } = await params;
  const session = await requireStaff(`/admin/projects/${id}/3d`);
  const level = levelFor(session.role, "studio");
  if (!level) return <NoAccess role={session.role} title="3D studio" />;
  const [rows, data] = await Promise.all([listProjectsAdmin("studio"), getStudioData(id)]);
  if (!data) notFound();

  return (
    <>
      <AHead
        title="3D studio"
        sub={`${data.name} · pins on the website's layout picture`}
        extra={
          can(session.role, "projects", "view") ? (
            <Link className="btn ghost sm" href={`/admin/projects/${id}`}>
              Project details
            </Link>
          ) : null
        }
      />
      <Tags label="Projects" items={rows.map((r) => ({ href: `/admin/projects/${r.id}/3d`, label: r.name, on: r.id === id }))} />
      {!data.published && <p className="ronote">This project is hidden, so visitors don&apos;t see these pins until it is published.</p>}
      <SceneStudio
        key={id}
        projectId={id}
        name={data.name}
        websiteHref={data.published ? `/projects/${data.slug}/layout` : null}
        plots={data.plots}
        art={PANO_IMAGE_URL ? "" : aerialArtMarkup(id, makeProjection(data.plots.length), "ss")}
        pano={PANO_IMAGE_URL}
        initial={data.landmarks}
        canEdit={level === "edit"}
      />
    </>
  );
}
