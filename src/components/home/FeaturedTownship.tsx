import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { FeaturedSlide, ProjectSummary } from "@/types/content";
import { FeaturedSlider } from "./FeaturedSlider";

export function FeaturedTownship({ project, slides, imageSecs }: { project: ProjectSummary; slides: FeaturedSlide[]; imageSecs: number }) {
  return (
    <article className="reveal grid overflow-hidden rounded-card border border-line bg-surface text-fg transition-[transform,box-shadow] duration-200 min-[760px]:grid-cols-[1.2fr_1fr]">
      <FeaturedSlider name={project.name} slides={slides} imageSecs={imageSecs} />
      <div className="grid content-center gap-2.5 p-5 min-[760px]:p-7">
        <Eyebrow>Featured township</Eyebrow>
        <h2 id="featured-h">
          {project.name.replace(/ Township$/, "")}, {project.acres} acres
        </h2>
        <p className="text-[13.5px] text-muted">{project.tagline}</p>
        <Link href={`/projects/${project.slug}/layout`} className={buttonClass("primary", "md", "w-max")}>
          View layout
        </Link>
      </div>
    </article>
  );
}
