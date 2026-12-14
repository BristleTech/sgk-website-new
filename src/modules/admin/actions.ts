"use server";

/**
 * STAFF ACTIONS. Checked twice: here (authorize) and in the database, where
 * public.set_user_role() refuses anyone who isn't an admin and never removes
 * the last admin.
 */
import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isRole, ROLE_LABEL } from "@/modules/auth/permissions";
import { authorize } from "@/modules/auth/session";

export type ActionResult = { ok: true; message: string } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function changeUserRole(userId: string, role: string): Promise<ActionResult> {
  const auth = await authorize("users", "edit");
  if (!auth.ok) return auth;
  if (!UUID.test(String(userId)) || !isRole(role)) return { ok: false, error: "That change isn't valid." };

  const supabase = await getSupabaseServerClient();
  if (!supabase) return { ok: false, error: "Sign-in isn't set up on this website yet." };
  const { error } = await supabase.rpc("set_user_role", { target: userId, new_role: role });
  if (error) {
    if (error.code === "42501") return { ok: false, error: "Only a Super admin can change roles." };
    if (error.code === "P0001") return { ok: false, error: error.message };
    if (error.code === "P0002") return { ok: false, error: "That user no longer exists." };
    return { ok: false, error: "Couldn't change the role. Please try again." };
  }
  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { ok: true, message: `Role changed to ${ROLE_LABEL[role]}.` };
}
