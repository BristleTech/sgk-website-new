/** Old address /admin/pricing?project= : pricing is now a view of the plot editor. */
import { redirect } from "next/navigation";
import { requireStaff } from "@/modules/auth/session";
import { firstProjectId } from "@/modules/projects/data";

type Props = { searchParams: Promise<{ project?: string | string[] }> };

export default async function OldPricing({ searchParams }: Props) {
  await requireStaff("/admin/pricing");
  const p = (await searchParams).project;
  const id = typeof p === "string" && p ? p : await firstProjectId();
  redirect(`/admin/projects/${encodeURIComponent(id)}/plots?view=pricing`);
}
