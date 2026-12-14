/**
 * FORM FIELDS: a label plus an input, select or text area, styled as in the design.
 * Each field links its label, hint and error message to the input, so screen
 * readers read them together.
 */

import type { ComponentProps, ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-[10px] border border-line bg-bg px-3 py-2.5 font-body text-[15px] font-normal text-fg placeholder:text-muted/80 " +
  "focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold " +
  "aria-[invalid=true]:border-st-sold disabled:opacity-65";

type FieldShell = { label: ReactNode; hint?: ReactNode; error?: string; id: string; className?: string };

function Shell({ label, hint, error, id, className, children }: FieldShell & { children: ReactNode }) {
  return (
    <div className={cn("grid gap-[5px] text-[13.5px] font-medium", className)}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs font-normal text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-[13px] font-normal text-st-sold">
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, hint?: ReactNode, error?: string) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

// ComponentProps (not ...WithoutRef): React 19 passes `ref` as a normal prop, so a form can focus the input.
export function TextField({ label, hint, error, id, className, ...input }: FieldShell & Omit<ComponentProps<"input">, "id">) {
  return (
    <Shell label={label} hint={hint} error={error} id={id} className={className}>
      <input id={id} className={control} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...input} />
    </Shell>
  );
}

export function SelectField({
  label,
  hint,
  error,
  id,
  className,
  children,
  ...select
}: FieldShell & Omit<ComponentPropsWithoutRef<"select">, "id">) {
  return (
    <Shell label={label} hint={hint} error={error} id={id} className={className}>
      <select id={id} className={control} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...select}>
        {children}
      </select>
    </Shell>
  );
}

export function TextAreaField({ label, hint, error, id, className, ...area }: FieldShell & Omit<ComponentPropsWithoutRef<"textarea">, "id">) {
  return (
    <Shell label={label} hint={hint} error={error} id={id} className={className}>
      <textarea id={id} className={control} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...area} />
    </Shell>
  );
}
