import type { Facing, Plot, PlotStatus, Project } from "@/types/content";

// Projects, statuses, plot counts, text and photos are from the live site
// (shrigurukeshavprojects.com/projects, Dec 2026). Photos are copied into public/img/projects/<slug>/.
// lat/lng are approximate town-level positions. Approval numbers, prices and exact
// plot details are not published there: add them in Admin > Projects.
// Later this comes from the "projects" table (npm run db:seed copies it there).
export const projects: Project[] = [
  {
    id: "p1",
    slug: "pantrampalli",
    name: "Pantrampalli",
    status: "ongoing",
    location: "Pantrampalli",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.2,
    lng: 79.12,
    acres: 0,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 1,
    hue: 105,
    tagline:
      "Plotted layout in Pantrampalli, Chittoor, Andhra Pradesh. Plot sizes on request.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/pantrampalli/cover.jpg",
      alt: "Pantrampalli, Chittoor",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "About Pantrampalli",
        body: "Pantrampalli is a plotted layout in Pantrampalli, Chittoor, Andhra Pradesh (34 plots). Plot sizes and prices are shared on request: call or WhatsApp our team for the current availability.",
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/pantrampalli/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/pantrampalli/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/pantrampalli/gallery-02.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/pantrampalli/cover.jpg",
        url: "https://www.youtube.com/watch?v=qesh9UHKPC0",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p2",
    slug: "jmc-boulevard",
    name: "JMC Boulevard",
    status: "ongoing",
    location: "Lakshmi Nagar",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.217,
    lng: 79.1,
    acres: 0,
    approval: "Municipal",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 2,
    hue: 140,
    tagline:
      "Plotted layout in Lakshmi Nagar, Chittoor, Andhra Pradesh. Plot sizes on request.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/jmc-boulevard/cover.jpg",
      alt: "JMC Boulevard, Chittoor",
      width: 1150,
      height: 641,
    },
    storyBlocks: [
      {
        type: "text",
        title: "About JMC Boulevard",
        body: "JMC Boulevard is a plotted layout in Lakshmi Nagar, Chittoor, Andhra Pradesh (35 plots). Plot sizes and prices are shared on request: call or WhatsApp our team for the current availability.",
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/jmc-boulevard/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/jmc-boulevard/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/jmc-boulevard/gallery-02.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/jmc-boulevard/cover.jpg",
        url: "https://www.youtube.com/watch?v=VRZe4KtDHto",
      },
    ],
    documents: ["Municipal approval", "Brochure (PDF)"],
  },
  {
    id: "p3",
    slug: "om-shakti-nagar-layout",
    name: "Om Shakti Nagar Layout",
    status: "ongoing",
    location: "Om Shakti Nagar",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.21,
    lng: 79.09,
    acres: 0,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 3,
    hue: 90,
    tagline:
      "Plotted layout in Om Shakti Nagar, Chittoor, Andhra Pradesh. Plot sizes on request.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/om-shakti-nagar-layout/cover.jpg",
      alt: "Om Shakti Nagar Layout, Chittoor",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "About Om Shakti Nagar Layout",
        body: "Om Shakti Nagar Layout is a plotted layout in Om Shakti Nagar, Chittoor, Andhra Pradesh (90 plots). Plot sizes and prices are shared on request: call or WhatsApp our team for the current availability.",
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/om-shakti-nagar-layout/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/om-shakti-nagar-layout/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/om-shakti-nagar-layout/gallery-02.jpg",
      },
      {
        type: "image",
        caption: "Site photo 3",
        src: "/img/projects/om-shakti-nagar-layout/gallery-03.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/om-shakti-nagar-layout/cover.jpg",
        url: "https://www.youtube.com/watch?v=LFM39GVySG8",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p4",
    slug: "jmc-srinivasa-gardens",
    name: "JMC Srinivasa Gardens",
    status: "ongoing",
    location: "Near SITAMS, Murukambattu",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.235,
    lng: 79.115,
    acres: 0,
    approval: "RERA",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 4,
    hue: 120,
    tagline:
      "JMC Srinivasa Gardens is a RERA and Municipal Approved premium venture in Chittoor, strategically located near leading educational institutions. Just 500 metres from SITAMS Engineering College and 2.5 kilometres from Apollo University, the project offers thoughtfully developed plots with wide roads, greenery, essential infrastructure and security features.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/jmc-srinivasa-gardens/cover.jpg",
      alt: "JMC Srinivasa Gardens, Chittoor",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "A Well-Planned Community in a Promising Location",
        body: "JMC Srinivasa Gardens brings together a strategically located address and thoughtfully planned infrastructure for families and future homeowners in Chittoor. Located just 500 metres from SITAMS Engineering College and 2.5 kilometres from Apollo University, the venture offers convenient access to some of the area's prominent educational institutions. With wide 30 and 40 feet roads, greenery, underground drainage, 24×7 water supply, street lighting, a compound wall and CCTV security, the project is planned to provide a comfortable and secure environment.",
      },
      {
        type: "text",
        title: "Plot sizes",
        body: "Available plots range from 1,243 sq ft to 2,232 sq ft, most of them 1,320 sq ft.",
      },
      {
        type: "stats",
        items: [
          ["108", "total plots"],
          ["42", "available"],
        ],
      },
      {
        type: "list",
        title: "Key layout merits",
        items: [
          "500 Metres from SITAMS",
          "2.5 KM from Apollo University",
          "Wide 30 & 40 Feet Roads",
          "Designed for Community Living",
          "Security & Infrastructure",
        ],
      },
    ],
    amenities: [
      ["Green Park", 0],
      ["Children's Play Area", 0],
      ["30 & 40 Feet Roads", 0],
      ["Trees in Front of Every Plot", 0],
      ["Underground Drainage", 0],
      ["24×7 Water Supply", 0],
      ["Street Lights", 0],
      ["Compound Wall", 0],
      ["CCTV Security", 0],
      ["Ready for Construction", 0],
      ["SITAMS Engineering College", 0.5],
      ["Apollo University", 2.5],
    ],
    connectivity: [
      {
        place: "SITAMS Engineering College",
        km: 0.5,
        bearing: 40,
      },
      {
        place: "Apollo University",
        km: 2.5,
        bearing: 120,
      },
    ],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/jmc-srinivasa-gardens/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/jmc-srinivasa-gardens/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/jmc-srinivasa-gardens/gallery-02.jpg",
      },
      {
        type: "image",
        caption: "Site photo 3",
        src: "/img/projects/jmc-srinivasa-gardens/gallery-03.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/jmc-srinivasa-gardens/cover.jpg",
        url: "https://www.youtube.com/watch?v=nwq7PioN8vc",
      },
    ],
    documents: ["RERA approval", "Municipal approval", "Brochure (PDF)"],
  },
  {
    id: "p5",
    slug: "shri-guru-keshav-garden-city-timmiri",
    name: "Shri Guru Keshav Garden City (Timmiri)",
    status: "upcoming",
    location: "Timmiri, Arcot",
    city: "Arcot",
    district: "",
    state: "Tamil Nadu",
    pincode: "",
    lat: 12.77,
    lng: 79.27,
    acres: 25,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: true,
    sortOrder: 5,
    hue: 75,
    tagline:
      "Shri Gurukeshav Projects is transforming 25 acres at Timmiri into a landmark integrated township, designed around strategic connectivity, modern infrastructure and long-term growth. At the heart of this development will be Tower A, Tower B & Tower C — the Pride & Prime Project, envisioned as a signature development bringing together premium living, commercial opportunities and a new standard of township development.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/shri-guru-keshav-garden-city-timmiri/cover.jpg",
      alt: "Shri Guru Keshav Garden City (Timmiri), Arcot",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "A New Vision for Timmiri's Future",
        body: "Shri Guru Keshav Garden City (Timmiri) is a landmark 25-acre integrated township development envisioned to create lasting value for residents, businesses and investors. The development is being thoughtfully planned around strategic connectivity, modern infrastructure and long-term growth, creating a new destination within the Timmiri growth corridor. At the heart of this development will be Tower A, Tower B and Tower C — the Pride & Prime Project, envisioned as a signature development bringing together premium living, commercial opportunities and a new standard of township development. The vision is to establish Timmiri as a thriving growth corridor while creating lasting value for residents, businesses, investors and the surrounding region.",
      },
      {
        type: "stats",
        items: [
          ["25", "acres"],
          ["50", "total plots"],
          ["50", "available"],
        ],
      },
      {
        type: "list",
        title: "Key layout merits",
        items: [
          "25-Acre Township",
          "Tower A • B • C",
          "Pride & Prime Development",
          "Strategic Connectivity",
          "Modern Infrastructure",
          "Timmiri Growth Corridor",
        ],
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/shri-guru-keshav-garden-city-timmiri/cover.jpg",
        url: "https://www.youtube.com/watch?v=Zhc5PeOpiFE",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p6",
    slug: "chintamani-layout",
    name: "Chintamani Layout",
    status: "upcoming",
    location: "Near Hoskote Town, Bengaluru growth corridor",
    city: "Hoskote",
    district: "",
    state: "Karnataka",
    pincode: "",
    lat: 13.07,
    lng: 77.8,
    acres: 3,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 6,
    hue: 150,
    tagline:
      "Chintamani Layout is an exclusive 3-acre premium land development strategically located in Bengaluru’s rapidly emerging growth corridor. With connectivity to Hoskote Town, Bengaluru–Chennai National Highway, Whitefield IT Hub, Kempegowda International Airport and the industrial and logistics corridor, the development is positioned for future growth.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/chintamani-layout/cover.jpg",
      alt: "Chintamani Layout, Hoskote",
      width: 1600,
      height: 891,
    },
    storyBlocks: [
      {
        type: "text",
        title: "Where Premium Living Meets Future Growth",
        body: "Chintamani Layout presents an exclusive 3-acre premium land development positioned in Bengaluru’s rapidly emerging growth corridor. Located just minutes from Hoskote Town and the Bengaluru–Chennai National Highway, the project offers connectivity towards major destinations including Whitefield IT Hub, Kempegowda International Airport and the industrial and logistics corridor. With educational institutions, multi-speciality hospitals, shopping centres and everyday conveniences within easy reach, the location is positioned for families, investors and future homeowners. Surrounded by wide roads and a peaceful environment, Chintamani Layout brings together premium living and exceptional investment potential in a rapidly developing region.",
      },
      {
        type: "stats",
        items: [["3", "acres"]],
      },
      {
        type: "list",
        title: "Key layout merits",
        items: [
          "3-Acre Premium Development",
          "Near Hoskote Town",
          "Bengaluru–Chennai Highway",
          "Whitefield IT Hub",
          "Airport Connectivity",
          "Industrial & Logistics Corridor",
          "Wide Roads",
          "Future Growth Potential",
        ],
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/chintamani-layout/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/chintamani-layout/gallery-01.jpg",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p7",
    slug: "near-vemu-college",
    name: "Near Vemu College",
    status: "upcoming",
    location: "Near Vemu College, Bengaluru–Tirupati highway",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.37,
    lng: 79.31,
    acres: 1.5,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 7,
    hue: 100,
    tagline:
      "A premium 1.5-acre layout facing the Bengaluru–Tirupati 6-lane National Highway, situated in a rapidly developing region surrounded by natural beauty. The project is designed with spacious roads, a peaceful environment and future value in mind, making it suitable for both residential living and investment.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/near-vemu-college/cover.jpg",
      alt: "Near Vemu College, Chittoor",
      width: 1600,
      height: 1067,
    },
    storyBlocks: [
      {
        type: "text",
        title: "A Premium Address for Your Future",
        body: "Located in a rapidly developing region, Near Vemu College is a premium 1.5-acre layout positioned facing the Bengaluru–Tirupati 6-lane National Highway. Surrounded by natural beauty and designed with a peaceful environment in mind, the development offers spacious roads and plots planned with future value as a key consideration. With connectivity to major locations including Tirupati, Chandragiri, Pakala and Chittoor, the project offers accessibility for both residential and investment purposes. Educational institutions, hospitals and everyday essential services are also within reach, making this development a practical choice for building a future home or making a smart investment.",
      },
      {
        type: "stats",
        items: [
          ["1.5", "acres"],
          ["35", "total plots"],
          ["20", "available"],
        ],
      },
      {
        type: "list",
        title: "Key layout merits",
        items: [
          "1.5-Acre Premium Layout",
          "Bengaluru–Tirupati 6-Lane Highway",
          "Rapidly Developing Region",
          "Spacious Roads",
          "Excellent Connectivity",
          "Living & Investment",
        ],
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/near-vemu-college/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/near-vemu-college/gallery-01.jpg",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p8",
    slug: "gudimallam-airport-venture",
    name: "Gudimallam Airport Venture",
    status: "upcoming",
    location: "Behind Tirupati Airport, near Gudimallam Temple",
    city: "Tirupati",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.63,
    lng: 79.55,
    acres: 0,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 8,
    hue: 130,
    tagline:
      "A premium venture strategically located behind Tirupati Airport, very close to the world-famous Gudimallam Parashurameshwara Swamy Temple. With excellent airport road connectivity, easy access to Tirupati City, proximity to Renigunta Railway Junction, and a rapidly developing residential environment, the location offers strong potential for future growth and investment.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/gudimallam-airport-venture/cover.jpg",
      alt: "Gudimallam Airport Venture, Tirupati",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "A Prime Location for Your Future",
        body: "An address steeped in history and surrounded by development, this premium venture offers a rare investment opportunity behind Tirupati Airport. Located very close to the world-famous Gudimallam Parashurameshwara Swamy Temple, the venture is positioned in a rapidly developing area with excellent connectivity and peaceful surroundings. The location provides convenient access to Tirupati City, Renigunta Railway Junction, and the airport through well-connected road networks. With residential development expanding around the area, the venture combines spiritual surroundings, connectivity, peaceful living, and long-term investment potential.",
      },
      {
        type: "stats",
        items: [
          ["35", "total plots"],
          ["20", "available"],
        ],
      },
      {
        type: "list",
        title: "Key layout merits",
        items: [
          "Near Gudimallam Temple",
          "Tirupati Airport Backside",
          "Excellent Airport Connectivity",
          "Easy Access to Tirupati City",
          "Near Renigunta Railway Junction",
          "Fast-Developing Residential Zone",
        ],
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/gudimallam-airport-venture/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/gudimallam-airport-venture/gallery-01.jpg",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p9",
    slug: "doddaballapur",
    name: "Doddaballapur",
    status: "upcoming",
    location: "Doddaballapur Road, North Bengaluru",
    city: "Doddaballapur",
    district: "",
    state: "Karnataka",
    pincode: "",
    lat: 13.29,
    lng: 77.54,
    acres: 8,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 9,
    hue: 85,
    tagline:
      "Introducing an exclusive 8-acre premium land development in North Bengaluru's fastest-growing investment corridor. Strategically positioned with connectivity to Doddaballapur Road, Kempegowda International Airport, Yelahanka, Devanahalli, and the KIADB Aerospace & IT Hub.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/doddaballapur/cover.jpg",
      alt: "Doddaballapur, Doddaballapur",
      width: 1600,
      height: 640,
    },
    storyBlocks: [
      {
        type: "text",
        title: "A Premium Address in North Bengaluru's Growth Corridor",
        body: "Every iconic destination begins with a vision. Every successful investment begins with the right location. This exclusive 8-acre premium land development is thoughtfully positioned in North Bengaluru's fastest-growing investment corridor, offering strategic connectivity and strong long-term potential. With access to Doddaballapur Road and proximity to Kempegowda International Airport, Yelahanka, Devanahalli, and the KIADB Aerospace & IT Hub, the development is surrounded by emerging infrastructure, business opportunities, and modern conveniences. As Bengaluru continues to expand towards the north, infrastructure such as the Satellite Town Ring Road and major regional developments are transforming the area into a preferred destination for investors, homeowners, and global businesses.",
      },
      {
        type: "stats",
        items: [
          ["8", "acres"],
          ["30", "total plots"],
          ["20", "available"],
        ],
      },
      {
        type: "list",
        title: "Key layout merits",
        items: [
          "8-Acre Premium Development",
          "Doddaballapur Road Connectivity",
          "Near Kempegowda International Airport",
          "Connected to North Bengaluru Growth Hubs",
          "STRR & Infrastructure Growth",
          "Premium Layout for Long-Term Potential",
        ],
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/doddaballapur/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/doddaballapur/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/doddaballapur/gallery-02.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/doddaballapur/cover.jpg",
        url: "https://www.youtube.com/watch?v=Q-zqaDgLIYM",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p10",
    slug: "katamanelluru-gate",
    name: "Katamanelluru Gate",
    status: "upcoming",
    location: "Katamanelluru Gate, Virgo Nagar Post",
    city: "Bengaluru",
    district: "",
    state: "Karnataka",
    pincode: "560049",
    lat: 13.03,
    lng: 77.7,
    acres: 2,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 10,
    hue: 115,
    tagline:
      "Katamanelluru Gate is an exclusive 2-acre premium commercial land parcel in North Bengaluru's rapidly growing business corridor. Strategically positioned beside VIBGYOR High School, with main-road access and connectivity to NH-44, Kempegowda International Airport, KIADB Aerospace Park and the expanding Bagalur Industrial Zone.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/katamanelluru-gate/cover.jpg",
      alt: "Katamanelluru Gate, Bengaluru",
      width: 1600,
      height: 1067,
    },
    storyBlocks: [
      {
        type: "text",
        title: "A Strategic Address for Future Business",
        body: "Katamanelluru Gate presents an exclusive 2-acre commercial land opportunity in North Bengaluru's rapidly growing business corridor. Positioned beside VIBGYOR High School, the property benefits from prominent main-road access and connectivity to NH-44, Kempegowda International Airport, KIADB Aerospace Park and the Bagalur Industrial Zone. Surrounded by aerospace developments, global industries, logistics parks and expanding infrastructure, the location is positioned for businesses seeking visibility, connectivity and long-term growth.",
      },
      {
        type: "stats",
        items: [
          ["2", "acres"],
          ["35", "total plots"],
          ["20", "available"],
        ],
      },
      {
        type: "list",
        title: "Key layout merits",
        items: [
          "2-Acre Premium Commercial Land",
          "Beside VIBGYOR High School",
          "Connected to NH-44",
          "Near KIADB Aerospace Park",
          "Near Kempegowda International Airport",
          "Future-Ready Commercial Address",
        ],
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/katamanelluru-gate/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/katamanelluru-gate/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/katamanelluru-gate/gallery-02.jpg",
      },
      {
        type: "image",
        caption: "Site photo 3",
        src: "/img/projects/katamanelluru-gate/gallery-03.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/katamanelluru-gate/cover.jpg",
        url: "https://www.youtube.com/watch?v=XkT0WtDNPSk",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p11",
    slug: "ushanagar-colony",
    name: "Ushanagar Colony",
    status: "completed",
    location: "Ushanagar Colony",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.22,
    lng: 79.1,
    acres: 0,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 11,
    hue: 95,
    tagline:
      "Plotted layout in Ushanagar Colony, Chittoor, Andhra Pradesh. Plot sizes on request.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/ushanagar-colony/cover.jpg",
      alt: "Ushanagar Colony, Chittoor",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "About Ushanagar Colony",
        body: "Ushanagar Colony is a plotted layout in Ushanagar Colony, Chittoor, Andhra Pradesh (15 plots). Plot sizes and prices are shared on request: call or WhatsApp our team for the current availability.",
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/ushanagar-colony/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/ushanagar-colony/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/ushanagar-colony/gallery-02.jpg",
      },
      {
        type: "image",
        caption: "Site photo 3",
        src: "/img/projects/ushanagar-colony/gallery-03.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/ushanagar-colony/cover.jpg",
        url: "https://www.youtube.com/watch?v=hhE3qvHOOP4",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p12",
    slug: "iruvaram",
    name: "Iruvaram",
    status: "completed",
    location: "Iruvaram, Bengaluru road",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.2,
    lng: 79.07,
    acres: 0,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 12,
    hue: 125,
    tagline:
      "Plotted layout in Iruvaram, Bengaluru road, Chittoor, Andhra Pradesh. Plot sizes on request.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/iruvaram/cover.jpg",
      alt: "Iruvaram, Chittoor",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "About Iruvaram",
        body: "Iruvaram is a plotted layout in Iruvaram, Bengaluru road, Chittoor, Andhra Pradesh (20 plots). Plot sizes and prices are shared on request: call or WhatsApp our team for the current availability.",
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/iruvaram/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/iruvaram/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/iruvaram/gallery-02.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/iruvaram/cover.jpg",
        url: "https://www.youtube.com/watch?v=DwBQZm0LcDw",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p13",
    slug: "js-gardens",
    name: "JS Gardens",
    status: "completed",
    location: "Chittoor",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.22,
    lng: 79.11,
    acres: 0,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 13,
    hue: 110,
    tagline:
      "Plotted layout in Chittoor, Andhra Pradesh. Plot sizes on request.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/js-gardens/cover.jpg",
      alt: "JS Gardens, Chittoor",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "About JS Gardens",
        body: "JS Gardens is a plotted layout in Chittoor, Andhra Pradesh (50 plots). Plot sizes and prices are shared on request: call or WhatsApp our team for the current availability.",
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/js-gardens/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/js-gardens/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/js-gardens/gallery-02.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/js-gardens/cover.jpg",
        url: "https://www.youtube.com/watch?v=Ey6y997O39s",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p14",
    slug: "reddy-gunta",
    name: "Reddygunta",
    status: "completed",
    location: "Reddygunta",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.23,
    lng: 79.08,
    acres: 2,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 14,
    hue: 135,
    tagline:
      "Plotted layout in Reddygunta, Chittoor, Andhra Pradesh. Plot sizes on request.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/reddy-gunta/cover.jpg",
      alt: "Reddygunta, Chittoor",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "About Reddygunta",
        body: "Reddygunta is a plotted layout in Reddygunta, Chittoor, Andhra Pradesh (2 acres, 36 plots). Plot sizes and prices are shared on request: call or WhatsApp our team for the current availability.",
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/reddy-gunta/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/reddy-gunta/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/reddy-gunta/gallery-02.jpg",
      },
      {
        type: "image",
        caption: "Site photo 3",
        src: "/img/projects/reddy-gunta/gallery-03.jpg",
      },
      {
        type: "youtube",
        caption: "Site video",
        src: "/img/projects/reddy-gunta/cover.jpg",
        url: "https://www.youtube.com/watch?v=QyY_hGYYraQ",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
  {
    id: "p15",
    slug: "karanambattu",
    name: "Karanambattu",
    status: "completed",
    location: "Karanambattu",
    city: "Chittoor",
    district: "",
    state: "Andhra Pradesh",
    pincode: "",
    lat: 13.19,
    lng: 79.13,
    acres: 8,
    approval: "",
    approvalNo: "",
    rera: "",
    launch: "",
    possession: "",
    isFeatured: false,
    sortOrder: 15,
    hue: 80,
    tagline:
      "Plotted layout in Karanambattu, Chittoor, Andhra Pradesh. Plot sizes on request.",
    seo: {
      title: "",
      description: "",
    },
    cover: {
      src: "/img/projects/karanambattu/cover.jpg",
      alt: "Karanambattu, Chittoor",
      width: 1600,
      height: 900,
    },
    storyBlocks: [
      {
        type: "text",
        title: "About Karanambattu",
        body: "Karanambattu is a plotted layout in Karanambattu, Chittoor, Andhra Pradesh (8 acres, 50 plots). Plot sizes and prices are shared on request: call or WhatsApp our team for the current availability.",
      },
    ],
    amenities: [],
    connectivity: [],
    gallery: [
      {
        type: "image",
        caption: "Layout plan",
        src: "/img/projects/karanambattu/about.jpg",
      },
      {
        type: "image",
        caption: "Site photo 1",
        src: "/img/projects/karanambattu/gallery-01.jpg",
      },
      {
        type: "image",
        caption: "Site photo 2",
        src: "/img/projects/karanambattu/gallery-02.jpg",
      },
      {
        type: "image",
        caption: "Site photo 3",
        src: "/img/projects/karanambattu/gallery-03.jpg",
      },
    ],
    documents: ["Brochure (PDF)"],
  },
];

/* ---------- Plots ----------
   The live site gives only total and available counts per project, so the plots
   below are PLACEHOLDERS that match those counts: sizes, facing and road width are
   samples, and rates are 0 (shown as "price on request"). Enter the real plots in
   Admin > Projects > Plots. */
const plotCounts: Record<string, { total: number; available: number }> = {
  p1: {
    total: 34,
    available: 4,
  },
  p2: {
    total: 35,
    available: 8,
  },
  p3: {
    total: 90,
    available: 17,
  },
  p4: {
    total: 108,
    available: 42,
  },
  p5: {
    total: 50,
    available: 50,
  },
  p6: {
    total: 0,
    available: 0,
  },
  p7: {
    total: 35,
    available: 20,
  },
  p8: {
    total: 35,
    available: 20,
  },
  p9: {
    total: 30,
    available: 20,
  },
  p10: {
    total: 35,
    available: 20,
  },
  p11: {
    total: 15,
    available: 10,
  },
  p12: {
    total: 20,
    available: 10,
  },
  p13: {
    total: 50,
    available: 5,
  },
  p14: {
    total: 36,
    available: 3,
  },
  p15: {
    total: 50,
    available: 20,
  },
};

function generatePlaceholderPlots(): Plot[] {
  // Small seeded random generator, so the placeholders are the same on every build.
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)] as T;
  const facings: Facing[] = [
    "East",
    "West",
    "North",
    "South",
    "North-East",
    "North-West",
  ];
  const sizes: [number, number][] = [
    [30, 40],
    [30, 50],
    [40, 60],
    [30, 45],
    [35, 50],
  ];

  const out: Plot[] = [];
  for (const [projectId, { total, available }] of Object.entries(plotCounts)) {
    // Spread the available plots through the layout; the rest are sold.
    const statuses: PlotStatus[] = [
      ...Array<PlotStatus>(available).fill("available"),
      ...Array<PlotStatus>(total - available).fill("sold"),
    ];
    for (let i = statuses.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [statuses[i], statuses[j]] = [
        statuses[j] as PlotStatus,
        statuses[i] as PlotStatus,
      ];
    }
    for (let no = 1; no <= total; no++) {
      const [width, depth] = pick(sizes);
      out.push({
        projectId,
        no,
        status: statuses[no - 1] as PlotStatus,
        facing: pick(facings),
        width,
        depth,
        sqft: width * depth,
        roadWidth: rnd() < 0.3 ? 40 : 30,
        corner: rnd() < 0.15,
        park: rnd() < 0.2,
        ratePerSqft: 0,
        price: 0,
      });
    }
  }
  return out;
}

export const plots: Plot[] = generatePlaceholderPlots();
