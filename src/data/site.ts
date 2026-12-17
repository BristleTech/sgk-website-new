import type { SiteSettings } from "@/types/content";

// Company details, contact and social links come from shrigurukeshavprojects.com (Dec 2026).
// Later this comes from the "settings" table (admin > Settings).
export const siteSettings: SiteSettings = {
  brand: "Shri Gurukeshav Projects",
  shortBrand: "SGK",
  logoTagline: "A Foundation for Generations",
  tagline:
    "Plotted land developments across Andhra Pradesh, Telangana, Karnataka, and Tamil Nadu. Built on clear documentation, legal confidence, and long-term location value.",
  phone: "+91 81225 44644",
  whatsapp: "918122544644",
  email: "sales@shrigurukeshavprojects.com",
  hrEmail: "hr@shrigurukeshavprojects.com",
  investEmail: "invest@shrigurukeshavprojects.com",
  office: {
    name: "Corporate office, Hoskote",
    address: "Hoskote, Karnataka",
    hours: "Mon to Sat, 9:30 am to 6:30 pm",
  },
  logo: {
    src: "/img/logo-full.png",
    alt: "Shri Gurukeshav Projects: A Foundation for Generations",
    width: 900,
    height: 640,
  },
  social: [
    { name: "Instagram", url: "https://www.instagram.com/shrigurukeshavprojects/", enabled: true },
    { name: "YouTube", url: "https://www.youtube.com/@ShriGurukeshavProjects-2", enabled: true },
    { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61563115366463", enabled: true },
    // No LinkedIn page yet: paste it in Admin > Settings > Contact and menus > Social media and tick Show.
    { name: "LinkedIn", url: "", enabled: false },
    { name: "WhatsApp", url: "https://wa.me/918122544644", enabled: true },
    { name: "X", url: "", enabled: false },
  ],
  menu: [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    {
      label: "Tools",
      children: [
        { label: "Land price calculator 🔒", href: "/tools/land-price" },
        { label: "Pincode lookup", href: "/tools/pincode" },
        { label: "EMI calculator 🔒", href: "/tools/emi" },
        { label: "Price analysis 🔒", href: "/tools/price-analysis" },
      ],
    },
    {
      label: "About",
      children: [
        { label: "About SGK", href: "/about" },
        { label: "MD's Note", href: "/about/md-note" },
      ],
    },
    {
      label: "Partners",
      children: [
        { label: "Growth Partner", href: "/partners/growth" },
        { label: "Channel Partner", href: "/partners/channel" },
        { label: "Strategic Partner (coming soon)", href: "/partners/strategic" },
      ],
    },
    { label: "Careers", href: "/careers" },
    {
      label: "Opportunities with SGK",
      children: [
        { label: "JD / JV", href: "/opportunities/jd-jv" },
        { label: "Investment Opportunity", href: "/opportunities/investment" },
      ],
    },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],
  footerColumns: [
    {
      title: "Quick links",
      links: [
        { label: "Projects", href: "/projects" },
        { label: "Price tools", href: "/tools/land-price" },
        { label: "About", href: "/about" },
        { label: "Partners", href: "/partners" },
        { label: "FAQ", href: "/faq" },
        { label: "Careers", href: "/careers" },
        { label: "Insights", href: "/insights" },
      ],
    },
    {
      title: "Buyer support",
      links: [
        { label: "Legal", href: "/rera-disclaimer" },
        { label: "Site visit", href: "/visit" },
        { label: "Availability", href: "/projects" },
        { label: "Location guide", href: "/contact" },
      ],
    },
  ],
};
