import type { Facing, Plot, PlotStatus, Project } from "@/types/content";

// Project names, locations and descriptions come from shrigurukeshavprojects.com (Dec 2026).
// SAMPLE content to verify before launch: approval numbers, RERA numbers, plot counts, sizes and prices.
// Later this comes from the "projects" table.
export const projects: Project[] = [
  {
    id: "p1",
    slug: "timmiri-township",
    name: "Timmiri Township",
    status: "ongoing",
    location: "Timmiri, Arcot",
    city: "Arcot",
    district: "",
    state: "Tamil Nadu",
    pincode: "",
    lat: 12.77,
    lng: 79.27,
    acres: 25,
    approval: "DTCP",
    approvalNo: "DTCP/SAMPLE/2024/112",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: true,
    sortOrder: 1,
    hue: 105,
    tagline: "25 acres. One vision for Timmiri's future: an integrated township with Tower A, Tower B and Tower C.",
    seo: { title: "", description: "" },
    cover: { src: "/img/project-timmiri.jpg", alt: "Aerial view of Timmiri Township", width: 1000, height: 625 },
    storyBlocks: [
      {
        type: "text",
        title: "Township development and growth corridor",
        body: "Shri Gurukeshav Projects is transforming 25 acres at Timmiri into a landmark integrated township. Tower A, Tower B and Tower C form the Pride and Prime Project, set to establish Timmiri as a thriving growth corridor.",
      },
      { type: "stats", items: [["25", "acres"], ["3", "towers"], ["40 ft", "main road"], ["2", "parks"]] },
      {
        type: "quote",
        text: "Real estate is not just about buying and selling land. It is about creating opportunities, building communities, and leaving a legacy for generations.",
        by: "Sri Arani Shivakumar, Founder and Managing Director",
      },
      {
        type: "list",
        title: "Merits",
        items: ["Sanctioned DTCP layout", "40 ft and 30 ft blacktop roads", "Underground drainage and street lights", "Gated entrance with security"],
      },
      { type: "image", caption: "Entrance arch and main road", src: "/img/gallery-entrance.jpg" },
    ],
    amenities: [["Gated entrance", 0], ["Central park", 0], ["Children's play area", 0.2], ["Temple", 0.5], ["School", 3], ["Hospital", 6]],
    connectivity: [
      { place: "Arcot town", km: 12, bearing: 0 },
      { place: "Vellore", km: 30, bearing: 290 },
      { place: "Chennai", km: 110, bearing: 70 },
      { place: "Bengaluru", km: 200, bearing: 280 },
    ],
    gallery: [
      { type: "image", caption: "Central park", src: "/img/gallery-park.jpg" },
      { type: "image", caption: "Main road at dusk", src: "/img/gallery-road-dusk.jpg" },
      { type: "youtube", caption: "Drone walkthrough", src: "/img/gallery-drone.jpg", url: "https://www.youtube.com/" },
      { type: "pano", caption: "360 view from the entrance", src: "/img/pano-360.jpg" },
    ],
    documents: ["Layout approval (DTCP)", "Title deed summary", "Encumbrance certificate", "Brochure (PDF)"],
  },
  {
    id: "p2",
    slug: "chintamani-layout",
    name: "Chintamani Layout",
    status: "ongoing",
    location: "Near Hoskote Town, Bengaluru–Chennai Highway",
    city: "Hoskote",
    state: "Karnataka",
    lat: 13.07,
    lng: 77.8,
    acres: 3,
    approval: "BMRDA",
    approvalNo: "BMRDA/SAMPLE/2025/014",
    rera: "PRM/KA/RERA/1250/SAMPLE/0001",
    isFeatured: false,
    sortOrder: 2,
    hue: 140,
    tagline: "A Location That Defines the Future: a 3-acre premium land development in the Bengaluru growth corridor.",
    cover: { src: "/img/project-keshav.jpg", alt: "Landscaped garden at Chintamani Layout", width: 1000, height: 625 },
    storyBlocks: [
      {
        type: "text",
        title: "Where Premium Living Meets Future Growth",
        body: "A 3-acre premium land development near Hoskote Town on the Bengaluru–Chennai Highway, with quick access to the Whitefield IT hub, Kempegowda International Airport and the industrial and logistics corridor. Available plots on request; inventory is being updated.",
      },
      {
        type: "list",
        title: "Merits",
        items: [
          "3-acre premium development",
          "Strategic location near Hoskote",
          "Bengaluru–Chennai National Highway",
          "Close to Whitefield and the airport",
          "Industrial and logistics corridor",
          "Wide roads and a peaceful environment",
          "Future growth potential",
        ],
      },
    ],
    amenities: [["Wide roads", 0], ["Peaceful environment", 0], ["Hoskote Town", 4], ["Whitefield IT hub", 20], ["Kempegowda Airport", 38]],
    connectivity: [
      { place: "Hoskote Town", km: 4, bearing: 90 },
      { place: "Bengaluru–Chennai NH", km: 1, bearing: 180 },
      { place: "Whitefield IT hub", km: 20, bearing: 210 },
      { place: "Kempegowda Airport", km: 38, bearing: 320 },
    ],
    gallery: [
      { type: "image", caption: "Avenue road", src: "/img/gallery-avenue.jpg" },
      { type: "pano", caption: "360 view of the layout", src: "/img/pano-360.jpg" },
    ],
    documents: ["Layout approval (BMRDA)", "RERA certificate", "Brochure (PDF)"],
  },
  {
    id: "p3",
    slug: "near-vemu-college",
    name: "Near Vemu College",
    status: "ongoing",
    location: "Bengaluru–Tirupati Highway, near Vemu College",
    city: "Chittoor",
    state: "Andhra Pradesh",
    lat: 13.32,
    lng: 79.2,
    acres: 1.5,
    approval: "DTCP",
    approvalNo: "",
    rera: "",
    isFeatured: false,
    sortOrder: 3,
    hue: 40,
    tagline: "Every Great Investment Has a Great Address: a premium 1.5-acre layout facing the 6-lane highway.",
    cover: { src: "/img/project-guru.jpg", alt: "Highway and town near the Vemu College layout", width: 1000, height: 625 },
    storyBlocks: [
      {
        type: "text",
        title: "Every Great Investment Has a Great Address",
        body: "A premium 1.5-acre layout in Chittoor facing the Bengaluru–Tirupati 6-lane National Highway, in a rapidly developing region with educational institutions and hospitals nearby.",
      },
      { type: "stats", items: [["1.5", "acres"], ["35", "plots"], ["20", "available"], ["6-lane", "highway"]] },
      {
        type: "list",
        title: "Merits",
        items: [
          "1.5-acre premium layout",
          "6-lane highway facing",
          "Spacious roads",
          "Peaceful environment",
          "Strategic connectivity",
          "Everyday essentials nearby",
          "For living and investment",
        ],
      },
    ],
    amenities: [["Spacious roads", 0], ["Vemu College", 0.5], ["Schools and colleges", 2], ["Hospital", 5]],
    connectivity: [
      { place: "Tirupati", km: 30, bearing: 30 },
      { place: "Chandragiri", km: 20, bearing: 50 },
      { place: "Pakala", km: 12, bearing: 0 },
      { place: "Chittoor", km: 25, bearing: 230 },
    ],
    gallery: [{ type: "image", caption: "Site today", src: "/img/gallery-site-today.jpg" }],
    documents: ["Layout plan", "Brochure (PDF)"],
  },
  {
    id: "p4",
    slug: "gudimallam-airport-venture",
    name: "Gudimallam Airport Venture",
    status: "ongoing",
    location: "Behind Tirupati Airport, near Gudimallam",
    city: "Tirupati",
    state: "Andhra Pradesh",
    lat: 13.63,
    lng: 79.54,
    acres: 2,
    approval: "DTCP",
    approvalNo: "",
    rera: "",
    isFeatured: false,
    sortOrder: 4,
    hue: 70,
    tagline: "Where Your Future Finds Its Address: a premium venture right behind Tirupati Airport.",
    cover: { src: "/img/hero-avenue.jpg", alt: "Tree-lined road near the Gudimallam venture", width: 1600, height: 900 },
    storyBlocks: [
      {
        type: "text",
        title: "Where Your Future Finds Its Address",
        body: "A premium venture right behind Tirupati Airport, very close to the Gudimallam Parashurameshwara Swamy Temple, in a fast-developing residential zone. Plot sizes on request.",
      },
      { type: "stats", items: [["35", "plots"], ["20", "available"]] },
      {
        type: "list",
        title: "Merits",
        items: ["Behind Tirupati Airport", "Near Gudimallam Parashurameshwara Swamy Temple", "Airport Road access", "Fast-developing residential zone"],
      },
    ],
    amenities: [["Gudimallam Temple", 1], ["Tirupati Airport", 2], ["Renigunta Junction", 10], ["Tirupati City", 18]],
    connectivity: [
      { place: "Tirupati Airport", km: 2, bearing: 0 },
      { place: "Renigunta Railway Junction", km: 10, bearing: 250 },
      { place: "Tirupati City", km: 18, bearing: 230 },
    ],
    gallery: [{ type: "image", caption: "Main road at dusk", src: "/img/gallery-road-dusk.jpg" }],
    documents: ["Layout plan", "Brochure (PDF)"],
  },
];

/**
 * SAMPLE plot inventory: about 40 plots per project, made with a fixed seed so the
 * numbers match the design exactly and never change between builds.
 * Near Vemu College and Gudimallam have 35 plots with 20 available, as on the live site.
 * Later this comes from the "plots" table.
 */
function generateSamplePlots(): Plot[] {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)] as T;

  const facings: Facing[] = ["East", "West", "North", "South", "North-East", "North-West"];
  const sizes: [number, number][] = [[30, 40], [30, 50], [40, 60], [30, 45], [35, 50]];
  const rates: Record<string, number> = { p1: 1850, p2: 3200, p3: 1500, p4: 2200 };
  const fixedCounts: Record<string, number> = { p3: 35, p4: 35 };

  const shuffledMix = (n: number): PlotStatus[] => {
    const a: PlotStatus[] = [
      ...Array<PlotStatus>(20).fill("available"),
      ...Array<PlotStatus>(3).fill("hold"),
      ...Array<PlotStatus>(n - 23).fill("sold"),
    ];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j] as PlotStatus, a[i] as PlotStatus];
    }
    return a;
  };

  const out: Plot[] = [];
  for (const pid of ["p1", "p2", "p3", "p4"]) {
    const fixed = fixedCounts[pid];
    const total = fixed ?? 40;
    const preset = fixed ? shuffledMix(total) : null;
    for (let no = 1; no <= total; no++) {
      const r = rnd();
      const status: PlotStatus = preset
        ? (preset[no - 1] as PlotStatus)
        : r < 0.52 ? "available" : r < 0.62 ? "hold" : "sold";
      const [width, depth] = pick(sizes);
      const corner = rnd() < 0.15;
      const park = rnd() < 0.2;
      const ratePerSqft = (rates[pid] ?? 0) + (corner ? 150 : 0) + (park ? 100 : 0);
      out.push({
        projectId: pid,
        no,
        status,
        facing: pick(facings),
        width,
        depth,
        sqft: width * depth,
        roadWidth: rnd() < 0.3 ? 40 : 30,
        corner,
        park,
        ratePerSqft,
        price: ratePerSqft * width * depth,
      });
    }
  }
  return out;
}

export const plots: Plot[] = generateSamplePlots();
