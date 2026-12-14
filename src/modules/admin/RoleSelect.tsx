"use client";

/** Role picker for one user (admin only). Saving calls the changeUserRole server action. */
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { ROLE_LABEL, ROLES, type Role } from "@/modules/auth/permissions";
import { changeUserRole } from "./actions";

export function RoleSelect({ userId, name, role, isMe }: { userId: string; name: string; role: Role; isMe: boolean }) {
  const [value, setValue] = useState<Role>(role);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function save() {
    if (isMe && value !== "admin" && !confirm("Remove your own Super admin role? You will lose access to Users.")) return;
    start(async () => {
      const r = await changeUserRole(userId, value);
      setMsg(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error });
      if (!r.ok) setValue(role);
    });
  }

  return (
    <div className="grid gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label={`Role for ${name}`}
          value={value}
          onChange={(e) => setValue(e.target.value as Role)}
          disabled={pending}
          className="rounded-[9px] border border-line bg-bg px-2.5 py-2 text-[14px]"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABEL[r]}
            </option>
          ))}
        </select>
        <Button size="sm" variant="ghost" onClick={save} disabled={pending || value === role}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </div>
      {msg && (
        <span role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-[12.5px] text-accent" : "text-[12.5px] text-st-sold"}>
          {msg.text}
        </span>
      )}
    </div>
  );
}
