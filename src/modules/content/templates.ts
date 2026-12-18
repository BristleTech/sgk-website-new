/**
 * TEMPLATES for project editing (server only): the shape a project's details
 * and landmarks must keep, built from all the sample projects so every kind of
 * story block and gallery item is known.
 */
import "server-only";
import { landmarks } from "@/data/landmarks";
import { projects } from "@/data/projects";
import type { Json } from "@/lib/content/shape";

const uniqueBy = <T extends { type: string }>(items: T[]) => [...new Map(items.map((i) => [i.type, i])).values()];

export const PROJECT_TEMPLATE = {
  ...projects[0]!,
  // Optional fields the first project may leave out still have to be allowed.
  website: "",
  storyBlocks: uniqueBy(projects.flatMap((p) => p.storyBlocks)),
  gallery: uniqueBy(projects.flatMap((p) => p.gallery)),
} as unknown as Json;

export const LANDMARK_TEMPLATE = Object.values(landmarks).flat() as unknown as Json;

/** A new, empty project with sensible starting values. */
export function newProjectData(id: string, slug: string, name: string, sortOrder: number) {
  const p = projects[0]!;
  return {
    ...p,
    id,
    slug,
    name,
    status: "upcoming" as const,
    location: "",
    city: "",
    state: "",
    lat: 0,
    lng: 0,
    acres: 0,
    approval: "DTCP" as const,
    approvalNo: "",
    rera: "",
    website: "",
    isFeatured: false,
    sortOrder,
    tagline: "",
    cover: { ...p.cover, alt: name },
    storyBlocks: [{ type: "text" as const, title: name, body: "" }],
    amenities: [],
    connectivity: [],
    gallery: [],
    documents: [],
  };
}
