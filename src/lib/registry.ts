import registry from "@/data/registry.json";
import i18n from "@/data/i18n.json";
import { airlineCheck, type AirlineCheck } from "@/lib/evidence";

export type Source = { name: string; url: string; date: string | null; type: string; independentlyReviewed?: string; reviewMethod?: string };
export type Model = { id: string; brand: string; model: string; name: string; aliases?: string[]; issue: string; scope: string; date: string; description: string; wh?: number | null; nominalWh?: number; sources?: string[]; serialPrefixes?: string[]; serialLength?: number; start?: string; end?: string;
  /** What the notice says about the mark on an affected unit, in words. */
  unitRule?: string;
  /** The same rule for the checker: a pattern for the serial number or date code in capitals, without spaces and signs. */
  serialPattern?: string;
  /** Serial numbers the notice names one by one. */
  serialList?: string[];
  /** The maker's or seller's own recall page. */
  actionUrl?: string };
// nominalWh: printed capacity times 3.7 V, shown on the homepage gauge only. wh is a rating the maker publishes.
export type Airline = { id: string; name: string; short: string; iata: string; limit: number | null; maxWh: number | null; maxExclusive: boolean; large: string; use: string; recharge: string; coverage: string; source: string; note: string; homeNote?: string; bannedModels?: string[]; banRecalled?: boolean;
  /** Source of the recall ban when it is not the page with the limits. */
  recallSource?: string;
  /** "iata": the airline's page gives no watt-hour limit, so maxWh is the IATA limit. */
  whBasis?: "iata";
  /** Every flight of this airline starts, ends or stays in India. */
  indiaCarrier?: boolean;
  /** Worked out from the evidence records, never typed into the registry. */
  check: AirlineCheck };
/** airline: id of the airline the homepage loads into the checker when the notice names no model. */
export type Update = { date: string; title: string; description: string; source: string; model?: string | null; airline?: string | null; kind: "recall" | "carrier" | "airport"; tag: string };

const raw = registry as unknown as {
  edition: string; coverageNote: string; sources: Record<string, Source>; models: Model[]; airlines: Airline[]; updates: Update[];
  provenance: { snapshotAsOf: string; lastManualReview: string; limitations: string[]; authorityOrder: string[] };
};
export const REG = { ...raw, airlines: raw.airlines.map((a): Airline => ({ ...a, check: airlineCheck(a) })) };
const EN = (i18n as unknown as { en: Record<string, string> }).en;
export const t = (k: string, fallback = "") => EN[k] ?? fallback;
export const reasonText = (code: string) => t(`reason_${code}`, code);
export const levelLabel = { danger: "Restriction found", caution: "Needs verification", info: "No restriction identified in checked rules" } as const;
export const scopeLabel = (s: string) => ({ all: "All units", "serial-check": "Serial check", "serial-prefix": "Serial prefix", "batch-check": "Batch check", "serial-pattern": "Serial or date code", "unit-mark": "Mark on the unit", "manufacture-range": "Manufacture date", "no-date-code": "Condition-based", "seller-us-amazon": "Sold on Amazon.com", "route-india": "India flights" } as Record<string, string>)[s] ?? s;
export const yesNo = (v: string) => ({ no: "Not allowed", yes: "Allowed", limited: "Limited", approval: "With approval", ask: "Ask the airline", unknown: "Unverified", unconfirmed: "Unconfirmed", restricted: "Restricted" } as Record<string, string>)[v] ?? v;
export const hasDocumentedOnboardUse = (airline: Pick<Airline, "use">) => ["yes", "restricted", "limited"].includes(airline.use);
