"use client";

/** The project editor's header buttons (design): Preview, History, Unpublish or Publish. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useToast } from "@/modules/admin/Toast";
import { setProjectPublished } from "./actions";

export function ProjectActions({ id, slug, published, canEdit, canAudit }: { id: string; slug: string; published: boolean; canEdit: boolean; canAudit: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const toggle = () =>
    start(async () => {
      if (published && !window.confirm("Hide this project from the website?")) return;
      const r = await setProjectPublished(id, !published);
      toast.show(r.ok ? r.message : r.error);
      if (r.ok) router.refresh();
    });
  return (
    <>
      {published && (
        <a className="btn ghost sm" href={`/projects/${slug}`} target="_blank" rel="noopener noreferrer">
          Preview
        </a>
      )}
      {canAudit && (
        <Link className="btn ghost sm" href={`/admin/audit?entity=project&id=${encodeURIComponent(id)}`}>
          History
        </Link>
      )}
      {canEdit && (
        <button type="button" className={published ? "btn ghost sm" : "btn sm"} disabled={pending} onClick={toggle}>
          {published ? "Unpublish" : "Publish"}
        </button>
      )}
      {toast.node}
    </>
  );
}
