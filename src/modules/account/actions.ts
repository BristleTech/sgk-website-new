"use server";

/**
 * CUSTOMER ACTIONS. Each one checks the caller again on the server
 * (authorize). A person may only ever change their own details.
 */
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { NOT_SET_UP } from "@/modules/auth/config";
import { authorize } from "@/modules/auth/session";

export type SaveResult = { ok: true; message: string } | { ok: false; error: string };

export async function updateMyName(rawName: string): Promise<SaveResult> {
  const auth = await authorize("account", "edit");
  if (!auth.ok) return auth;
  const fullName = String(rawName ?? "").trim().slice(0, 120);
  if (!fullName) return { ok: false, error: "Enter your full name." };
  const db = getDb();
  if (!db) return { ok: false, error: NOT_SET_UP };
  await db.update(users).set({ fullName }).where(eq(users.id, auth.session.userId));
  revalidatePath("/account");
  return { ok: true, message: "Name saved." };
}
