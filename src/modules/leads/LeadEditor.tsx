"use client";

/**
 * LEAD EDITOR (CRM: edit): the stage (with what it means and the next step),
 * the salesperson in charge, and the next follow-up date (with quick picks).
 * Saving calls updateLead on the server.
 */
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SelectField, TextField } from "@/components/forms/Field";
import { updateLead } from "./actions";
import { isLeadStage, LEAD_STAGES, STAGE_GUIDE } from "./constants";

type Props = { id: number; stage: string; assignedTo: string | null; followUp: string | null; staff: { id: string; name: string }[] };

/** "YYYY-MM-DD", n days from today in Indian time. */
function dayFromToday(n: number): string {
  const d = new Date(Date.now() + n * 86400e3);
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

export function LeadEditor({ id, stage: stage0, assignedTo, followUp: follow0, staff }: Props) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [stage, setStage] = useState(stage0);
  const [followUp, setFollowUp] = useState(follow0 ?? "");
  const guide = isLeadStage(stage) ? STAGE_GUIDE[stage] : null;

  function save(data: FormData) {
    start(async () => {
      const r = await updateLead(id, {
        stage: String(data.get("stage") ?? ""),
        assignedTo: String(data.get("assignedTo") ?? ""),
        followUp: String(data.get("followUp") ?? ""),
      });
      setMsg(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error });
      if (r.ok) router.refresh();
    });
  }

  return (
    <form action={save} style={{ display: "grid", gap: 12 }}>
      <SelectField id={`stage-${id}`} name="stage" label="Stage" value={stage} onChange={(e) => setStage(e.target.value)}>
        {LEAD_STAGES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </SelectField>
      {guide && (
        <p className="geo-note found" style={{ margin: 0 }}>
          <span>
            <b>{stage}:</b> {guide.means}. <b>Next:</b> {guide.next}.
          </span>
        </p>
      )}
      <SelectField id={`assign-${id}`} name="assignedTo" label="Salesperson in charge" defaultValue={assignedTo ?? ""} hint="Who calls them and follows up.">
        <option value="">Nobody yet</option>
        {staff.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </SelectField>
      <TextField
        id={`follow-${id}`}
        name="followUp"
        type="date"
        label="Next follow-up"
        value={followUp}
        onChange={(e) => setFollowUp(e.target.value)}
        hint="On that day the lead shows under Follow-ups due and on the dashboard."
      />
      <div className="tbar" role="group" aria-label="Quick follow-up dates">
        {(
          [
            ["Tomorrow", 1],
            ["In 3 days", 3],
            ["Next week", 7],
          ] as const
        ).map(([label, n]) => (
          <button key={label} type="button" className="chip" onClick={() => setFollowUp(dayFromToday(n))}>
            {label}
          </button>
        ))}
        {followUp && (
          <button type="button" className="linkish" onClick={() => setFollowUp("")}>
            No follow-up
          </button>
        )}
      </div>
      <div className="tbar">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        {msg && (
          <span role={msg.ok ? "status" : "alert"} className={msg.ok ? "meta" : "err"}>
            {msg.text}
          </span>
        )}
      </div>
    </form>
  );
}
