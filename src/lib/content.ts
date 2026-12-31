import { REG, scopeLabel, yesNo, type Airline, type Model } from "@/lib/registry";
import { longDate } from "@/lib/evidence";
import type { QA } from "@/components/Faq";

/** Long-form page copy derived only from registry fields — no invented facts. */

export const NOMINAL_V = 3.7;
export const CAPACITIES = [5000, 10000, 20000, 26800, 30000, 40000];
export const mahToWh = (mah: number) => Math.round((mah * NOMINAL_V) / 100) / 10;

const banks = (n: number) => (n === 1 ? "one power bank" : `${n} power banks`);
const recorded = (a: Airline) => a.maxWh != null && a.limit != null;
/** Only limits that were read on the airline's own page count as verified, see src/lib/evidence.ts. */
export const verified = (a: Airline) => recorded(a) && a.check.state === "checked";

/** From 1 January 2027 the IATA rules forbid more than 100 Wh, whatever an older airline page says. */
export const effectiveMaxWh = (a: Airline) => (a.maxWh != null ? Math.min(a.maxWh, 100) : a.maxWh);
export const largeLabel = (a: Airline) => (a.large === "no" ? yesNo("no") : "Above IATA limit");
const each = (a: Airline) => `${a.maxExclusive ? "under" : "up to"} ${effectiveMaxWh(a)} Wh`;

export function whVerdict(a: Airline, wh: number): "Allowed" | "Above IATA limit" | "Not allowed" | "Check airline" {
  if (wh > 100 && (a.large !== "no" || !verified(a))) return "Above IATA limit";
  if (!verified(a)) return "Check airline";
  const max = a.maxWh as number;
  return wh <= 100 && (a.maxExclusive ? wh < max : wh <= max) ? "Allowed" : "Not allowed";
}

function useText(a: Airline) {
  if (a.check.state === "not-checked" && a.use !== "unconfirmed") return `We could not check whether ${a.short} allows charging devices from a power bank in flight, so do not plan on it.`;
  switch (a.use) {
    case "no": return `You cannot charge a phone or other device from a power bank during a ${a.short} flight.`;
    case "yes": return `${a.short} lets you charge a device from a power bank in flight if the power bank stays within reach and visible.`;
    case "restricted": case "limited": return `${a.short} only allows in-flight use under restrictions set out in its policy, so read the conditions before relying on it.`;
    default: return `Our records do not confirm whether ${a.short} allows charging devices from a power bank in flight, so ask the crew before using one.`;
  }
}
function rechargeText(a: Airline) {
  if (a.check.state === "not-checked") return `The ICAO rule for all airlines says you may not recharge the power bank itself in flight.`;
  if (a.recharge === "no") return `Recharging the power bank itself from a seat outlet or USB port is not allowed.`;
  if (a.recharge === "yes") return `Recharging the power bank from the seat supply is allowed.`;
  return `Whether you may recharge the power bank from the seat supply is not confirmed in our records.`;
}
function largeText(a: Airline) {
  if (a.large === "no") return `Power banks ${a.maxExclusive ? "of 100 Wh and more" : "above 100 Wh"} are not accepted.`;
  if (a.whBasis === "iata") return `${a.short} gives no watt-hour limit for power banks on its page. This is the IATA limit, which forbids more than 100 Wh from 1 January 2027.`;
  return `From 1 January 2027 the IATA rules forbid power banks above 100 Wh, and an airline's approval no longer changes that.`;
}

export function airlineAnswer(a: Airline): string {
  if (!verified(a) && recorded(a)) {
    return `Not confirmed. Our record for ${a.name} says ${banks(a.limit as number)} per passenger in cabin baggage, each ${each(a)}, but we could not check all of this on the airline's page (last try ${longDate(a.check.on)}). Ask ${a.short} before you fly. From 1 January 2027 the IATA rules forbid power banks above 100 Wh. Power banks are never allowed in checked baggage under ICAO dangerous-goods rules.`;
  }
  if (!verified(a)) {
    return `We have not verified ${a.name}'s numeric power-bank limits yet${a.banRecalled ? `, but its policy refuses recalled power banks` : ""}. Check the official ${a.short} source linked on this page before you fly. From 1 January 2027 the IATA rules forbid power banks above 100 Wh. Power banks are never allowed in checked baggage under ICAO dangerous-goods rules.`;
  }
  return `Yes, with limits. ${a.name} allows ${banks(a.limit as number)} per passenger in cabin baggage, each ${each(a)}. ${largeText(a)} ${useText(a)} ${rechargeText(a)} Power banks are never allowed in checked baggage.`.replace(/\s+/g, " ").trim();
}

/** Cuts at a word, never inside one. */
export const clip = (text: string, max = 158) => (text.length <= max ? text : `${text.slice(0, max).replace(/[\s,;:.–-]+\S*$/, "")}…`);
const SUFFIX = " | CabinVolt";
/** The site name goes at the end only where a search result still shows it. */
const titled = (text: string) => (text.length + SUFFIX.length <= 65 ? text + SUFFIX : text);

export const airlineTitle = (a: Airline) => titled(`${a.name} power bank rules${verified(a) ? `: max ${a.limit}, ${each(a)}` : ""}`);
export function airlineDescription(a: Airline): string {
  if (!verified(a)) return clip(`${a.name} power bank rules: what its page says, what we could not check, and the rule for every airline: at most 2, up to 100 Wh each, cabin only.`);
  const use = { no: "No use on board.", yes: "Use on board allowed in sight.", restricted: "Use on board with limits.", limited: "Use on board with limits." }[a.use] ?? "Use on board not confirmed.";
  return clip(`${a.name}: ${banks(a.limit as number)} per passenger, ${each(a)}${a.limit === 1 ? "" : " each"}, cabin only. ${use} Checked on ${longDate(a.check.on)}, with the airline's own page as source.`);
}
export const modelTitle = (m: Model) => titled(`${m.brand} ${m.model} ${m.issue === "recall" ? "recall" : "flight ban"}: can it fly?`);

export function airlineStats(a: Airline) {
  const v = REG.airlines.filter(verified);
  return {
    total: v.length,
    oneBank: v.filter((x) => x.limit === 1).length,
    noUse: v.filter((x) => x.use === "no").length,
    approval: v.filter((x) => x.large === "approval").length,
    isOneBank: a.limit === 1,
  };
}

/** Closest verified peers: same bank limit and Wh ceiling first, then the rest. */
export function peers(a: Airline, n = 6) {
  const score = (x: Airline) => (x.limit === a.limit ? 2 : 0) + (x.maxWh === a.maxWh ? 1 : 0);
  return REG.airlines.filter((x) => x.id !== a.id && verified(x)).sort((x, y) => score(y) - score(x) || x.name.localeCompare(y.name)).slice(0, n);
}

export function airlineFaq(a: Airline): QA[] {
  const src = REG.sources[a.source];
  const srcTxt = src ? ` Source: ${src.name}.` : "";
  const twenty = mahToWh(20000);
  const out: QA[] = [];
  if (verified(a)) {
    out.push({ q: `How many power banks can I take on ${a.short}?`, a: `${a.name} allows ${banks(a.limit as number)} per passenger, carried in cabin baggage only.${srcTxt}` });
    out.push({ q: `What is the maximum power bank size on ${a.short}?`, a: `Each power bank must be ${a.maxExclusive ? "under" : "at most"} ${effectiveMaxWh(a)} Wh. ${largeText(a)}`.trim() });
    out.push({ q: `Is a 20,000 mAh power bank allowed on ${a.short}?`, a: `A typical 20,000 mAh power bank is about ${twenty} Wh (20,000 × ${NOMINAL_V} V ÷ 1000), so on ${a.short} it is: ${whVerdict(a, twenty).toLowerCase()}. Always check the Wh value printed on your own unit.` });
  } else {
    out.push({ q: `How many power banks can I take on ${a.short}?`, a: `We have not verified ${a.short}'s numeric limit. Check the airline's official dangerous-goods page before you fly.${srcTxt}` });
  }
  out.push({ q: `Can I use a power bank during a ${a.short} flight?`, a: `${useText(a)} ${rechargeText(a)}` });
  out.push({ q: `Can I put a power bank in checked luggage on ${a.short}?`, a: `No. Spare lithium batteries, including power banks, are banned from checked baggage under ICAO dangerous-goods rules that apply to every airline. Keep it in your carry-on with the terminals protected.` });
  out.push({ q: `Does ${a.short} ban recalled power banks?`, a: a.banRecalled ? `Yes. ${a.name}'s policy refuses power banks that are subject to a recall${a.bannedModels?.length ? `, including specific named models listed on this page` : ""}.` : `Our records do not show a specific recalled-unit rule for ${a.short}, but a recalled power bank is a fire risk on any flight. Check your model before travelling.` });
  return out;
}

const SCOPE_TXT: Record<string, string> = {
  all: "The notice covers every unit of this model.",
  "serial-check": "Only some units are affected, so the serial number on your unit decides whether it is included.",
  "serial-prefix": "Units are identified by the start of their serial number.",
  "batch-check": "Affected units are identified by production batch.",
  "serial-pattern": "Only some units are affected. The serial number or date code printed on the unit decides.",
  "unit-mark": "Only some units are affected. A mark on the unit decides.",
  "manufacture-range": "Affected units fall within a stated manufacture date range.",
  "no-date-code": "Units from this seller without a printed date code are affected.",
  "seller-us-amazon": "The notice covers units sold on Amazon.com in the United States.",
  "route-india": "This is a regulator restriction on certain routes rather than a manufacturer recall.",
};
export const scopeText = (m: Model) => [SCOPE_TXT[m.scope] ?? `Scope: ${scopeLabel(m.scope)}.`, m.unitRule].filter(Boolean).join(" ");

export const refusingAirlines = (m: Model) => REG.airlines.filter((a) => a.bannedModels?.includes(m.id) || (a.banRecalled && m.issue === "recall"));

export function modelAnswer(m: Model): string {
  const isRecall = m.issue === "recall";
  const stop = !isRecall ? "" : m.scope === "all" ? "Stop using and charging it." : "Stop using and charging it until you have confirmed your unit is not included.";
  return `${isRecall ? `Do not fly with an affected ${m.brand} ${m.model}.` : `The ${m.brand} ${m.model} is subject to a ${m.issue.replace(/-/g, " ")}.`} ${scopeText(m)} ${m.serialPrefixes?.length ? `Affected serial prefixes: ${m.serialPrefixes.join(", ")}.` : ""} ${stop}`.replace(/\s+/g, " ").trim();
}

export function modelSteps(m: Model): string[] {
  return [
    `Find the model number on the case or under the label and confirm it reads ${[m.model, ...(m.aliases ?? [])].join(" or ")}.`,
    m.serialPrefixes?.length ? `Compare the serial number with the affected prefixes: ${m.serialPrefixes.join(", ")}.` : m.unitRule ?? (m.scope === "all" ? "You need no serial number: the notice covers every unit." : "Note the serial number, batch code or manufacture date printed on the unit."),
    `Read the official recall instructions${m.actionUrl ? " (linked below)" : ""} and follow the refund or replacement process.`,
    `Until confirmed, stop charging it and keep it out of both carry-on and checked baggage.`,
    `Never put it in household waste or in a shop's battery box. Follow the return steps of the notice, or ask your municipal hazardous waste centre whether it takes recalled lithium batteries.`,
  ];
}

export function modelFaq(m: Model): QA[] {
  const air = refusingAirlines(m);
  const isRecall = m.issue === "recall";
  if (!isRecall) return [
    { q: `Can I take the ${m.brand} ${m.model} on a plane?`, a: m.description },
    { q: `Is the ${m.brand} ${m.model} recalled?`, a: `We know of no recall. The notice is about flights: ${scopeText(m)}` },
    { q: `Which airlines refuse the ${m.brand} ${m.model}?`, a: air.length ? `In our records: ${air.map((a) => a.name).join(", ")}. The ban applies to every airline on the routes it names.` : `No airline in our records names it, but the ban applies to every airline on the routes it names.` },
  ];
  return [
    { q: `Is the ${m.brand} ${m.model} recalled?`, a: `Yes. ${m.description}` },
    { q: `Can I take the ${m.brand} ${m.model} on a plane?`, a: `Not if your unit is affected. Airlines and safety regulators treat recalled lithium batteries as unsafe to fly. ${scopeText(m)}` },
    { q: `How do I check if my ${m.model} is affected?`, a: modelSteps(m).slice(0, 3).join(" ") },
    { q: `Which airlines refuse the ${m.brand} ${m.model}?`, a: air.length ? `In our records: ${air.map((a) => a.name).join(", ")}. Any airline's crew can refuse a battery they consider unsafe.` : `No airline in our records names it specifically, but crews can refuse any battery they consider unsafe, and recalled units should not be flown.` },
    { q: `What should I do with a recalled ${m.model}?`, a: `Stop using it and follow the official refund or replacement process. Do not put it in household waste. In the US, the CPSC says a recalled battery does not belong in the battery boxes of shops either: ask your municipal hazardous waste centre whether it takes recalled lithium batteries.` },
  ];
}

export const verdictClass = (v: string) => (v === "Allowed" ? "text-safe" : v === "Not allowed" || v === "Above IATA limit" ? "text-danger" : "text-caution");
export { yesNo };
