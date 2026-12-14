"use client";

/**
 * DEMO ENQUIRY FORM: one form component, many forms.
 * Each page passes a list of fields (name, label, type, required ...) and the
 * text to show. The component draws the fields, checks them when the visitor
 * presses the button, and shows a "Demo only: nothing was sent" message.
 *
 * Used by: land JD/JV and investment enquiries, contact message, careers
 * application and the FAQ "Still have a question?" box.
 *
 * Checks done on submit:
 *   - required fields must be filled in
 *   - type "tel" must be a 10-digit Indian mobile number
 *   - type "email" must look like an email address (when filled in)
 *   - type "file" must have an allowed extension and be at most maxMb
 *
 * LATER (Supabase): replace the "setSent" step with a Server Action that
 * stores the enquiry (and uploads files to Supabase Storage).
 */

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { cleanMobile, isValidMobile } from "@/lib/format";
import { DemoNotice } from "./DemoNotice";
import { SelectField, TextAreaField, TextField } from "./Field";
import { SuccessMessage } from "./SuccessMessage";

export type DemoField = {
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
  fields: DemoField[];
  submitLabel: string;
  heading?: ReactNode;
  intro?: ReactNode;
  /** Shown after a valid submit, after "Demo only: nothing was sent." */
  successText: ReactNode;
  /** Lays the fields out in two columns on wide screens. */
  twoColumns?: boolean;
  gold?: boolean;
  className?: string;
};

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Returns the first error message, or "" when the form is fine. */
function check(fields: DemoField[], data: FormData): string {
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

export function DemoEnquiryForm({ fields, submitLabel, heading, intro, successText, twoColumns, gold, className }: Props) {
  const id = useId();
  const [error, setError] = useState("");
  const [sentName, setSentName] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const problem = check(fields, data);
    setError(problem);
    if (problem) return;
    // Demo: nothing is sent. Remember the first name for the thank-you text.
    const name =
      String(data.get("name") ?? "")
        .trim()
        .split(/\s+/)[0] ?? "";
    setSentName(name);
  }

  if (sentName !== null) {
    return (
      <div className={cn("grid gap-3", className)}>
        <SuccessMessage title={sentName ? `Thanks, ${sentName}` : "Thanks"}>
          <p>
            <b className="text-fg">Demo only: nothing was sent.</b> {successText}
          </p>
        </SuccessMessage>
        <Button variant="ghost" onClick={() => setSentName(null)}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form className={cn("grid gap-3", className)} onSubmit={onSubmit} noValidate aria-describedby={`${id}-demo`}>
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
      <div id={`${id}-demo`}>
        <DemoNotice />
      </div>
      <Button type="submit" variant={gold ? "gold" : "primary"} className="justify-self-start">
        {submitLabel}
      </Button>
    </form>
  );
}
