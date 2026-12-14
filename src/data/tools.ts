/**
 * SAMPLE CALCULATOR DATA: stamp duty and other charges per state, loan
 * defaults, area land rates, and site-visit times.
 * Copied from the design. Every figure is a sample to verify before launch
 * (see docs/VERIFY-BEFORE-LAUNCH.md). Later these come from the
 * calc_settings, area_rates and visit_slots tables.
 */
import type { AreaRate, AreaRateSources, CalcSettings, VisitSlots } from "@/types/content";

export const calcSettings: CalcSettings = {
  states: {
    Karnataka: { stampDutyPct: 5.6, registrationPct: 1, developmentPerSqft: 150, legalFee: 15000, gstPctOnDevelopment: 18 },
    "Andhra Pradesh": { stampDutyPct: 5, registrationPct: 1, developmentPerSqft: 120, legalFee: 12000, gstPctOnDevelopment: 18 },
    "Tamil Nadu": { stampDutyPct: 7, registrationPct: 2, developmentPerSqft: 120, legalFee: 12000, gstPctOnDevelopment: 18 },
  },
  premiums: { cornerPct: 5, parkPct: 3, eastPct: 2 },
  loan: { ratePct: 8.75, years: 15, downAmount: 200000, downOptions: [100000, 200000, 300000, 500000, 1000000] },
  source: "Indicative rates from SGK partner banks",
  updated: "2026-11-01",
};

export const areaRates: AreaRate[] = [
  { pincode: "562114", area: "Hoskote", district: "Bengaluru Rural", state: "Karnataka", lat: 13.07, lng: 77.8, guidance: 2400, marketLow: 3000, marketHigh: 3900, trend: [[2024, 2700], [2025, 3100], [2026, 3450]] },
  { pincode: "563130", area: "Malur", district: "Kolar", state: "Karnataka", lat: 13.0, lng: 77.94, guidance: 1600, marketLow: 2100, marketHigh: 2800, trend: [[2024, 1900], [2025, 2200], [2026, 2450]] },
  { pincode: "560066", area: "Whitefield", district: "Bengaluru Urban", state: "Karnataka", lat: 12.97, lng: 77.75, guidance: 6500, marketLow: 8500, marketHigh: 12000, trend: [[2024, 8800], [2025, 9800], [2026, 10300]] },
  { pincode: "560036", area: "KR Puram", district: "Bengaluru Urban", state: "Karnataka", lat: 13.01, lng: 77.7, guidance: 5200, marketLow: 6500, marketHigh: 9000, trend: [[2024, 6900], [2025, 7400], [2026, 7800]] },
  { pincode: "562110", area: "Devanahalli", district: "Bengaluru Rural", state: "Karnataka", lat: 13.25, lng: 77.71, guidance: 3200, marketLow: 4200, marketHigh: 6000, trend: [[2024, 4300], [2025, 4800], [2026, 5100]] },
  { pincode: "517001", area: "Chittoor", district: "Chittoor", state: "Andhra Pradesh", lat: 13.21, lng: 79.1, guidance: 1100, marketLow: 1500, marketHigh: 2200, trend: [[2024, 1500], [2025, 1700], [2026, 1850]] },
];

export const areaRateSources: AreaRateSources = {
  guidance: { source: "State registration department", updated: "2026-10-01" },
  market: { source: "SGK sales desk survey", updated: "2026-11-10" },
  trend: { source: "SGK sales desk survey", updated: "2026-11-10" },
};

export const visitSlots: VisitSlots = {
  capacity: 2,
  byWeekday: {
    0: ["9:30", "10:30", "12:00", "15:00"],
    1: ["10:30", "15:00"],
    2: ["10:30", "15:00"],
    3: ["10:30", "15:00"],
    4: ["10:30", "15:00"],
    5: ["10:30", "15:00"],
    6: ["9:30", "10:30", "12:00", "15:00"],
  },
  blackout: ["2026-11-26", "2026-12-25", "2027-01-01"],
};
