/** /tools has no page of its own: send visitors to the first price tool. */
import { redirect } from "next/navigation";

export default function ToolsPage() {
  redirect("/tools/land-price");
}
