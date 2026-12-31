import audit from "@/data/evidence-audit.json";
import type { Airline } from "@/lib/registry";

export type EvidenceRecord = {
  id: string;
  checkedAt: string;
  status: "reviewed" | "needs-review" | "unavailable";
  httpStatus: number | null;
  excerpt?: string;
  applicability?: string;
  effectiveFrom?: string;
  /** Why the last pass kept the older date. */
  notReadAgain?: "refuses-automatic-reading";
  note: string;
};

export const evidenceAudit = audit as { checkedAt: string; records: EvidenceRecord[] };
/** Day of the newest check of any record. */
export const lastCheck = evidenceAudit.records.reduce((day, r) => (r.checkedAt > day ? r.checkedAt : day), "");
export const evidenceFor = (id: string) => evidenceAudit.records.find((record) => record.id === id);
export const evidenceLabel = (id: string) => {
  const record = evidenceFor(id);
  return record?.status === "reviewed" ? "Passage reviewed" : record?.status === "unavailable" ? "Retrieval unavailable · verify directly" : "Applicability review pending";
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m! - 1]} ${y}`;
};

export type AirlineCheck = {
  /** checked: we read the limits on the airline's own page. recall-only: we read its recall notice, which has no limits. */
  state: "checked" | "recall-only" | "not-checked";
  /** Day of the last real check or, when nothing could be read, of the last try. */
  on: string;
  label: string;
};
/** What a visitor may rely on for one airline. A number in our record is not enough: the passage must have been read. */
export function airlineCheck(airline: Pick<Airline, "source" | "limit" | "maxWh">): AirlineCheck {
  const record = evidenceFor(airline.source);
  if (!record) throw new Error(`no evidence record for the source "${airline.source}"`);
  const day = longDate(record.checkedAt);
  if (record.status === "reviewed" && airline.limit != null && airline.maxWh != null) return { state: "checked", on: record.checkedAt, label: `Checked ${day}` };
  if (record.status === "reviewed") return { state: "recall-only", on: record.checkedAt, label: `Limits not checked. Recall notice read ${day}` };
  return { state: "not-checked", on: record.checkedAt, label: `Limits not checked. Last try ${day}` };
}
