import registry from "@/data/registry.json";
import i18n from "@/data/i18n.json";
import { airlineCheck, type AirlineCheck } from "@/lib/evidence";

export type Source = { name: string; url: string; date: string | null; type: string; independentlyReviewed?: string; reviewMethod?: string };
export type Model = { id: string; brand: string; model: string; name: string; aliases?: string[]; issue: string; scope: string; date: string; description: string; wh?: number | null; nominalWh?: number; sources?: string[]; serialPrefixes?: string[]; serialLength?: number; start?: string; end?: string };
// nominalWh: printed capacity times 3.7 V, shown on the homepage gauge only. wh is a rating the maker publishes.
export type Airline = { id: string; name: string; short: string; iata: string; limit: number | null; maxWh: number | null; maxExclusive: boolean; large: string; use: string; recharge: string; coverage: string; source: string; note: string; homeNote?: string; bannedModels?: string[]; banRecalled?: boolean;
  /** Source of the recall ban when it is not the page with the limits. */
  recallSource?: string;
  /** Two passages of the airline that do not agree. */
  conflict?: { text: string; places: { label: string; url: string }[] };
  /** Worked out from the evidence records, never typed into the registry. */
  check: AirlineCheck };
export type Update = { date: string; title: string; description: string; source: string; model?: string };

const raw = registry as unknown as {
  edition: string; coverageNote: string; sources: Record<string, Source>; models: Model[]; airlines: Airline[]; updates: Update[];
  provenance: { snapshotAsOf: string; lastManualReview: string; limitations: string[]; authorityOrder: string[] };
};
export const REG = { ...raw, airlines: raw.airlines.map((a): Airline => ({ ...a, check: airlineCheck(a) })) };
const EN = (i18n as unknown as { en: Record<string, string> }).en;
export const t = (k: string, fallback = "") => EN[k] ?? fallback;
export const reasonText = (code: string) => t(`reason_${code}`, code);
export const levelLabel = { danger: "Restriction found", caution: "Needs verification", info: "No restriction identified in checked rules" } as const;
export const scopeLabel = (s: string) => ({ all: "All units", "serial-check": "Serial check", "serial-prefix": "Serial prefix", "batch-check": "Batch check", "batch-date": "Manufacture date", "no-date-code": "Condition-based", "seller-us": "US seller", route: "Route ban" } as Record<string, string>)[s] ?? s;
export const yesNo = (v: string) => ({ no: "Not allowed", yes: "Allowed", limited: "Limited", approval: "With approval", ask: "Ask the airline", unknown: "Unverified", unconfirmed: "Unconfirmed", restricted: "Restricted" } as Record<string, string>)[v] ?? v;
export const hasDocumentedOnboardUse = (airline: Pick<Airline, "use">) => ["yes", "restricted", "limited"].includes(airline.use);
