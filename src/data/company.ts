/**
 * SAMPLE COMPANY CONTENT: the About book, MD's Note, partner programmes,
 * opportunities, careers, insights, legal pages and branch offices.
 *
 * Text copied from the design. Items to check before launch are listed in
 * docs/VERIFY-BEFORE-LAUNCH.md (legal wording, branch addresses, job
 * openings, articles, partner links). Later each list comes from its own
 * database table, edited in the admin.
 */
import type { AboutPage, Branch, Insight, Job, LegalPage, MdNote, Opportunity, PartnerType } from "@/types/content";

export const aboutPages: AboutPage[] = [
  {
    title: "Shri Gurukeshav Projects",
    text: "A Foundation for Generations, since 2022. Plotted land developments across Andhra Pradesh, Telangana, Karnataka and Tamil Nadu.",
    image: { src: "/img/about-cover.jpg", alt: "SGK cover" },
  },
  {
    title: "The Genesis of Transparent Land Buying",
    text: "Founded in 2022 with a vision to redefine South India's real estate. Every layout starts with three questions: is the paper secure, is there real access, and how far is town support?",
    image: { src: "/img/about-road.jpg", alt: "A road leading to a layout" },
  },
  {
    title: "The Pre-Audited Security Guarantee",
    text: "Rigorous title verification is completed before layout stone marking. Only pre-audited, clear titles are offered to buyers.",
    image: { src: "/img/about-seal.jpg", alt: "Documents with an approval seal" },
  },
  {
    title: "Founder",
    text: "For over 11 years, Sri Arani Shivakumar, Founder and Managing Director, has guided families, home builders and long-term land investors across Andhra Pradesh, Telangana, Karnataka and Tamil Nadu with a direct, transparent methodology.",
    image: { src: "/img/md-arani-shivakumar-hd.jpg", alt: "Sri Arani Shivakumar, Founder and Managing Director" },
  },
  {
    title: "Vision",
    text: "To become South India's most trusted and admired real estate brand, delivering world-class developments that create lasting value for customers, investors, and communities while setting new benchmarks in quality, innovation, and transparency.",
    image: { src: "/img/about-horizon.jpg", alt: "Sunrise over open land" },
  },
  {
    title: "Mission",
    text: "To transform real estate into a secure, transparent, and rewarding investment experience by delivering premium developments backed by professional planning, legal assurance, and customer-centric service.",
    image: { src: "/img/about-compass.jpg", alt: "A compass" },
  },
  {
    title: "Clarity Over Sales Pitching",
    text: "Highway and major road access\nPre-audited clear titles only\nEnd-to-end buyer support\nLayouts bordering growth corridors across AP, Telangana, Karnataka and TN",
    image: { src: "/img/about-steps.jpg", alt: "Steps" },
  },
  {
    title: "Visit us",
    text: "Corporate office in Hoskote, Karnataka, with regional offices in Chittoor, Tirupati, Vellore, Arcot, Chennai and Hyderabad. Call 8122544644 to plan a site visit.",
    image: { src: "/img/gallery-entrance.jpg", alt: "Layout entrance gate" },
  },
];

export const mdNote: MdNote = {
  title: "MD's Vision",
  name: "Sri Arani Shivakumar",
  designation: "Founder and Managing Director",
  message:
    "Our vision is to make affordable, premium lifestyles accessible to every middle-class and lower-middle-class family before 2030.\n\nPremium living should not be defined by income — it should be defined by dignity, comfort, quality, and aspiration.\n\nReal estate is not just about buying and selling land. It is about creating opportunities, building communities, and leaving a legacy for generations.",
  photo: "/img/md-arani-shivakumar-hd.jpg",
  signatureImage: "/img/md-signature.png",
};

// SAMPLE: the partner videos in the design were placeholder IDs, so they are left empty here ("Video coming soon").
export const partnerTypes: PartnerType[] = [
  {
    slug: "growth",
    name: "Growth Partner",
    intro:
      "Grow With Shri Gurukeshav Projects. Build a rewarding partnership by helping more customers discover trusted land investment opportunities. The programme is open to individuals, professionals, businesses and local networks. You get growth opportunity, marketing support, a wide project portfolio, dedicated partner support and a bigger network. How it works: join the programme, get introduced to our projects, connect with customers, and grow together.",
    video: "",
    photo: "/img/partner-growth.jpg",
    registerUrl: "https://growthpartner.shrigurukeshavprojects.com",
    faqs: [
      {
        q: "Who can become a Growth Partner?",
        a: "Anyone with a network of plot buyers: working professionals, NRIs, teachers, retired officers or local influencers. You don't need a real estate licence.",
      },
      {
        q: "How do I earn?",
        a: "You share your referral link or code. When a buyer you referred books a plot and pays the booking amount, your payout is credited after the sale agreement is signed.",
      },
      { q: "Is there a joining fee?", a: "No. Registration is free." },
      { q: "How do I track my referrals?", a: "Once approved, your partner portal shows every lead you referred, its stage and your payouts." },
    ],
  },
  {
    slug: "channel",
    name: "Channel Partner",
    intro: "For brokers and agencies who sell SGK plots with their own team.",
    video: "",
    photo: "/img/partner-channel.jpg",
    registerUrl: "https://channel.sgkprojects.in/register",
    enquiryForm: true,
    faqs: [
      {
        q: "Who is the Channel Partner programme for?",
        a: "Registered brokers, real estate agencies and their sales teams who want to sell SGK plots.",
      },
      { q: "What documents do I need to register?", a: "Your RERA agent registration, PAN, GST (if registered) and a cancelled cheque for payouts." },
      {
        q: "Do you provide marketing material?",
        a: "Yes. Brochures, layout plans, price lists, videos and site-visit support are shared in the partner portal.",
      },
      {
        q: "How is commission paid?",
        a: "Commission is paid in stages as the buyer's payments are received, as set out in your channel partner agreement.",
      },
    ],
  },
  {
    slug: "strategic",
    name: "Strategic Partner",
    intro: "For banks, builders and service firms who want a long-term tie-up with SGK.",
    video: "",
    photo: "/img/partner-strategic.jpg",
    registerUrl: "https://strategic.sgkprojects.in/register",
    comingSoon: true,
    faqs: [
      {
        q: "What is a Strategic Partner?",
        a: "A long-term tie-up with banks, home-loan providers, builders, architects and service firms that add value for SGK buyers.",
      },
      {
        q: "What kind of tie-ups do you look for?",
        a: "Project funding, home and plot loans, construction packages for plot owners, legal and survey services, and corporate employee programmes.",
      },
      { q: "How long does approval take?", a: "Our partnerships team reviews each registration and replies within 7 working days." },
      { q: "Who do I talk to after registering?", a: "A dedicated partnerships manager is assigned to you once the registration is reviewed." },
    ],
  },
];

/** SAMPLE placeholders until real partner logos arrive. */
export const partnerLogos = ["Partner bank 1", "Partner bank 2", "Partner bank 3", "Partner bank 4", "Channel partner A", "Channel partner B"];

export const opportunities: Opportunity[] = [
  {
    slug: "jd-jv",
    name: "JD / JV",
    title: "Joint Development / Joint Venture",
    intro: "Own land near Hoskote, Malur or Bengaluru? Partner with SGK to develop it into an approved plotted layout.",
    whyTitle: "How a JD / JV works",
    formTitle: "Tell us about your land",
    points: [
      "You keep ownership of your land and share in the plots or the sale value, as agreed.",
      "SGK handles title checks, approvals, layout design, roads and amenities at its own cost.",
      "Every step is in a registered agreement, with timelines and your share written down.",
      "Our team visits your land within a week of your enquiry.",
    ],
  },
  {
    slug: "investment",
    name: "Investment Opportunity",
    title: "Investment Opportunity",
    intro: "Invest alongside SGK in upcoming plotted developments, with clear titles and regular updates.",
    whyTitle: "Why invest with SGK",
    formTitle: "Send an investment enquiry",
    points: [
      "Invest in land-backed plotted projects around Bengaluru's growth corridors.",
      "Clear titles and approvals checked before any project is offered.",
      "Quarterly updates with site photos and sales progress.",
      "Plans from early-bird plot blocks to project-level participation.",
    ],
    ranges: ["Under ₹25 L", "₹25 L to ₹50 L", "₹50 L to ₹1 Cr", "₹1 Cr to ₹5 Cr", "Above ₹5 Cr"],
    types: ["Plots in an upcoming project", "Early-bird plot block", "Project-level investment", "Open to suggestions"],
  },
];

// SAMPLE openings from the design.
export const jobs: Job[] = [
  {
    slug: "sales-executive",
    kind: "job",
    title: "Sales executive",
    team: "Sales",
    location: "Hoskote",
    experience: "2–4 years",
    duration: "",
    type: "Full time",
    isOpen: true,
    description: "Own buyer enquiries from first call to booking. You will run site visits, explain approvals and close plot sales.",
    duties: ["Follow up on CRM leads every day", "Run weekend site visits", "Prepare booking paperwork with the legal team"],
  },
  {
    slug: "site-engineer",
    kind: "job",
    title: "Site engineer",
    team: "Operations",
    location: "Garden City, Timmiri",
    experience: "3–6 years",
    duration: "",
    type: "Full time",
    isOpen: true,
    description: "Supervise roads, drains, water lines and plot marking on our layouts, and keep each site ready for buyer visits.",
    duties: ["Track contractor progress against the plan", "Mark plot boundaries with the surveyor", "Report weekly progress with photos"],
  },
  {
    slug: "accounts-executive",
    kind: "job",
    title: "Accounts executive",
    team: "Operations",
    location: "Hoskote",
    experience: "1–3 years",
    duration: "",
    type: "Full time",
    isOpen: true,
    description: "Handle buyer receipts, partner payouts and vendor bills, and keep the books ready for audit.",
    duties: ["Record buyer payments and issue receipts", "Process partner commissions", "Reconcile bank statements monthly"],
  },
  {
    slug: "sales-intern",
    kind: "internship",
    title: "Sales intern",
    team: "Sales",
    location: "Hoskote",
    experience: "0–1 yr",
    duration: "3 months",
    type: "Internship",
    isOpen: true,
    description: "Help buyers find the right plot. You will answer enquiries, join site visits and keep the CRM up to date.",
    duties: ["Call new leads within 24 hours", "Join weekend site visits at our projects", "Update lead stages and notes in the CRM"],
  },
  {
    slug: "digital-marketing-intern",
    kind: "internship",
    title: "Digital marketing intern",
    team: "Digital marketing",
    location: "Hoskote",
    experience: "",
    duration: "6 months",
    type: "Internship",
    isOpen: true,
    description: "Tell the story of our projects online with photos, drone video and simple ads.",
    duties: ["Plan posts for Instagram and YouTube", "Edit short site videos", "Track which ads bring site visits"],
  },
];

export const careersIntro: [title: string, text: string][] = [
  ["Learn on real land", "Walk sites, read layouts and meet buyers from your first week."],
  ["Small team", "Work directly with the founder and the sales lead."],
  ["Based in Hoskote", "Office close to our projects, with site travel provided."],
];

// SAMPLE wording: have it checked by a lawyer before launch.
export const legalPages: LegalPage[] = [
  {
    slug: "privacy",
    title: "Privacy policy",
    updated: "11 Dec 2026",
    text: "We collect enquiry details so our team can recommend suitable projects and arrange follow-up discussions or site visits.\n\nInformation submitted on the website may be used for sales support, project communication, and service quality improvement. We do not sell customer data to third parties.\n\nYou can contact us at sales@shrigurukeshavprojects.com to request correction or removal of submitted information.",
  },
  {
    slug: "terms",
    title: "Terms of use",
    updated: "11 Dec 2026",
    text: "Project availability, pricing, and inventory status may change. Enquiry submission does not reserve inventory or create a contractual commitment.\n\nAll project details on the website are intended to support early-stage discovery and sales conversations. Buyers should complete legal, pricing, and availability verification with the team before making a decision.\n\nBy using the website, you agree that submitted information may be used for follow-up, project updates, and consultation related to your real-estate enquiry.",
  },
  {
    slug: "rera-disclaimer",
    title: "RERA disclaimer",
    updated: "24 Nov 2026",
    text: "Project details on this website are shared in line with the Real Estate (Regulation and Development) Act, 2016. RERA registration numbers are shown on each project page where applicable.\n\nBuyers should verify all approvals and documents before booking. Nothing on this website is an offer or a contract.",
  },
];

// Cities from the live site. Street addresses, hours and branch phones are still to come from SGK.
const branch = (id: string, name: string, address: string, photo: string, head = false): Branch => ({
  id,
  head,
  name,
  address,
  photo,
  hours: "Mon to Sat, 9:30 am to 6:30 pm",
  phone: "+91 81225 44644",
  email: "sales@shrigurukeshavprojects.com",
  whatsapp: "918122544644",
  mapsUrl: "",
});
export const branches: Branch[] = [
  branch("hoskote", "Hoskote corporate office", "Hoskote, Karnataka", "/img/office-1.jpg", true),
  branch("chittoor", "Chittoor office", "Chittoor, Andhra Pradesh", "/img/office-2.jpg"),
  branch("tirupati", "Tirupati office", "Tirupati, Andhra Pradesh", "/img/office-3.jpg"),
  branch("vellore", "Vellore office", "Gandhi Nagar, Vellore, Tamil Nadu", "/img/office-4.jpg"),
  branch("arcot", "Arcot office", "Arcot, Tamil Nadu", "/img/office-1.jpg"),
  branch("chennai", "Chennai office", "Chennai, Tamil Nadu", "/img/office-2.jpg"),
  branch("hyderabad", "Hyderabad office", "Kondapur, Hyderabad, Telangana", "/img/office-3.jpg"),
];

// SAMPLE articles from the design.
export const insights: Insight[] = [
  {
    slug: "hoskote-plot-prices-2026",
    title: "Hoskote plot prices in 2026: what changed",
    category: "Market",
    date: "2026-11-12",
    author: "SGK research desk",
    image: "/img/insight-market.jpg",
    excerpt: "Average market rates around Hoskote rose about 11% this year. Here is what is driving it and what it means for buyers.",
    body: "Hoskote has moved from a weekend-plot market to a place people plan to live. The satellite town ring road, the metro extension towards Whitefield and new warehousing along NH 75 all pull demand east.\n\nOur sales desk saw the average rate for approved plots rise from about ₹3,100 to ₹3,450 per sqft over the year. Guidance values have not kept pace, so the gap between the government figure and market price is wider than it was.\n\nFor buyers, the practical advice is the same as ever: check the layout approval, walk the land, and compare the full cost with stamp duty and registration, not just the rate per sqft.",
  },
  {
    slug: "dtcp-vs-bmrda-approval",
    title: "DTCP, BMRDA, RERA: which approval does your plot need?",
    category: "Legal",
    date: "2026-10-28",
    author: "SGK legal team",
    image: "/img/insight-legal.jpg",
    excerpt: "A plain-language guide to the approvals that make a plotted layout safe to buy, and where to check them.",
    body: "Every plotted layout needs a sanctioned plan from the local planning authority. Around Bengaluru that is BMRDA or BIAAPA; in Andhra Pradesh it is DTCP.\n\nLayouts above a set size must also be registered with RERA. The RERA number lets you see the approved plan and the promoter's details online.\n\nAsk for both numbers before you pay a token amount. On every SGK project page the approval numbers sit next to the documents.",
  },
  {
    slug: "nri-buying-plot-checklist",
    title: "Buying a plot from abroad: an NRI checklist",
    category: "NRI",
    date: "2026-10-05",
    author: "SGK research desk",
    image: "/img/insight-nri.jpg",
    excerpt: "Power of attorney, payments through NRE or NRO accounts, and how to do a site visit by video.",
    body: "NRIs can buy residential plots in India without RBI approval. Payments must come through an NRE, NRO or FCNR account.\n\nIf you can't travel for registration, give a registered power of attorney to a family member. Our team can walk the plot with you on a video call first.\n\nKeep every payment receipt: you'll need them for tax when you sell.",
  },
];
