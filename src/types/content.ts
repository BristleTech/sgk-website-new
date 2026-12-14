/**
 * CONTENT TYPES: the shape of every piece of content on the site.
 * TypeScript checks that the sample data and the components agree on these.
 * Each type will match a database table (or column) in Supabase later.
 */

export type NavLink = { label: string; href: string };
export type NavItem = NavLink | { label: string; children: NavLink[] };

export type SocialName = "Instagram" | "YouTube" | "Facebook" | "LinkedIn" | "WhatsApp" | "X";
export type SocialLink = { name: SocialName; url: string; enabled: boolean };

export type FooterColumn = { title: string; links: NavLink[] };

export type SiteSettings = {
  brand: string;
  shortBrand: string;
  logoTagline: string;
  /** One-paragraph summary used in the footer and as the default meta description. */
  tagline: string;
  /** Display format, e.g. "+91 81225 44644". */
  phone: string;
  /** Digits only, for wa.me links. */
  whatsapp: string;
  email: string;
  hrEmail: string;
  investEmail: string;
  office: { name: string; address: string; hours: string };
  social: SocialLink[];
  menu: NavItem[];
  footerColumns: FooterColumn[];
  logo: ImageAsset;
};

export type ImageAsset = { src: string; alt: string; width: number; height: number };

export type HeroSlide = {
  id: string;
  title: string;
  text: string;
  /** A photo, or "plan" to draw the first project's layout instead. */
  media: { kind: "image"; src: string; alt: string } | { kind: "plan" };
};

export type TrustPoint = { title: string; text: string };

export type ToolTeaser = { icon: string; title: string; text: string; href: string };

export type StatIcon = "project" | "family" | "plot" | "area";
export type HomeStat = { label: string; value: number; suffix: string; icon: StatIcon };

export type FeaturedSlide =
  | { kind: "video"; src: string; poster: string; caption: string }
  | { kind: "image"; src: string; caption: string };

export type HomeContent = {
  heroIntervalSecs: number;
  heroSlides: HeroSlide[];
  trustTitle: string;
  trustIntro: string;
  trust: TrustPoint[];
  featuredSlides: FeaturedSlide[];
  featuredImageSecs: number;
  tools: ToolTeaser[];
  stats: HomeStat[];
  testimonialsTitle: string;
};

export type ProjectStatus = "ongoing" | "upcoming" | "completed" | "sold out";
export type Approval = "DTCP" | "BMRDA" | "RERA";

export type StoryBlock =
  | { type: "text"; title: string; body: string }
  | { type: "stats"; items: [value: string, label: string][] }
  | { type: "quote"; text: string; by: string }
  | { type: "list"; title: string; items: string[] }
  | { type: "image"; caption: string; src: string };

export type GalleryItem =
  | { type: "image"; caption: string; src: string }
  | { type: "youtube"; caption: string; src: string; url: string }
  | { type: "pano"; caption: string; src: string };

export type Project = {
  id: string;
  slug: string;
  name: string;
  status: ProjectStatus;
  location: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  acres: number;
  approval: Approval;
  approvalNo: string;
  rera: string;
  isFeatured: boolean;
  sortOrder: number;
  /** Base hue for drawn layout art. */
  hue: number;
  tagline: string;
  cover: ImageAsset;
  storyBlocks: StoryBlock[];
  /** [name, km away]; 0 means inside the layout. */
  amenities: [name: string, km: number][];
  connectivity: { place: string; km: number; bearing: number }[];
  gallery: GalleryItem[];
  documents: string[];
};

export type PlotStatus = "available" | "hold" | "booked" | "sold";
export type Facing = "East" | "West" | "North" | "South" | "North-East" | "North-West";

export type Plot = {
  projectId: string;
  no: number;
  status: PlotStatus;
  facing: Facing;
  width: number;
  depth: number;
  sqft: number;
  roadWidth: 30 | 40;
  corner: boolean;
  park: boolean;
  ratePerSqft: number;
  price: number;
};

/** A project with the plot figures the cards and filters need. */
export type ProjectSummary = Project & {
  totalPlots: number;
  availablePlots: number;
  fromRatePerSqft: number | null;
};

export type Testimonial = {
  name: string;
  place: string;
  text: string;
  /** YouTube link; empty shows "Video coming soon". */
  videoUrl: string;
  poster: string;
};

export type FaqCategory = "Buying" | "Loans" | "Legal" | "Site visits" | "NRI";
export type Faq = { category: FaqCategory; q: string; a: string; showOnHome: boolean };

/** A place shown on the layout explorer's aerial view. */
export type Landmark = {
  name: string;
  icon: string;
  /** "amenity" = inside the layout (blue label); otherwise a nearby place (orange label). */
  type?: "amenity";
  km?: number;
  /** Drive time in minutes. */
  min?: number;
  note?: string;
  /** Where the dot sits in the aerial scene, in % across and % down. */
  x?: number;
  y?: number;
  /** "park" places the dot on the layout's park instead of x/y. */
  anchor?: "park";
};

/**
 * What a signed-out visitor may see about a plot: its number and status only.
 * Price, size and facing stay on the server (later enforced by Supabase row-level security).
 */
export type PublicPlot = Pick<Plot, "no" | "status">;

export const PLOT_STATUS_LABEL: Record<PlotStatus, string> = {
  available: "Available",
  hold: "Hold",
  booked: "Booked",
  sold: "Sold",
};

/** Charges per state used by the land price calculator. */
export type StateCharges = {
  stampDutyPct: number;
  registrationPct: number;
  developmentPerSqft: number;
  legalFee: number;
  gstPctOnDevelopment: number;
};

export type CalcSettings = {
  states: Record<string, StateCharges>;
  premiums: { cornerPct: number; parkPct: number; eastPct: number };
  /** Default loan terms. downOptions = the down payments (₹) a visitor can pick. */
  loan: { ratePct: number; years: number; downAmount: number; downOptions: number[] };
  source: string;
  /** ISO date, e.g. "2026-11-01". */
  updated: string;
};

/** Land rates for one area, each figure with its source (see AreaRateSources). */
export type AreaRate = {
  pincode: string;
  area: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  /** Government guidance value, ₹ per sq ft. */
  guidance: number;
  marketLow: number;
  marketHigh: number;
  /** [year, average market ₹/sq ft]. */
  trend: [year: number, rate: number][];
};

export type RateSource = { source: string; updated: string };
export type AreaRateSources = { guidance: RateSource; market: RateSource; trend: RateSource };

/** Site-visit times: by weekday (0 = Sunday), visitors per slot, and closed dates. */
export type VisitSlots = {
  capacity: number;
  byWeekday: Record<number, string[]>;
  blackout: string[];
};

/** One page of the About "book": a picture on the left, title and text on the right. */
export type AboutPage = {
  title: string;
  /** One paragraph, or several lines that show as a bullet list. */
  text: string;
  image: { src: string; alt: string };
};

export type MdNote = {
  title: string;
  name: string;
  designation: string;
  /** Paragraphs separated by a blank line. */
  message: string;
  photo: string;
  signatureImage: string;
};

export type PartnerType = {
  slug: string;
  name: string;
  intro: string;
  /** YouTube link; empty shows "Video coming soon". */
  video: string;
  photo: string;
  registerUrl: string;
  faqs: { q: string; a: string }[];
};

export type Opportunity = {
  slug: "jd-jv" | "investment";
  name: string;
  title: string;
  intro: string;
  whyTitle: string;
  formTitle: string;
  points: string[];
  ranges?: string[];
  types?: string[];
};

export type Job = {
  slug: string;
  kind: "job" | "internship";
  title: string;
  team: string;
  location: string;
  experience: string;
  duration: string;
  type: string;
  isOpen: boolean;
  description: string;
  duties: string[];
};

export type LegalPage = { slug: "privacy" | "terms" | "rera-disclaimer"; title: string; updated: string; text: string };

export type Branch = {
  id: string;
  head?: boolean;
  name: string;
  address: string;
  hours: string;
  phone: string;
  email: string;
  whatsapp: string;
  /** Google Maps link; empty builds one from the address. */
  mapsUrl: string;
  photo: string;
};

export type Insight = {
  slug: string;
  title: string;
  category: string;
  /** ISO date. */
  date: string;
  author: string;
  excerpt: string;
  /** Paragraphs separated by a blank line. */
  body: string;
  image: string;
};
