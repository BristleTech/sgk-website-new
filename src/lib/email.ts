/**
 * EMAIL (server only): sign-in codes and new-lead alerts.
 *
 * Uses the SMTP settings in the environment (SMTP_HOST, SMTP_PORT, SMTP_USER,
 * SMTP_PASS, SMTP_FROM). Without SMTP_HOST:
 *   - in development the email is printed in the terminal, so you can sign in
 *     by copying the code from there;
 *   - in production nothing is sent and sendEmail returns false.
 */
import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

export type Email = { to: string; subject: string; text: string; replyTo?: string };

const store = globalThis as unknown as { sgkMailer?: Transporter };

function transporter(): Transporter | null {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  store.sgkMailer ??= nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" } : undefined,
  });
  return store.sgkMailer;
}

export const isEmailConfigured = (): boolean => !!process.env.SMTP_HOST || process.env.NODE_ENV !== "production";

/** Sends one plain-text email. Returns false when it couldn't be sent. */
export async function sendEmail(mail: Email): Promise<boolean> {
  const t = transporter();
  if (!t) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`\n──── EMAIL (not sent: SMTP_HOST is empty) ────\nTo: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n─────────────────────────────────────────────\n`);
      return true;
    }
    console.error("sendEmail: SMTP_HOST is not set, email not sent:", mail.subject);
    return false;
  }
  try {
    await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, ...mail });
    return true;
  } catch (err) {
    console.error("sendEmail failed:", err instanceof Error ? err.message : err);
    return false;
  }
}
