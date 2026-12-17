"use client";

/** "Add a note" box on a lead (CRM: edit). Calls addLeadNote on the server. */
import { useRef, useState, useTransition } from "react";
import { TextAreaField } from "@/components/forms/Field";
import { addLeadNote } from "./actions";

export function NoteForm({ id }: { id: number }) {
  const ref = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function save(data: FormData) {
    start(async () => {
      const r = await addLeadNote(id, String(data.get("note") ?? ""));
      if (r.ok) {
        setError("");
        ref.current?.reset();
      } else setError(r.error);
    });
  }

  return (
    <form ref={ref} action={save} style={{ display: "grid", gap: 8 }}>
      <TextAreaField id={`note-${id}`} name="note" label="Add a note" rows={3} placeholder="Called, wants a corner plot, visiting Sunday…" error={error || undefined} />
      <button type="submit" className="btn ghost sm" style={{ width: "max-content" }} disabled={pending}>
        {pending ? "Adding…" : "Add note"}
      </button>
    </form>
  );
}
