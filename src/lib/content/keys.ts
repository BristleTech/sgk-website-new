/**
 * CONTENT KEYS: every piece of website content kept in the site_content table
 * (one row per key), with the admin module that edits it and the sample used
 * until the row exists.
 *
 * The sample is also the "template" the admin editor follows: an edit must
 * keep the sample's shape (same fields, same kinds of value).
 *
 * Projects and plots have their own tables (see src/db/schema.ts).
 */
import { aboutPages, branches, careersIntro, insights, jobs, legalPages, mdNote, opportunities, partnerLogos, partnerTypes } from "@/data/company";
import { faqs } from "@/data/faqs";
import { leadFollowUp } from "@/data/follow-up";
import { homeContent } from "@/data/home";
import { siteSettings } from "@/data/site";
import { testimonials } from "@/data/testimonials";
import { areaRates, areaRateSources, calcSettings, visitSlots } from "@/data/tools";
import type { Module } from "@/modules/auth/permissions";

type Entry<T> = { label: string; about: string; module: Module; sample: T };
const entry = <T,>(label: string, module: Module, about: string, sample: T): Entry<T> => ({ label, module, about, sample });

export const CONTENT = {
  // Settings
  site: entry("Contact and menus", "settings", "Brand, phone, WhatsApp, emails, office, social links, header menu and footer.", siteSettings),
  branches: entry("Branch offices", "settings", "Branches on the Contact page: address, phone, hours, map and photo.", branches),
  visitSlots: entry("Site-visit times", "settings", "Visit times by weekday, visitors per slot and closed dates.", visitSlots),
  leadFollowUp: entry(
    "Enquiry follow-up",
    "settings",
    "WhatsApp after an enquiry, where partner applications are emailed, and the staff 'Reply on WhatsApp' messages. Use {name}, {ref}, {enquiry}, {project} and, in replies, {staff}; a line whose placeholders all come out empty is left out.",
    leadFollowUp,
  ),
  // Content
  home: entry("Home page", "content", "Hero slides, trust points, featured slider, tool cards, numbers and section titles.", homeContent),
  faqs: entry("FAQ", "content", "Questions and answers. Tick 'show on home' to list one on the home page.", faqs),
  testimonials: entry("Testimonials", "content", "Customer stories on the home page, with an optional YouTube video.", testimonials),
  aboutPages: entry("About book", "content", "The pages of the About SGK book.", aboutPages),
  mdNote: entry("MD's Note", "content", "The Managing Director's message, photo and signature.", mdNote),
  partnerTypes: entry("Partner programmes", "content", "Growth, Channel and Strategic partner pages: intro, video, FAQs and switches.", partnerTypes),
  partnerLogos: entry("Partner logos", "content", "Names shown under 'Banks and partners we work with'.", partnerLogos),
  opportunities: entry("Opportunities", "content", "JD / JV and Investment pages: titles, intro and points.", opportunities),
  insights: entry("Insights", "content", "Articles on the Insights page.", insights),
  legalPages: entry("Legal pages", "content", "Privacy policy, terms of use and RERA disclaimer.", legalPages),
  // Careers
  jobs: entry("Openings", "careers", "Jobs and internships. Untick 'is open' to hide one from the website.", jobs),
  careersIntro: entry("Careers intro", "careers", "The points at the top of the Careers page.", careersIntro),
  // Price tools
  areaRates: entry("Area rates", "areaRates", "Guidance value, market range and yearly trend for each pincode. Type a pincode and its area, district, state, latitude and longitude fill in from the map; you enter the rates. Any other pincode a visitor searches shows the nearest area here (within 40 km).", areaRates),
  areaRateSources: entry("Rate sources", "areaRates", "Where the guidance, market and trend figures come from, and when they were updated.", areaRateSources),
  calcSettings: entry("Calculator settings", "calculators", "Stamp duty and charges by state, plot premiums and loan defaults.", calcSettings),
};

export type ContentKey = keyof typeof CONTENT;
export type ContentOf<K extends ContentKey> = (typeof CONTENT)[K]["sample"];

export const CONTENT_KEYS = Object.keys(CONTENT) as ContentKey[];
export const isContentKey = (k: unknown): k is ContentKey => typeof k === "string" && Object.hasOwn(CONTENT, k);
export const keysForModule = (m: Module): ContentKey[] => CONTENT_KEYS.filter((k) => CONTENT[k].module === m);

/** Cache tag for everything read from the database by src/lib/content. */
export const CONTENT_TAG = "site-content";
