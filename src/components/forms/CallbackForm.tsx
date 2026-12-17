"use client";

/**
 * CALLBACK FORM: "Request a callback" (name + mobile number).
 * Used on the home page and in the pop-up from the gold floating button.
 *
 * What happens when it is submitted:
 *   1. Read the name and mobile number from the form.
 *   2. Check them: a name is required, and the mobile must be a 10-digit
 *      Indian number (a leading +91 is allowed and removed).
 *   3. Send them to the server (submitLead), which saves a "callback" lead in
 *      the admin's CRM and emails the sales team.
 */

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { cleanMobile, isValidMobile } from "@/lib/format";
import { submitLead } from "@/modules/leads/submit";
import { SelectField, TextField } from "./Field";
import { Honeypot } from "./Honeypot";
import { SuccessMessage } from "./SuccessMessage";
import { WhatsAppRedirect } from "./WhatsAppRedirect";

type Props = {
  phone: string;
  /** Shows the "Preferred time" select (used in the pop-up). */
  withTime?: boolean;
  /** Heading level and text; the pop-up supplies its own heading. */
  heading?: string;
  intro?: string;
  onDone?: () => void;
};

type Sent = { name: string; mobile: string; time: string; ref: string; whatsapp?: { url: string; delaySecs: number } };

export function CallbackForm({ phone, withTime, heading, intro, onDone }: Props) {
  // A unique prefix for field ids, so two copies of this form on one page
  // (home page + pop-up) never share an id.
  const id = useId();
  // The error text to show ("" = no error).
  const [error, setError] = useState("");
  // The details of a successful request, or null while the form is showing.
  const [sent, setSent] = useState<Sent | null>(null);
  const [pending, startSending] = useTransition();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    // Stop the browser from reloading the page; we handle the form here.
    e.preventDefault();

    // 1. Read the values typed into the form (by each field's "name").
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    // "+91 98450 12345" becomes "9845012345".
    const mobile = cleanMobile(String(data.get("mobile") ?? ""));
    const time = String(data.get("time") ?? "");

    // 2. Check them. A 10-digit Indian mobile starts with 6, 7, 8 or 9.
    if (!name || !isValidMobile(mobile)) {
      setError("Enter your name and a 10-digit mobile number.");
      return;
    }

    // 3. Send to the server.
    setError("");
    startSending(async () => {
      const r = await submitLead({ source: "callback", name, mobile, details: time ? { time } : {}, website: String(data.get("website") ?? "") });
      if (r.ok) setSent({ name, mobile, time, ref: r.ref, whatsapp: r.whatsapp });
      else setError(r.error);
    });
  }

  // After a successful submit, show the thank-you message instead of the form.
  if (sent) {
    return (
      <div className="grid gap-3">
        <SuccessMessage title={`Thanks, ${sent.name}`}>
          <p>
            Our team will call you on {sent.mobile}
            {sent.time ? ` (${sent.time})` : ""}.
          </p>
          <p className="mt-1.5 tabular-nums">Reference {sent.ref}</p>
        </SuccessMessage>
        {sent.whatsapp && <WhatsAppRedirect url={sent.whatsapp.url} delaySecs={sent.whatsapp.delaySecs} />}
        {onDone ? (
          <Button onClick={onDone}>Done</Button>
        ) : (
          <Button variant="ghost" onClick={() => setSent(null)}>
            Send another request
          </Button>
        )}
      </div>
    );
  }

  return (
    <form className="grid gap-3" onSubmit={onSubmit} noValidate>
      {heading && <h2>{heading}</h2>}
      {intro && <p className="text-[13.5px] text-muted">{intro}</p>}
      {!intro && !heading && (
        <p className="text-[13.5px] text-muted">
          Or call us on <b className="text-fg tabular-nums">{phone}</b>
        </p>
      )}
      <TextField id={`${id}-name`} name="name" label="Name" autoComplete="name" required />
      <TextField
        id={`${id}-mobile`}
        name="mobile"
        label="Mobile"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="10-digit Indian number"
        required
      />
      {withTime && (
        <SelectField id={`${id}-time`} name="time" label="Preferred time" defaultValue="">
          <option value="">Any time</option>
          <option>Morning (9 to 12)</option>
          <option>Afternoon (12 to 4)</option>
          <option>Evening (4 to 7)</option>
        </SelectField>
      )}
      {error && (
        <p role="alert" className="text-[13px] text-st-sold">
          {error}
        </p>
      )}
      <Honeypot />
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Request callback"}
      </Button>
    </form>
  );
}
