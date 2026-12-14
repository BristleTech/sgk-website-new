"use client";

/**
 * CAREERS APPLICATION: the demo apply form, and the "Apply" button that opens
 * it in a pop-up. Nothing is uploaded or sent yet.
 * LATER (Supabase): upload the resume to Storage and save an "applications" row.
 */

import { useState } from "react";
import { DemoEnquiryForm } from "@/components/forms/DemoEnquiryForm";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export const GENERAL = "General application";

export function ApplyForm({ roles, role }: { roles: string[]; role?: string }) {
  return (
    <DemoEnquiryForm
      fields={[
        {
          name: "name",
          label: "Full name",
          required: true,
          autoComplete: "name",
          error: "Enter your name and a 10-digit phone number.",
        },
        {
          name: "phone",
          label: "Phone",
          type: "tel",
          required: true,
          autoComplete: "tel-national",
          error: "Enter your name and a 10-digit phone number.",
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          required: true,
          autoComplete: "email",
          error: "Enter a valid email address.",
        },
        {
          name: "role",
          label: "Role",
          type: "select",
          options: [...roles, GENERAL],
          defaultValue: role ?? GENERAL,
        },
        {
          name: "resume",
          label: "Resume",
          type: "file",
          required: true,
          accept: ".pdf,.doc,.docx",
          maxMb: 5,
          hint: "PDF or Word, up to 5 MB",
          error: "Attach your resume (PDF or Word).",
        },
        { name: "message", label: "Why this role?", type: "textarea" },
      ]}
      twoColumns
      submitLabel="Send application"
      successText="On the live site our HR team would review your resume and reply within a week."
    />
  );
}

export function ApplyButton({
  roles,
  role,
  label = "Apply",
  variant = "primary",
}: {
  roles: string[];
  role?: string;
  label?: string;
  variant?: ButtonVariant;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={role ? `Apply: ${role}` : "Send your resume"}>
        {open && <ApplyForm roles={roles} role={role} />}
      </Dialog>
    </>
  );
}
