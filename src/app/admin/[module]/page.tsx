/**
 * OTHER STAFF MODULES. Content modules (Settings, Content, Careers, Area
 * rates, Calculators) show their editor here (?key= picks the section).
 * Media, Documents and 3D studio belong to a project, so their old addresses
 * go to the first project's screen. The role is checked first: a role without
 * access sees "Your role can't open this module", whatever the menu shows.
 */
import { notFound, redirect } from "next/navigation";
import { keysForModule } from "@/lib/content/keys";
import { levelFor } from "@/modules/auth/permissions";
import { requireStaff } from "@/modules/auth/session";
import { moduleBySlug } from "@/modules/admin/modules";
import { NoAccess } from "@/modules/admin/notices";
import { ContentModulePage } from "@/modules/content/ContentModulePage";
import { firstProjectId } from "@/modules/projects/data";
import { calculatorsLive } from "@/lib/tools";
import { AHead } from "@/modules/admin/ui";

type Props = { params: Promise<{ module: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props) {
  const m = moduleBySlug((await params).module);
  return { title: m?.label ?? "Not found" };
}

export default async function AdminModulePage({ params, searchParams }: Props) {
  const { module: slug } = await params;
  const m = moduleBySlug(slug);
  const isContent = !!m && keysForModule(m.module).length > 0;
  const projectScoped = m?.module === "media" || m?.module === "documents" || m?.module === "studio";
  // Built modules other than content ones have their own route folder.
  if (!m || (!isContent && !projectScoped)) notFound();
  const session = await requireStaff(`/admin/${slug}`);
  const level = levelFor(session.role, m.module);
  if (!level) return <NoAccess role={session.role} title={m.label} />;
  if (projectScoped) redirect(m.href(await firstProjectId()));
  if (m.module === "calculators" && !calculatorsLive) {
    return (
      <>
        <AHead title="Calculators 🔒" sub="Coming soon" />
        <div className="card gate">
          <h3>Locked until the calculators open on the website</h3>
          <p className="meta">
            The land price calculator, EMI calculator and price analysis show &ldquo;Coming soon&rdquo; on the website, so their settings (stamp duty and
            charges by state, plot premiums, loan defaults) are locked here too. This page opens by itself when one of those tools goes live.
          </p>
          <p className="meta">The pincode lookup is already live: its figures are in Area rates.</p>
        </div>
      </>
    );
  }
  const key = (await searchParams).key;
  return <ContentModulePage m={m} level={level} keyParam={typeof key === "string" ? key : undefined} />;
}
