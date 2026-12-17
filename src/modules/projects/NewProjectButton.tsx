"use client";

/** "New project" on the Projects list (design): asks for a name, creates a hidden (Draft) project and opens its editor. */
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { createProject } from "./actions";

export function NewProjectButton() {
  const router = useRouter();
  const [pending, start] = useTransition();

  function create() {
    const name = window.prompt("Name of the new project:");
    if (!name?.trim()) return;
    start(async () => {
      const r = await createProject(name);
      if (r.ok && r.id) router.push(`/admin/projects/${r.id}`);
      else if (!r.ok) window.alert(r.error);
    });
  }

  return (
    <button type="button" className="btn sm" disabled={pending} onClick={create}>
      {pending ? "Creating…" : "New project"}
    </button>
  );
}
