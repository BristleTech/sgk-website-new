/**
 * After any content change: clear the cached content and rebuild the
 * website's pages on their next visit. Call only from server actions.
 */
import "server-only";
import { revalidatePath, updateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content/keys";

export function refreshWebsite(): void {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}
