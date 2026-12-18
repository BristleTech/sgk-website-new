/**
 * HOME PAGE  (route: /)
 *
 * Server Component: it runs on the server, reads all content through
 * src/lib/content, and sends finished HTML to the browser.
 *
 * Page order, top to bottom (same as the design):
 *   1. Hero slider          - full-width photos with headline
 *   2. Trust cards          - light tint band
 *   3. Featured township    - green band
 *   4. Ongoing projects     - light tint band (up to 4; "See all" opens /projects)
 *   5. SGK in numbers       - green band
 *   6. Price tools          - light tint band
 *   7. Happy Customers      - green band
 *   8. FAQ + callback form  - light tint band
 *
 * To change the wording, edit src/data/*.ts (later: the database), not this file.
 */

import { CallbackForm } from "@/components/forms/CallbackForm";
import { Band } from "@/components/home/Band";
import { FaqPreview } from "@/components/home/FaqPreview";
import { FeaturedTownship } from "@/components/home/FeaturedTownship";
import { HeroSlider } from "@/components/home/HeroSlider";
import { StatCards } from "@/components/home/StatCards";
import { TestimonialCarousel } from "@/components/home/TestimonialCarousel";
import { ToolCards } from "@/components/home/ToolCards";
import { TrustSection } from "@/components/home/TrustSection";
import { LayoutStill } from "@/components/projects/LayoutStill";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { PopGrid } from "@/components/ui/PopGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getFaqs, getFeaturedProject, getHomeContent, getPlots, getProjects, getSiteSettings, getTestimonials } from "@/lib/content";

export default async function HomePage() {
  const [settings, home, projects, featured, testimonials, faqs] = await Promise.all([
    getSiteSettings(),
    getHomeContent(),
    getProjects(),
    getFeaturedProject(),
    getTestimonials(),
    getFaqs({ homeOnly: true }),
  ]);
  // The "plan" hero slide draws the first project's layout.
  const planProject = projects[0];
  const planPlots = planProject ? await getPlots(planProject.id) : [];

  return (
    <>
      <HeroSlider
        brand={settings.brand}
        slides={home.heroSlides}
        intervalSecs={home.heroIntervalSecs}
        plan={planProject && <LayoutStill name={planProject.name} hue={planProject.hue} plots={planPlots} />}
        stats={home.stats}
      />

      <Band tone="tint" labelledBy="trust-h">
        <TrustSection title={home.trustTitle} intro={home.trustIntro} points={home.trust} />
      </Band>

      {featured && (
        <Band tone="green" labelledBy="featured-h">
          <FeaturedTownship project={featured} copy={home.featured} slides={home.featuredSlides} imageSecs={home.featuredImageSecs} />
        </Band>
      )}

      <Band tone="tint" labelledBy="projects-h">
        <div className="grid gap-4">
          <SectionHeading id="projects-h" action={{ label: "See all projects", href: "/projects" }}>
            Ongoing projects
          </SectionHeading>
          {/* Home shows up to 4 ongoing projects; "See all projects" opens the full list. */}
          <PopGrid className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
            {projects
              .filter((p) => p.status === "ongoing")
              .slice(0, 4)
              .map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
          </PopGrid>
        </div>
      </Band>

      <Band tone="green">
        <h2 className="sr-only">SGK in numbers</h2>
        <StatCards stats={home.stats} onDark />
      </Band>

      <Band tone="tint" labelledBy="tools-h">
        <ToolCards tools={home.tools} />
      </Band>

      <Band tone="green" labelledBy="testimonials-h">
        <TestimonialCarousel title={home.testimonialsTitle} items={testimonials} />
      </Band>

      <Band tone="tint" labelledBy="faq-h">
        <div className="reveal grid grid-cols-1 gap-4 min-[860px]:grid-cols-[1.3fr_1fr]">
          <FaqPreview faqs={faqs.slice(0, 3)} />
          <div className="min-w-0 rounded-card border border-line bg-surface p-[18px]">
            <CallbackForm
              phone={settings.phone}
              heading="Request a callback"
              intro={`We'll call you back, usually the same day. Or call ${settings.phone}.`}
            />
          </div>
        </div>
      </Band>
    </>
  );
}
