import type { Landmark } from "@/types/content";

// Nearby places shown on each project's layout explorer (keyed by project id).
// Empty for now: the earlier sample places were not real for these projects.
// Add real places per project in Admin > Projects > 3D view (saved to the "landmarks" column).
export const landmarks: Record<string, Landmark[]> = {};
