/**
 * ABOUT  (/about)
 * The SGK story as a book, the MD's Note, the numbers band and a customer quote.
 */
import type { Metadata } from "next";
import { AboutBook } from "@/components/about/AboutBook";
import { MdNoteBlock } from "@/components/about/MdNoteBlock";
import { StatCards } from "@/components/home/StatCards";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageShell } from "@/components/ui/PageShell";
import { getAboutPages, getHomeContent, getMdNote, getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "The SGK story: transparent land buying, pre-audited titles and plotted layouts across South India since 2022.",
};

export default async function AboutPage() {
  const [pages, note, home, testimonials] = await Promise.all([getAboutPages(), getMdNote(), getHomeContent(), getTestimonials()]);
  const t = testimonials[0];
  return (
    <PageShell>
      <PageHeader title="About" lede="The SGK story, one page at a time." />
      <AboutBook pages={pages} />
      <MdNoteBlock note={note} />
      <section className="grid gap-4" aria-labelledby="numbers">
        <h2 id="numbers">SGK in numbers</h2>
        <StatCards stats={home.stats} />
      </section>
      {t && (
        <section
          className="reveal grid justify-items-center gap-3.5 rounded-card border border-line bg-surface p-7 text-center"
          aria-label="What a customer says"
        >
          <blockquote className="m-0 max-w-[46ch] font-display text-[clamp(17px,2.6vw,21px)] font-medium leading-[1.5]">“{t.text}”</blockquote>
          <p className="text-[13.5px] text-muted">
            <b className="text-fg">{t.name}</b> · {t.place}
          </p>
          <ButtonLink href="/projects">Explore projects</ButtonLink>
        </section>
      )}
    </PageShell>
  );
}
