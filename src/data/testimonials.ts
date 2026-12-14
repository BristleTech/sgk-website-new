import type { Testimonial } from "@/types/content";

// Quotes and names come from shrigurukeshavprojects.com (Dec 2026).
// SAMPLE to replace before launch: the YouTube links are placeholder IDs and the poster photos are stock images.
// Later this comes from the "testimonials" table (admin > Content > Happy Customers).
export const testimonials: Testimonial[] = [
  {
    name: "Krishna",
    place: "Homebuyer · JMC Srinivasa Gardens, Chittoor",
    text: "Purchasing a plot at JMC Srinivasa Gardens was a smooth experience. The legal documentation and customer support were exceptional.",
    videoUrl: "https://youtu.be/SGKsample01",
    poster: "/img/tm-1.jpg",
  },
  {
    name: "Rajesh",
    place: "Investor · Tirupati (near IIT)",
    text: "Invested in the Tirupati layout near IIT. A promising location with great appreciation potential.",
    videoUrl: "https://youtu.be/SGKsample02",
    poster: "/img/tm-2.jpg",
  },
  {
    name: "Kavitha",
    place: "Homebuyer · Chittoor",
    text: "Very impressed with the legal verification process. I felt completely secure before making my investment.",
    videoUrl: "https://youtu.be/SGKsample03",
    poster: "/img/tm-3.jpg",
  },
];
