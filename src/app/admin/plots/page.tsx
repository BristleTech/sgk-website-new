/** Old address /admin/plots?project= : the plot editor now lives under its project. */
import { redirect } from "next/navigation";
import { requireStaff } from "@/modules/auth/session";
import { firstProjectId } from "@/modules/projects/data";

type Props = { searchParams: Promise<{ project?: string | string[] }> };

export default async function OldPlots({ searchParams }: Props) {
  await requireStaff("/admin/plots");
  const p = (await searchParams).project;
  const id = typeof p === "string" && p ? p : await firstProjectId();
  redirect(`/admin/projects/${encodeURIComponent(id)}/plots`);
}
