"use server";

/**
 * STAFF ACTIONS: role changes and adding staff. Each one checks the caller on the server first
 * (authorize); hiding a button in the page is only a convenience.
 */
import { and, count, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { roleChanges, sessions, users } from "@/db/schema";
import { sendEmail } from "@/lib/email";
import { cleanMobile, isValidMobile } from "@/lib/format";
import { siteUrl } from "@/lib/site-url";
import { NOT_SET_UP } from "@/modules/auth/config";
import { isRole, isStaff, ROLE_LABEL } from "@/modules/auth/permissions";
import { authorize } from "@/modules/auth/session";
import { logAudit } from "./audit";

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Super admin only. Never removes the last Super admin. Records who changed what. */
export async function changeUserRole(userId: string, role: string): Promise<ActionResult> {
  const auth = await authorize("users", "edit");
  if (!auth.ok) return auth;
  if (!UUID.test(String(userId)) || !isRole(role)) return { ok: false, error: "That change isn't valid." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };

  const result = await db.transaction(async (tx): Promise<ActionResult> => {
    // Lock the admin rows so two changes at once can't remove the last admin.
    await tx.execute(sql`select id from users where role = 'admin' for update`);
    const [target] = await tx.select({ role: users.role, email: users.email }).from(users).where(eq(users.id, userId));
    if (!target) return { ok: false, error: "That user no longer exists." };
    if (target.role === role) return { ok: true, message: `Already ${ROLE_LABEL[role]}.` };
    if (target.role === "admin") {
      const [admins] = await tx.select({ n: count() }).from(users).where(eq(users.role, "admin"));
      if ((admins?.n ?? 0) <= 1) return { ok: false, error: "There must always be at least one Super admin." };
    }
    await tx.update(users).set({ role }).where(eq(users.id, userId));
    await tx.insert(roleChanges).values({ userId, oldRole: target.role, newRole: role, changedBy: auth.session.userId });
    // A demoted member of staff is signed out everywhere, so the change applies at once.
    if (target.role !== "user" && role === "user") await tx.delete(sessions).where(and(eq(sessions.userId, userId)));
    await logAudit(tx, auth.session.userId, "user", userId, `Role ${ROLE_LABEL[target.role]} to ${ROLE_LABEL[role]} for ${target.email}`);
    return { ok: true, message: `Role changed to ${ROLE_LABEL[role]}.` };
  });

  if (result.ok) {
    revalidatePath("/admin/users");
    revalidatePath("/admin");
  }
  return result;
}

export type NewStaff = { fullName: string; email: string; mobile: string; role: string };

/**
 * Super admin only: adds a member of staff (Sales, Viewer or Super admin) so
 * they can sign in at /login with their work email. No password: like everyone
 * else they get a 6-digit code by email. They are sent a short welcome email.
 * Someone who already has a customer account is moved to the staff role.
 */
export async function addStaff(input: NewStaff): Promise<ActionResult> {
  const auth = await authorize("users", "edit");
  if (!auth.ok) return auth;
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };

  const fullName = String(input.fullName ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  const email = String(input.email ?? "")
    .trim()
    .toLowerCase();
  const mobile = cleanMobile(String(input.mobile ?? ""));
  const role = input.role;
  if (fullName.length < 2) return { ok: false, error: "Enter their name." };
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (mobile && !isValidMobile(mobile)) return { ok: false, error: "Enter a 10-digit mobile number, or leave it empty." };
  if (!isRole(role) || !isStaff(role)) return { ok: false, error: "Choose Sales, Viewer or Super admin." };

  const result = await db.transaction(async (tx): Promise<ActionResult> => {
    const [had] = await tx.select({ id: users.id, role: users.role }).from(users).where(eq(users.email, email));
    if (had && had.role !== "user") return { ok: false, error: `${email} is already staff (${ROLE_LABEL[had.role]}). Change their role in the list below.` };
    if (mobile) {
      const [taken] = await tx.select({ id: users.id }).from(users).where(eq(users.mobile, mobile));
      if (taken && taken.id !== had?.id) return { ok: false, error: "That mobile number belongs to another account. Leave it empty or use another." };
    }
    let id: string;
    if (had) {
      id = had.id;
      await tx
        .update(users)
        .set({ role, fullName, ...(mobile ? { mobile } : {}) })
        .where(eq(users.id, id));
      await tx.insert(roleChanges).values({ userId: id, oldRole: had.role, newRole: role, changedBy: auth.session.userId });
    } else {
      const [row] = await tx
        .insert(users)
        .values({ email, fullName, mobile: mobile || null, role })
        .returning({ id: users.id });
      id = row!.id;
      await tx.insert(roleChanges).values({ userId: id, oldRole: "user", newRole: role, changedBy: auth.session.userId });
    }
    await logAudit(tx, auth.session.userId, "user", id, `Added ${ROLE_LABEL[role]} ${fullName} (${email})`);
    return { ok: true, message: had ? `${fullName} already had an account, and is now ${ROLE_LABEL[role]}.` : `${fullName} is added as ${ROLE_LABEL[role]}.` };
  });
  if (!result.ok) return result;

  const sent = await sendEmail({
    to: email,
    subject: "Your Shri Gurukeshav Projects staff sign-in",
    text:
      `Hello ${fullName},\n\nYou have been added to the Shri Gurukeshav Projects staff area as ${ROLE_LABEL[role]}.\n\n` +
      `To sign in, open ${siteUrl}/login and enter this email address (${email}). We will email you a 6-digit code; there is no password.\n\n` +
      `After signing in you go straight to your dashboard.`,
  });
  revalidatePath("/admin/users");
  return { ok: true, message: result.message + (sent ? " A welcome email with sign-in steps was sent." : " The welcome email could not be sent; tell them to sign in at /login.") };
}
