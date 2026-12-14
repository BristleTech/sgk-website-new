/** The customer dashboard's tabs, from the design (ACC_TABS). "" is the Overview. */
export const ACCOUNT_TABS = [
  ["", "Overview"],
  ["shortlist", "Shortlist"],
  ["compare", "Compare"],
  ["visits", "Site visits"],
  ["bookings", "Bookings"],
  ["documents", "Documents"],
  ["profile", "Profile"],
] as const;

export type AccountTab = (typeof ACCOUNT_TABS)[number][0];

export const readTab = (raw: unknown): AccountTab =>
  ACCOUNT_TABS.some(([k]) => k === raw) ? (raw as AccountTab) : "";
