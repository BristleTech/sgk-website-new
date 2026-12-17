/** Reads the CRM and Enquiries filters from the page address (?q=&stage=&source=&mine=1). */
import type { LeadFilter } from "./data";

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 80) : "");

export const readLeadFilter = (sp: Params): LeadFilter => ({
  q: one(sp.q),
  stage: one(sp.stage),
  source: one(sp.source),
  mine: sp.mine === "1",
});
