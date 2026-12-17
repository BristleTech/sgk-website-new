"use client";

/**
 * ENQUIRY FORM: one form component, many forms.
 * Each page passes a list of fields (name, label, type, required ...) and the
 * text to show. The component draws the fields and checks them when the
 * visitor presses the button.
 *
 * With `source`, the answers are sent to the server (submitLead) and saved as
 * a lead in the admin's CRM: the "name" field, the first phone field, "email",
 * and every other answer as details. Uploaded files aren't stored yet: their
 * names are saved so the team can ask for them.
 * Without `source` (careers application), it is a demo: nothing is sent.
 *
 * Used by: land JD/JV and investment enquiries, contact message, careers
 * application and the FAQ "Still have a question?" box.
 *
 * Checks done on submit (again on the server):
 *   - required fields must be filled in
 *   - type "tel" must be a 10-digit Indian mobile number
 *   - type "email" must look like an email address (when filled in)
 *   - type "file" must have an allowed extension and be at most maxMb
 */

import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { cleanMobile, isValidMobile } from "@/lib/format";
import type { LeadSource } from "@/modules/leads/constants";
import { submitLead } from "@/modules/leads/submit";
import { DemoNotice } from "./DemoNotice";
import { Honeypot } from "./Honeypot";
import { SelectField, TextAreaField, TextField } from "./Field";
import { SuccessMessage } from "./SuccessMessage";
import { WhatsAppRedirect } from "./WhatsAppRedirect";

export type EnquiryField = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "url" | "number" | "select" | "textarea" | "file";
  required?: boolean;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
  /** For select fields. The first option is the default. */
  options?: string[];
  defaultValue?: string;
  /** For file fields, e.g. ".pdf,.doc,.docx". */
  accept?: string;
  multiple?: boolean;
  maxMb?: number;
  /** Error shown when this field fails its check. */
  error?: string;
  /** Takes the full row on wide screens. */
  wide?: boolean;
};

type Props = {
  fields: EnquiryField[];
  submitLabel: string;
  heading?: ReactNode;
  intro?: ReactNode;
  /** Shown after a successful submit. */
  successText: ReactNode;
  /** Saves the answers as a lead of this kind. Leave out for a demo form that sends nothing. */
  source?: LeadSource;
  /** Lays the fields out in two columns on wide screens. */
  twoColumns?: boolean;
  gold?: boolean;
  className?: string;
};

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Returns the first error message, or "" when the form is fine. */
function check(fields: EnquiryField[], data: FormData): string {
  for (const f of fields) {
    if (f.type === "file") {
      const files = data.getAll(f.name).filter((x): x is File => x instanceof File && x.size > 0);
      if (f.required && files.length === 0) return f.error ?? `Attach ${f.label.toLowerCase()}.`;
      const exts = (f.accept ?? "")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      for (const file of files) {
        const ext = "." + (file.name.split(".").pop() ?? "").toLowerCase();
        if (exts.length && !exts.includes(ext)) return f.error ?? `That file type is not allowed for ${f.label.toLowerCase()}.`;
        if (f.maxMb && file.size > f.maxMb * 1024 * 1024) return `Each file must be ${f.maxMb} MB or smaller.`;
      }
      continue;
    }
    const v = String(data.get(f.name) ?? "").trim();
    if (f.required && !v) return f.error ?? `Enter your ${f.label.toLowerCase()}.`;
    if (f.type === "tel" && (v || f.required) && !isValidMobile(cleanMobile(v))) return f.error ?? "Enter a 10-digit mobile number.";
    if (f.type === "email" && v && !emailOk(v)) return "Enter a valid email address.";
  }
  return "";
}

/** Splits the answers into the lead's name, mobile, email and details. */
function toLead(fields: EnquiryField[], data: FormData) {
  const text = (k: string) => String(data.get(k) ?? "").trim();
  const phoneField = fields.find((f) => f.type === "tel");
  const details: Record<string, string> = {};
  for (const f of fields) {
    if (f.name === "name" || f.name === "email" || f === phoneField) continue;
    if (f.type === "file") {
      const names = data.getAll(f.name).flatMap((x) => (x instanceof File && x.size > 0 ? [x.name] : []));
      if (names.length) details[f.name] = `${names.join(", ")} (not uploaded: ask the person to share them)`;
      continue;
    }
    const v = text(f.name);
    if (v) details[f.name] = v;
  }
  return { name: text("name"), mobile: phoneField ? text(phoneField.name) : "", email: text("email"), details, website: text("website") };
}

export function EnquiryForm({ fields, submitLabel, heading, intro, successText, twoColumns, gold, className, source }: Props) {
  const id = useId();
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ name: string; ref: string; whatsapp?: { url: string; delaySecs: number } } | null>(null);
  const [pending, startSending] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const problem = check(fields, data);
    setError(problem);
    if (problem) return;
    const first = String(data.get("name") ?? "").trim().split(/\s+/)[0] ?? "";
    // Demo form: nothing is sent.
    if (!source) return setSent({ name: first, ref: "" });
    startSending(async () => {
      const r = await submitLead({ source, ...toLead(fields, data) });
      if (r.ok) setSent({ name: first, ref: r.ref, whatsapp: r.whatsapp });
      else setError(r.error);
    });
  }

  if (sent !== null) {
    return (
      <div className={cn("grid gap-3", className)}>
        <SuccessMessage title={sent.name ? `Thanks, ${sent.name}` : "Thanks"}>
          <p>
            {!source && <b className="text-fg">Demo only: nothing was sent. </b>}
            {successText}
          </p>
          {sent.ref && <p className="mt-1.5 tabular-nums">Reference {sent.ref}</p>}
        </SuccessMessage>
        {sent.whatsapp && <WhatsAppRedirect url={sent.whatsapp.url} delaySecs={sent.whatsapp.delaySecs} />}
        <Button variant="ghost" onClick={() => setSent(null)}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form className={cn("grid gap-3", className)} onSubmit={onSubmit} noValidate aria-describedby={source ? undefined : `${id}-demo`}>
      {heading}
      {intro}
      <div className={cn("grid gap-3", twoColumns && "min-[640px]:grid-cols-2")}>
        {fields.map((f) => {
          const fid = `${id}-${f.name}`;
          const label = f.required ? f.label : `${f.label} (optional)`;
          const wide = cn(twoColumns && (f.wide || f.type === "textarea" || f.type === "file") && "min-[640px]:col-span-2");
          if (f.type === "select")
            return (
              <SelectField key={f.name} id={fid} name={f.name} label={label} hint={f.hint} defaultValue={f.defaultValue ?? ""} className={wide}>
                {!f.defaultValue && <option value="">Choose…</option>}
                {f.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </SelectField>
            );
          if (f.type === "textarea")
            return (
              <TextAreaField key={f.name} id={fid} name={f.name} label={label} hint={f.hint} rows={4} placeholder={f.placeholder} className={wide} />
            );
          return (
            <TextField
              key={f.name}
              id={fid}
              name={f.name}
              label={label}
              hint={f.hint}
              type={f.type === "tel" ? "tel" : (f.type ?? "text")}
              inputMode={f.type === "tel" ? "numeric" : undefined}
              placeholder={f.type === "tel" ? (f.placeholder ?? "10-digit Indian number") : f.placeholder}
              autoComplete={f.autoComplete}
              accept={f.accept}
              multiple={f.multiple}
              required={f.required}
              className={wide}
            />
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-st-sold">
          {error}
        </p>
      )}
      {source ? (
        <Honeypot />
      ) : (
        <div id={`${id}-demo`}>
          <DemoNotice />
        </div>
      )}
      <Button type="submit" variant={gold ? "gold" : "primary"} className="justify-self-start" disabled={pending}>
        {pending ? "Sending…" : submitLabel}
      </Button>
    </form>
  );
}
