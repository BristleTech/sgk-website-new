import type { Landmark } from "@/types/content";

// Nearby places shown on each project's layout explorer (keyed by project id).
// SAMPLE distances and drive times: verify before launch.
// Later this comes from the "landmarks" table.
export const landmarks: Record<string, Landmark[]> = {
  p1: [
    { name: "Engineering College", icon: "🎓", km: 6.2, min: 13, x: 11, y: 41 },
    { name: "School", icon: "🏫", km: 2.1, min: 5, x: 29, y: 43.5 },
    { name: "Petrol Bunk", icon: "⛽", km: 1.3, min: 3, x: 46, y: 43 },
    { name: "Bakery", icon: "🥐", km: 1.3, min: 3, x: 56, y: 43.5 },
    { name: "Hill Temple", icon: "🛕", km: 5.6, min: 14, x: 74, y: 33 },
    { name: "Park View", icon: "🌳", type: "amenity", anchor: "park", note: "Inside the layout" },
  ],
  p2: [
    { name: "Hoskote Town", icon: "🏙️", km: 4, min: 9, x: 14, y: 41 },
    { name: "Bengaluru–Chennai NH", icon: "🛣️", km: 1, min: 3, x: 32, y: 43 },
    { name: "Whitefield IT hub", icon: "🏢", km: 20, min: 35, x: 48, y: 43.5 },
    { name: "Logistics corridor", icon: "🏭", km: 6, min: 12, x: 60, y: 43 },
    { name: "Kempegowda Airport", icon: "✈️", km: 38, min: 50, x: 74, y: 33 },
    { name: "Park View", icon: "🌳", type: "amenity", anchor: "park", note: "Inside the layout" },
  ],
  p3: [
    { name: "Vemu College", icon: "🎓", km: 0.5, min: 2, x: 18, y: 42 },
    { name: "6-lane NH", icon: "🛣️", km: 0.1, min: 1, x: 40, y: 43.5 },
    { name: "Pakala", icon: "🏙️", km: 12, min: 18, x: 58, y: 42.5 },
    { name: "Tirupati", icon: "🛕", km: 30, min: 40, x: 74, y: 33 },
  ],
  p4: [
    { name: "Tirupati Airport", icon: "✈️", km: 2, min: 5, x: 18, y: 42 },
    { name: "Gudimallam Temple", icon: "🛕", km: 1, min: 3, x: 40, y: 43.5 },
    { name: "Renigunta Junction", icon: "🚆", km: 10, min: 18, x: 58, y: 42.5 },
    { name: "Tirupati City", icon: "🏙️", km: 18, min: 30, x: 74, y: 33 },
  ],
};
