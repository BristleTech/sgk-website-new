"use client";

/** Status picker on the Enquiries page (Enquiries: status). Saves as soon as it changes. */
import { useState, useTransition } from "react";
import { setLeadStage } from "./actions";
import { LEAD_STAGES } from "./constants";

export function StageSelect({ id, stage, label }: { id: number; stage: string; label: string }) {
  const [value, setValue] = useState(stage);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function change(next: string) {
    const prev = value;
    setValue(next);
    start(async () => {
      const r = await setLeadStage(id, next);
      setMsg(r.ok ? { ok: true, text: "Saved" } : { ok: false, text: r.error });
      if (!r.ok) setValue(prev);
    });
  }

  return (
    <div style={{ display: "grid", gap: 4 }}>
      <select
        aria-label={label}
        value={value}
        disabled={pending}
        onChange={(e) => change(e.target.value)}
        className="mini-in"
        style={{ width: "auto" }}
      >
        {LEAD_STAGES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      {msg && (
        <span role={msg.ok ? "status" : "alert"} className={msg.ok ? "meta" : "err"}>
          {msg.text}
        </span>
      )}
    </div>
  );
}
