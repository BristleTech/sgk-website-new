/**
 * FEATURED TOWNSHIP: the large card in the green band, with the video/photo
 * slider on the left and its text and "View layout" button on the right.
 * The text comes from Admin > Content > Home page ("featured"); the button
 * opens the layout of the project marked featured.
 *
 * The media box keeps the video's 16:9 shape at every width, so the
 * walkthrough is never cropped.
 */

import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import type { FeaturedSlide, HomeContent, ProjectSummary } from "@/types/content";
import { FeaturedSlider } from "./FeaturedSlider";

type Props = { project: ProjectSummary; copy?: HomeContent["featured"]; slides: FeaturedSlide[]; imageSecs: number };

export function FeaturedTownship({ project, copy, slides, imageSecs }: Props) {
  const title = copy?.title?.trim() || `${project.name.replace(/ Township$/, "")}, ${project.acres} acres`;
  const text = copy?.text?.trim() || project.tagline;
  const highlights = (copy?.highlights ?? []).filter((h) => h.trim());

  return (
    <article className="reveal grid overflow-hidden rounded-card border border-line bg-surface text-fg transition-[transform,box-shadow] duration-200 min-[900px]:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] min-[900px]:items-center">
      <FeaturedSlider name={title} slides={slides} imageSecs={imageSecs} />
      <div className="grid content-center gap-3 p-5 min-[900px]:p-7">
        <Eyebrow>{copy?.eyebrow?.trim() || "Featured township"}</Eyebrow>
        <h2 id="featured-h">{title}</h2>
        <p className="text-[14px] text-muted">{text}</p>
        {highlights.length > 0 && (
          <ul className="grid gap-1.5 text-[13.5px] min-[520px]:grid-cols-2 min-[900px]:grid-cols-1">
            {highlights.map((h) => (
              <li key={h} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-[3px] grid size-4 flex-none place-items-center rounded-full bg-accent-soft text-[10px] font-bold text-accent">
                  ✓
                </span>
                {h}
              </li>
            ))}
          </ul>
        )}
        <Link href={`/projects/${project.slug}/layout`} className={buttonClass("primary", "md", "mt-1 w-max")}>
          {copy?.buttonLabel?.trim() || "View layout"}
        </Link>
      </div>
    </article>
  );
}
