import type { HomeContent } from "@/types/content";

// Home page content blocks. Later this comes from the "content_blocks" table (admin > Content).
// Photos are sample stock images (Unsplash, free licence). Replace them with SGK's own photos before launch.
export const homeContent: HomeContent = {
  heroIntervalSecs: 5,
  heroSlides: [
    {
      id: "aerial",
      title: "A Foundation for Generations",
      text: "We create destinations where dreams flourish and thrive. Since 2022.",
      media: { kind: "image", src: "/img/hero-fields-aerial.jpg", alt: "Aerial view of a road running past green fields" },
    },
    {
      id: "sketch",
      title: "Clear, pre-verified documentation",
      text: "Complete legal and title verification before we present a layout, ready for bank loans and registration.",
      media: { kind: "plan" },
    },
    {
      id: "gate",
      title: "Gated layouts with grand entrances",
      text: "Compound walls, a staffed gate and CCTV from day one.",
      media: { kind: "image", src: "/img/hero-gate.jpg", alt: "Gated entrance of a layout" },
    },
    {
      id: "sunrise",
      title: "Wake up to open skies",
      text: "Plots surrounded by farmland and hills, under an hour from Bengaluru.",
      media: { kind: "image", src: "/img/hero-open-sky.jpg", alt: "Green fields and low hills under a clear sky" },
    },
    {
      id: "avenue",
      title: "40 ft and 30 ft blacktop roads",
      text: "Roads, drains and street lights are built before registration.",
      media: { kind: "image", src: "/img/hero-country-road.jpg", alt: "Paved road lined with trees in morning light" },
    },
    {
      id: "drone",
      title: "22 acres. One vision for Timmiri's future.",
      text: "Garden City by Shri Gurukeshav Projects: a gated plotted development at Timmiri, Arcot.",
      media: { kind: "image", src: "/img/hero-drone.jpg", alt: "Drone view of the Timmiri site" },
    },
    {
      id: "park",
      title: "Parks in every layout",
      text: "Landscaped parks, walking paths and play areas for the family.",
      media: { kind: "image", src: "/img/hero-green-park.jpg", alt: "Shaded park with lawns and a walking path" },
    },
    {
      id: "night",
      title: "Street lights on every road",
      text: "Underground drainage, water lines and power to every plot.",
      media: { kind: "image", src: "/img/hero-dusk-lights.jpg", alt: "Street lights along a road at dusk" },
    },
  ],
  trustTitle: "Rooted in Values, Built for Generations",
  trustIntro:
    "We help people buy land with clarity and less confusion. Since 2022, we have focused on one thing: plotted layouts with clear documentation, real road access, and locations families can actually picture living in. No jargon, no rushed decisions — just straight answers before you buy.",
  trust: [
    {
      title: "Locations chosen for real connectivity",
      text: "Handpicked layouts bordering highway connections and growing town limits, close to schools, hospitals and bus routes across Andhra Pradesh and Tamil Nadu.",
    },
    {
      title: "Clear, pre-verified documentation",
      text: "Complete legal and title verification before we present a layout, with paperwork ready for bank loans, registration and transfer.",
    },
    {
      title: "Support through every stage",
      text: "From site visits to documentation and financing assistance, our team stays with you through registration and after.",
    },
  ],
  // Matches the 3D walkthrough video: the gated entrance, then a flight over the plotted layout.
  featured: {
    eyebrow: "Featured township · 3D walkthrough",
    title: "Garden City",
    text: "Take the 3D tour: in through the gated entrance, under its sculpted canopy, then up over the plotted layout with its wide internal roads and landscaped green avenue.",
    highlights: ["Gated entrance with security cabin", "Boom barriers at entry and exit", "Wide internal roads", "Landscaped green avenue"],
    buttonLabel: "View layout",
  },
  featuredSlides: [
    {
      kind: "video",
      src: "/img/featured-video.mp4",
      poster: "/img/featured-video-poster.jpg",
      caption: "Garden City 3D walkthrough: the entrance gate and the plotted layout",
    },
    { kind: "image", src: "/img/featured-gate.jpg", caption: "Garden City entrance gate" },
  ],
  featuredImageSecs: 6,
  tools: [
    { icon: "₹", title: "Land price calculator", text: "Plot cost with stamp duty, registration and other charges.", href: "/tools/land-price" },
    { icon: "#", title: "Pincode lookup", text: "Guidance value and market range for any area.", href: "/tools/pincode" },
    { icon: "%", title: "EMI calculator", text: "Monthly instalment for a plot loan.", href: "/tools/emi" },
  ],
  stats: [
    { label: "Years of excellence", value: 5, suffix: "+", icon: "project" },
    { label: "Happy customers", value: 600, suffix: "+", icon: "family" },
    { label: "Active channel partners", value: 700, suffix: "+", icon: "plot" },
    { label: "In-house professionals", value: 100, suffix: "+", icon: "area" },
  ],
  testimonialsTitle: "Happy Customers",
};
