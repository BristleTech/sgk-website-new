/**
 * MD'S NOTE  (/about/md-note)
 * The Managing Director's message on its own page.
 */
import type { Metadata } from "next";
import { MdNoteBlock } from "@/components/about/MdNoteBlock";
import { ButtonLink } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PageShell } from "@/components/ui/PageShell";
import { getMdNote } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const note = await getMdNote();
  return {
    title: "MD's Note",
    description: `A note from ${note.name}, ${note.designation} of Shri Gurukeshav Projects.`,
  };
}

export default async function MdNotePage() {
  const note = await getMdNote();
  return (
    <PageShell>
      <Breadcrumbs items={[{ label: "About", href: "/about" }, { label: "MD's Note" }]} />
      <MdNoteBlock note={note} asPage />
      <div className="flex flex-wrap gap-2.5">
        <ButtonLink href="/about">Read the SGK story</ButtonLink>
        <ButtonLink href="/projects" variant="ghost">
          Explore projects
        </ButtonLink>
      </div>
    </PageShell>
  );
}
