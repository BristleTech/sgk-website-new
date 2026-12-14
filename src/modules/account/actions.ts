"use server";

/**
 * CUSTOMER ACTIONS. Each one checks the caller again on the server
 * (authorize), and the database only lets a person change their own name
 * (column grant + Row Level Security on public.profiles).
 */
import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { authorize } from "@/modules/auth/session";

export type SaveResult = { ok: true; message: string } | { ok: false; error: string };

export async function updateMyName(rawName: string): Promise<SaveResult> {
  const auth = await authorize("account", "edit");
  if (!auth.ok) return auth;
  const fullName = String(rawName ?? "").trim().slice(0, 120);
  if (!fullName) return { ok: false, error: "Enter your full name." };

  const supabase = await getSupabaseServerClient();
  if (!supabase) return { ok: false, error: "Sign-in isn't set up on this website yet." };
  const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", auth.session.userId);
  if (error) return { ok: false, error: "Couldn't save. Please try again." };
  revalidatePath("/account");
  return { ok: true, message: "Name saved." };
}
