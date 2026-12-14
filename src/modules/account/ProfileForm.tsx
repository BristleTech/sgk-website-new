"use client";

/** Profile tab: change your name. Email and mobile are shown but fixed (changing the mobile comes later, with a code check). */
import { useId, useState, useTransition, type FormEvent } from "react";
import { TextField } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { updateMyName } from "./actions";

export function ProfileForm({ fullName, email, mobile }: { fullName: string; email: string; mobile: string | null }) {
  const id = useId();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name") ?? "");
    start(async () => {
      const r = await updateMyName(name);
      setMsg(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error });
    });
  }

  return (
    <div className="grid max-w-[520px] gap-4 rounded-card border border-line bg-surface p-[18px]">
      <form onSubmit={onSubmit} noValidate className="grid gap-3">
        <TextField id={`${id}-name`} name="name" label="Full name" defaultValue={fullName} autoComplete="name" maxLength={120} required />
        <TextField id={`${id}-email`} label="Email" value={email} disabled readOnly />
        {msg && (
          <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-[13px] text-accent" : "text-[13px] text-st-sold"}>
            {msg.text}
          </p>
        )}
        <Button type="submit" variant="ghost" size="sm" disabled={pending} className="justify-self-start">
          {pending ? "Saving…" : "Save name"}
        </Button>
      </form>
      <div className="grid gap-1.5 border-t border-line pt-3">
        <b>Mobile</b>
        <p className="tabular-nums">{mobile ? `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}` : "Not added"}</p>
        <p className="text-[12.5px] text-muted">To change your mobile number, call or WhatsApp us for now.</p>
      </div>
    </div>
  );
}
