// IATA Dangerous Goods Regulations, 68th edition, in force 1 January 2027:
// power banks over 100 Wh are forbidden for passengers and crew (2.3.1.4, Table 2.3.C).
export const OVER_100_BAN_FROM = "2027-01-01";
const HOUR = 3600000;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Flight day as YYYY-MM-DD. With no date, a bad date or a past date, use today in the time zone that is furthest ahead. */
export function flightDay(value: unknown, now: Date = new Date()): string {
  const text = String(value ?? "");
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(text) ? Date.parse(`${text}T00:00:00Z`) : NaN;
  if (Number.isFinite(ms) && isoDay(ms) === text && text >= isoDay(now.getTime() - 12 * HOUR)) return text;
  return isoDay(now.getTime() + 14 * HOUR);
}
export const over100Banned = (day: string) => day >= OVER_100_BAN_FROM;
/** Call this while rendering, never at module level: Cloudflare Workers report 1970 there. */
export const banActiveToday = (now: Date = new Date()) => over100Banned(flightDay("", now));
