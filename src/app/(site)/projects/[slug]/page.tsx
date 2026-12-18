/**
 * PROJECT PAGE  (/projects/timmiri-township, ...)
 *
 * Top to bottom: aerial hero with name and RERA number, four figures, then
 * two columns: the main story (layout preview, story blocks, amenities,
 * connectivity, gallery, documents and approvals) and a sticky "Enquire" card.
 * On phones and tablets the enquiry card becomes a bar fixed to the bottom.
 *
 * Server Component: everything is rendered on the server. Only the 360° strip
 * runs a little script. Pages are built ahead of time (generateStaticParams).
 */
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AerialScene } from "@/components/projects/AerialScene";
import { ConnectivityMap } from "@/components/projects/ConnectivityMap";
import { PanoScroller } from "@/components/projects/PanoScroller";
import { ReraQr } from "@/components/projects/ReraQr";
import { VisitWebsite } from "@/components/projects/VisitWebsite";
import {
  ButtonLink,
  ExternalButtonLink,
  buttonClass,
} from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { StatusPill } from "@/components/ui/Pill";
import { StatTile } from "@/components/ui/StatTile";
import {
  getPlotStatusCounts,
  getProjectBySlug,
  getProjects,
  getPublicPlots,
  getSiteSettings,
  getSmallestPlotSqft,
} from "@/lib/content";
import { SCENE_PLOT_COLOURS } from "@/lib/aerial-geometry";
import { inr, num, telLink, whatsappLink } from "@/lib/format";
import {
  PLOT_STATUS_LABEL,
  type GalleryItem,
  type PlotStatus,
  type ProjectStatus,
  type StoryBlock,
} from "@/types/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProjectBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.seo?.title.trim() || p.name,
    description:
      p.seo?.description.trim() ||
      `${p.tagline} ${p.location}, ${p.state}.${p.approval ? ` ${p.approval} approved plotted layout.` : ""}`,
    openGraph: {
      images: [
        {
          url: p.cover.src,
          width: p.cover.width,
          height: p.cover.height,
          alt: p.cover.alt,
        },
      ],
    },
  };
}

const STATUSES = Object.keys(PLOT_STATUS_LABEL) as PlotStatus[];

/** What a section with no details yet says, worded for the project's status. */
function soonNote(status: ProjectStatus): string {
  switch (status) {
    case "upcoming":
      return "Coming soon. Details will be shared at launch: call or WhatsApp us to be told first.";
    case "completed":
      return "Coming soon. This project is completed: call or WhatsApp us for the details.";
    default:
      return "Coming soon. Call or WhatsApp us for the latest details.";
  }
}

function ComingSoon({ status }: { status: ProjectStatus }) {
  return (
    <p className="rounded-[10px] border border-dashed border-line bg-surface px-3.5 py-3 text-sm text-muted">
      {soonNote(status)}
    </p>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) notFound();

  const [plots, counts, sizeFrom, site] = await Promise.all([
    getPublicPlots(p.id),
    getPlotStatusCounts(p.id),
    getSmallestPlotSqft(p.id),
    getSiteSettings(),
  ]);
  const hasPlots = p.totalPlots > 0;
  const brochure = whatsappLink(
    site.whatsapp,
    `Hi SGK, please send me the brochure for ${p.name}.`,
  );
  const here = `/projects/${p.slug}`;
  const website = p.website?.trim() || "";
  const done = p.status === "completed";
  // Empty figures: "Soon" for live and upcoming projects, "On request" once completed.
  const blank = done ? "On request" : "Soon";

  return (
    <>
      {/* Hero: aerial view, dark shade at the bottom, text on top */}
      <section
        className="relative grid min-h-[min(520px,78vh)] items-end overflow-hidden bg-hero-bg text-hero-fg"
        aria-labelledby="project-title"
      >
        <AerialScene
          projectId={p.id}
          name={p.name}
          plots={plots}
          uid="hero"
          framing="hero"
          className="absolute inset-0 block size-full"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(8,12,6,.85),rgba(8,12,6,.1)_60%)]" />
        <Container className="relative z-[1] grid gap-2.5 pb-8 pt-7">
          <Breadcrumbs
            onDark
            items={[
              { label: "Projects", href: "/projects" },
              { label: p.name },
            ]}
          />
          <StatusPill status={p.status} />
          <h1 id="project-title">{p.name}</h1>
          <p className="text-hero-fg/80">{p.tagline}</p>
          <p className="text-hero-fg/80 tabular-nums">
            <span aria-hidden="true">📍 </span>
            {p.location}, {p.state}
            {p.acres > 0 && ` · ${p.acres} acres`}
          </p>
          {p.rera && (
            <span className="inline-flex w-max max-w-full items-center gap-1.5 overflow-hidden text-ellipsis rounded-md border border-white/35 bg-white/[.12] px-[9px] py-[5px] font-mono text-xs leading-none text-white">
              RERA {p.rera}
            </span>
          )}
          {/* On phones and tablets the enquiry card is hidden, so the link sits in the hero. */}
          <VisitWebsite
            href={website}
            className="inline-flex w-max cursor-pointer items-center gap-1.5 rounded-full border border-white/40 bg-white/[.12] px-3.5 py-2 text-sm font-semibold text-white no-underline transition-colors hover:bg-white/25 min-[960px]:hidden"
          />
        </Container>
      </section>

      <Container className="grid gap-7 pb-14 pt-7">
        <div className="grid grid-cols-2 gap-3 min-[760px]:grid-cols-4">
          <StatTile
            value={hasPlots ? p.totalPlots : blank}
            label="Total plots"
          />
          <StatTile
            value={hasPlots ? p.availablePlots : blank}
            label="Available"
          />
          <StatTile
            value={sizeFrom ? num(sizeFrom) : blank}
            label="Sizes from (sqft)"
          />
          <StatTile
            value={p.fromRatePerSqft ? inr(p.fromRatePerSqft) : blank}
            label="Price from /sqft"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-[minmax(0,1fr)_320px] min-[960px]:items-start">
          <div className="grid min-w-0 gap-8">
            {/* Read-only layout preview */}
            <section className="grid gap-4" aria-label="Layout preview">
              <div className="relative aspect-[16/10] max-w-full overflow-hidden rounded-card bg-hero-bg">
                <AerialScene
                  projectId={p.id}
                  name={p.name}
                  plots={plots}
                  uid="prev"
                  framing="preview"
                  className="absolute inset-0 block size-full"
                />
                <span className="absolute right-3 top-3 z-[1] rounded-[5px] bg-black/55 px-2 py-[5px] font-body text-[11px] font-semibold uppercase leading-none tracking-[.04em] text-white">
                  Read only
                </span>
                <ButtonLink
                  href={`${here}/layout`}
                  variant="gold"
                  className="absolute bottom-3 left-3 z-[1]"
                >
                  Open layout explorer
                </ButtonLink>
              </div>
              <ul
                className="flex flex-wrap gap-3.5 text-[13px] text-muted"
                aria-label="Plot status"
              >
                {STATUSES.map((s) => (
                  <li key={s} className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block size-2.5 rounded-[3px]"
                      style={{ background: SCENE_PLOT_COLOURS[s][0] }}
                    />
                    {PLOT_STATUS_LABEL[s]} ({counts[s]})
                  </li>
                ))}
              </ul>
            </section>

            <section
              className="reveal grid gap-[18px]"
              aria-label="About the project"
            >
              {p.storyBlocks.some((b) => b.type !== "text" || b.body.trim()) ? (
                p.storyBlocks.map((b, i) => <Story key={i} block={b} />)
              ) : (
                <>
                  <h2>About {p.name}</h2>
                  <ComingSoon status={p.status} />
                </>
              )}
            </section>

            <section className="reveal grid gap-4" aria-labelledby="amenities">
              <h2 id="amenities">Amenities</h2>
              {p.amenities.length === 0 ? (
                <ComingSoon status={p.status} />
              ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
                  {p.amenities.map(([name, km]) => (
                    <li
                      key={name}
                      className="grid gap-0.5 rounded-[10px] border border-line bg-surface px-3 py-2.5"
                    >
                      <b className="text-sm font-semibold">{name}</b>
                      <small className="text-muted tabular-nums">
                        {km === 0 ? "Inside the layout" : `${km} km`}
                      </small>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section
              className="reveal grid gap-4"
              aria-labelledby="connectivity"
            >
              <h2 id="connectivity">Connectivity</h2>
              {p.connectivity.length === 0 ? (
                <ComingSoon status={p.status} />
              ) : (
                <Card className="grid grid-cols-1 gap-4 min-[760px]:grid-cols-2">
                  <ConnectivityMap
                    name={p.name}
                    connectivity={p.connectivity}
                  />
                  <dl className="grid content-start">
                    {p.connectivity.map((c) => (
                      <div
                        key={c.place}
                        className="flex justify-between gap-2.5 border-b border-line py-2 text-sm"
                      >
                        <dt>{c.place}</dt>
                        <dd className="font-bold tabular-nums">{c.km} km</dd>
                      </div>
                    ))}
                  </dl>
                </Card>
              )}
            </section>

            <section className="reveal grid gap-4" aria-labelledby="gallery">
              <h2 id="gallery">Gallery</h2>
              {p.gallery.length === 0 ? (
                <ComingSoon status={p.status} />
              ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-3">
                  {p.gallery.map((g, i) => (
                    <li key={i}>
                      <GalleryTile item={g} />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="reveal grid grid-cols-1 gap-4 min-[760px]:grid-cols-2">
              <Card className="grid content-start gap-2">
                <h2 className="text-[17px]">Documents</h2>
                {p.documents.length === 0 ? (
                  <ComingSoon status={p.status} />
                ) : (
                  <>
                    <ul>
                      {p.documents.map((d) => (
                        <li
                          key={d}
                          className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line py-2.5 text-sm"
                        >
                          <span>{d}</span>
                          <span className="rounded-full border-[1.5px] border-lock bg-lock-soft px-2.5 py-1 text-[13.5px] font-semibold text-lock">
                            <span aria-hidden="true">🔒 </span>Sign in to view
                          </span>
                        </li>
                      ))}
                    </ul>
                    <ButtonLink
                      href={`/login?next=${encodeURIComponent(here)}`}
                      variant="gold"
                      size="sm"
                      className="mt-1.5 w-max"
                    >
                      Sign in to view documents
                    </ButtonLink>
                  </>
                )}
              </Card>
              <Card className="grid content-start gap-3.5">
                <h2 className="text-[17px]">Approvals</h2>
                <dl className="grid grid-cols-[max-content_1fr] gap-x-3.5 gap-y-1.5 text-sm">
                  <dt className="text-muted">Approval</dt>
                  <dd className="min-w-0">
                    {p.approval ||
                      (done ? "Details on request" : "Coming soon")}
                  </dd>
                  {p.approvalNo && (
                    <>
                      <dt className="text-muted">{p.approval} no.</dt>
                      <dd className="min-w-0 break-words font-mono">
                        {p.approvalNo}
                      </dd>
                    </>
                  )}
                  {p.rera && (
                    <>
                      <dt className="text-muted">RERA no.</dt>
                      <dd className="min-w-0 break-words font-mono">
                        {p.rera}
                      </dd>
                    </>
                  )}
                </dl>
                {p.rera && <ReraQr rera={p.rera} />}
              </Card>
            </section>
          </div>

          {/* Enquiry card: sticky beside the content on wide screens only */}
          <aside
            className="sticky top-[calc(var(--hdr-h)+16px)] hidden min-w-0 gap-3 rounded-card border border-line bg-surface p-[18px] min-[960px]:grid"
            aria-labelledby="enquire"
          >
            <Eyebrow>Enquire</Eyebrow>
            <h2 id="enquire" className="text-[17px]">
              {p.name}
            </h2>
            <p className="text-[13.5px] text-muted tabular-nums">
              {hasPlots
                ? `${p.availablePlots} of ${p.totalPlots} plots available`
                : "Plots open soon"}
              {p.fromRatePerSqft
                ? ` · from ${inr(p.fromRatePerSqft)} /sqft`
                : ""}
            </p>
            <ButtonLink href={`/visit?project=${p.slug}`} className="w-full">
              Book a site visit
            </ButtonLink>
            <ExternalButtonLink
              href={brochure}
              variant="ghost"
              className="w-full"
            >
              WhatsApp brochure
            </ExternalButtonLink>
            <VisitWebsite
              href={website}
              className={buttonClass("ghost", "md", "w-full")}
            />
            <p className="text-[13.5px] text-muted">
              Or call{" "}
              <a
                href={telLink(site.phone)}
                className="text-fg no-underline tabular-nums"
              >
                {site.phone}
              </a>
            </p>
          </aside>
        </div>
      </Container>

      {/* Bottom bar on phones and tablets. data-bottombar lifts the floating buttons above it (globals.css). */}
      <div
        data-bottombar
        className="fixed inset-x-0 bottom-0 z-45 grid grid-cols-2 gap-2.5 border-t border-line bg-surface px-[max(16px,env(safe-area-inset-right,0px))] pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 min-[960px]:hidden"
      >
        {/* Tighter padding and text on the narrowest phones so both labels fit. */}
        <ButtonLink
          href={`/visit?project=${p.slug}`}
          className="min-w-0 max-[379px]:px-2 max-[379px]:text-[13px]"
        >
          Book a site visit
        </ButtonLink>
        <ExternalButtonLink
          href={brochure}
          variant="ghost"
          className="min-w-0 max-[379px]:px-2 max-[379px]:text-[13px]"
        >
          WhatsApp brochure
        </ExternalButtonLink>
      </div>
    </>
  );
}

function Story({ block: b }: { block: StoryBlock }) {
  switch (b.type) {
    case "text":
      return (
        <div>
          <h3 className="mb-1.5">{b.title}</h3>
          <p>{b.body}</p>
        </div>
      );
    case "list":
      return (
        <div>
          <h3 className="mb-1.5">{b.title}</h3>
          <ul className="grid list-disc gap-1 pl-[18px]">
            {b.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      );
    case "quote":
      return (
        <blockquote className="m-0 border-l-[3px] border-gold py-1.5 pl-[18px] font-display text-[19px] font-medium leading-[1.45]">
          “{b.text}”
          <cite className="mt-1.5 block font-body text-[13px] font-normal not-italic leading-[1.4] text-muted">
            {b.by}
          </cite>
        </blockquote>
      );
    case "stats":
      return (
        <div className="grid grid-cols-2 gap-3 min-[760px]:grid-cols-4">
          {b.items.map(([v, l]) => (
            <StatTile key={l} value={v} label={l} />
          ))}
        </div>
      );
    case "image":
      return (
        <figure className="m-0 grid gap-1.5">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-hero-bg">
            <Image
              src={b.src}
              alt={b.caption}
              fill
              sizes="(min-width: 1200px) 820px, 100vw"
              className="object-cover"
            />
          </div>
          <figcaption className="text-[13px] text-muted">
            {b.caption}
          </figcaption>
        </figure>
      );
  }
}

const frame =
  "relative aspect-[4/3] max-w-full overflow-hidden rounded-xl bg-hero-bg";
const badge =
  "absolute left-2 top-2 rounded-[5px] bg-black/60 px-[7px] py-1 font-body text-[10.5px] font-semibold uppercase leading-none tracking-[.05em] text-white";

function GalleryTile({ item: g }: { item: GalleryItem }) {
  if (g.type === "youtube") {
    return (
      <a
        href={g.url}
        target="_blank"
        rel="noopener noreferrer"
        className="grid gap-1.5 text-fg no-underline"
      >
        <div className={frame}>
          <Image
            src={g.src}
            alt=""
            fill
            sizes="(min-width: 760px) 280px, 100vw"
            className="object-cover"
          />
          <span className={badge}>YouTube</span>
          <span
            className="absolute inset-0 grid place-items-center"
            aria-hidden="true"
          >
            <span className="grid size-[54px] place-items-center rounded-full bg-gold text-xl text-gold-ink">
              ▶
            </span>
          </span>
        </div>
        <small className="text-muted">
          {g.caption}{" "}
          <span className="sr-only">(opens YouTube in a new tab)</span>
        </small>
      </a>
    );
  }
  if (g.type === "pano") {
    return (
      <div className="grid gap-1.5">
        <div className={frame}>
          <PanoScroller src={g.src} caption={g.caption} />
          <span className={badge}>360°</span>
        </div>
        <small className="text-muted">
          {g.caption} · drag or scroll sideways
        </small>
      </div>
    );
  }
  return (
    <figure className="m-0 grid gap-1.5">
      <div className={frame}>
        <Image
          src={g.src}
          alt={g.caption}
          fill
          sizes="(min-width: 760px) 280px, 100vw"
          className="object-cover"
        />
      </div>
      <figcaption className="text-[13px] text-muted">{g.caption}</figcaption>
    </figure>
  );
}
