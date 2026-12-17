"use client";

/**
 * PARTNER ENQUIRY FORM: shown beside the photo on a partner programme page
 * (today only Channel Partner; see `enquiryForm` in src/data/company.ts).
 *
 * Fields: name, email, phone, location, and an optional RERA number.
 *
 * What happens when it is submitted:
 *   1. The fields are checked (email format, 10-digit Indian mobile), and
 *      again on the server.
 *   2. The server (submitLead) saves a "partner" lead, shown in the admin
 *      under Enquiries and CRM.
 *   3. The sales team gets an email with the details and a one-tap
 *      "Reply on WhatsApp" link to the person's number.
 */

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { cleanMobile, isValidMobile } from "@/lib/format";
import { submitLead } from "@/modules/leads/submit";
import { TextField } from "./Field";
import { Honeypot } from "./Honeypot";
import { SuccessMessage } from "./SuccessMessage";

type Values = { name: string; email: string; mobile: string; location: string; rera: string };
type Errors = Partial<Record<keyof Values, string>>;

const emailOk = (v: string) => v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function check(v: Values): Errors {
  const e: Errors = {};
  if (!v.name) e.name = "Enter your name.";
  if (!emailOk(v.email)) e.email = "Enter a valid email address.";
  if (!isValidMobile(v.mobile)) e.mobile = "Enter a 10-digit Indian mobile number.";
  if (!v.location) e.location = "Enter your city or area.";
  return e;
}

/** `programme` is the programme name, e.g. "Channel Partner". */
export function PartnerEnquiryForm({ programme }: { programme: string }) {
  const id = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ name: string; ref: string } | null>(null);
  const [pending, startSending] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (k: string, max = 120) => String(data.get(k) ?? "").trim().slice(0, max);
    const values: Values = {
      name: text("name"),
      email: text("email", 254).toLowerCase(),
      mobile: cleanMobile(text("mobile", 20)),
      location: text("location"),
      rera: text("rera", 60),
    };
    const found = check(values);
    setErrors(found);
    setError("");
    if (Object.keys(found).length) {
      // Move to the first field with a problem.
      document.getElementById(`${id}-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    startSending(async () => {
      const r = await submitLead({
        source: "partner",
        name: values.name,
        mobile: values.mobile,
        email: values.email,
        details: { programme, location: values.location, rera: values.rera },
        website: text("website"),
      });
      if (r.ok) setSent({ name: values.name.split(/\s+/)[0] ?? values.name, ref: r.ref });
      else setError(r.error);
    });
  }

  if (sent) {
    return (
      <div className="grid gap-3">
        <SuccessMessage title={`Thanks, ${sent.name}`}>
          <p>We&apos;ve received your {programme} enquiry. Our partner team will reply on WhatsApp.</p>
          <p className="mt-1.5 tabular-nums">Reference {sent.ref}</p>
        </SuccessMessage>
        <Button variant="ghost" onClick={() => setSent(null)}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form className="grid gap-3" onSubmit={onSubmit} noValidate aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="text-[clamp(20px,2.4vw,24px)]">
        Enquire now
      </h2>
      <p className="text-[13.5px] text-muted">Share your details and our partner team will reply on WhatsApp.</p>
      <TextField id={`${id}-name`} name="name" label="Name" autoComplete="name" required error={errors.name} />
      <TextField id={`${id}-email`} name="email" type="email" label="Email" autoComplete="email" required error={errors.email} />
      <TextField
        id={`${id}-mobile`}
        name="mobile"
        type="tel"
        label="Phone number (WhatsApp)"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="10-digit mobile number"
        required
        error={errors.mobile}
      />
      <TextField id={`${id}-location`} name="location" label="Location" placeholder="City or area" autoComplete="address-level2" required error={errors.location} />
      <TextField id={`${id}-rera`} name="rera" label="RERA number (optional)" placeholder="Your RERA agent registration" />
      {error && (
        <p role="alert" className="text-[13px] text-st-sold">
          {error}
        </p>
      )}
      <Honeypot />
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send enquiry"}
      </Button>
    </form>
  );
}
