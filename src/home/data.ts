// The homepage is a hand-made page with its own script, but its models and airlines are the ones in
// src/data/registry.json, the list behind every other page. serve.ts writes them into the page.
import { REG, hasDocumentedOnboardUse, type Airline, type Model } from "@/lib/registry";

const source = (keys: string[]) => keys.map((key) => REG.sources[key]).find(Boolean);

const homeModel = (m: Model) => {
  const from = source(m.sources ?? []);
  return {
    code: m.model,
    aliases: m.aliases ?? [],
    name: `${m.brand} ${m.name} (${m.model})`,
    // Only a route ban is softer than a recall. Any other or new kind of notice counts as a recall.
    severity: m.issue === "regulator-ban" ? "route" : "recall",
    scope: m.scope,
    serialPrefixes: m.serialPrefixes ?? [],
    serialLength: m.serialLength ?? null,
    start: m.start ?? null,
    end: m.end ?? null,
    date: m.date,
    wh: m.wh ?? m.nominalWh ?? null,
    summary: m.description,
    sourceLabel: from?.name ?? "",
    sourceUrl: from?.url ?? "",
  };
};

// The short text on an airline card is made from the fields, so it cannot contradict them.
function airlineNote(a: Airline): string {
  if (a.limit == null) return ["The airline's own limits are not on record here. The ICAO rule applies: max 2 power banks, cabin only, no recharging in flight.", a.homeNote].filter(Boolean).join(" ");
  const count = a.limit === 1 ? "1 power bank" : `Max ${a.limit} power banks, each`;
  const size = a.maxWh == null ? "" : a.large === "no" ? ` ${a.maxExclusive ? "under" : "up to"} ${a.maxWh} Wh` : " up to 100 Wh";
  const larger = a.large === "approval" ? " Larger ones only with approval, for flights until 31 December 2026." : "";
  const use =
    a.use === "no" ? "No use and no charging on board."
    : hasDocumentedOnboardUse(a) ? "Charging a device is allowed except during taxi, takeoff and landing. Never recharge the power bank itself."
    : "Never recharge the power bank in flight. Ask the airline whether you may use it.";
  const unchecked = a.check.state === "checked" ? "" : "From our older record: ";
  return [`${unchecked}${count}${size}, cabin only.${larger}`, use, a.homeNote].filter(Boolean).join(" ");
}

const over100 = (a: Airline) => a.conflict?.text
  ?? `We found no clear rule from ${a.name} for power banks between 100 and 160 Wh before 1 January 2027. Ask the airline before you travel. From that date they are not allowed.`;

const homeAirline = (a: Airline) => {
  const from = source([a.source]);
  return {
    code: a.iata,
    name: a.name,
    maxBanks: a.limit ?? 2,
    // The airline's own limit when it has no approval route for larger power banks.
    ownMaxWh: a.large === "no" ? a.maxWh : null,
    ownMaxExclusive: a.maxExclusive,
    ownLimit: a.limit != null,
    // The day somebody last read the limits on the airline's own page, or that nobody could.
    checked: a.check.label,
    confirmed: a.check.state === "checked",
    over100: a.large === "ask" ? over100(a) : null,
    onboardUse: a.use === "no" ? "Prohibited" : hasDocumentedOnboardUse(a) ? "Permitted outside TTL" : "Verify carrier policy",
    category: [a.limit === 1 && "strict1", a.use === "no" && "nouse", hasDocumentedOnboardUse(a) && "allowed", a.homeNote && "advisory"].filter(Boolean),
    note: airlineNote(a),
    sourceUrl: from?.url ?? "",
  };
};

export const homeData = () => ({
  models: REG.models.map(homeModel),
  airlines: [...REG.airlines].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })).map(homeAirline),
});

// Counts and dates in the texts of the page. They come from the registry, so they cannot fall behind it.
const TEXTS: Record<string, () => string | number> = {
  models: () => REG.models.length,
  airlines: () => REG.airlines.length,
  sources: () => Object.keys(REG.sources).length,
  snapshot: () => REG.provenance.snapshotAsOf,
  release: () => REG.edition,
};

const SLOT = /\/\*registry\*\/[\s\S]*?\/\*end\*\//;

/** Writes the registry into the design's script. Fails loudly: a checker without its list must never go out. */
export function fillHome(html: string): string {
  if (!SLOT.test(html)) throw new Error("home.html has no /*registry*/ slot");
  const json = JSON.stringify(homeData()).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const filled = html.replace(/\{\{(\w+)\}\}/g, (all, key) => {
    if (!TEXTS[key]) throw new Error(`home.html asks for ${all}, which src/home/data.ts does not know`);
    return String(TEXTS[key]());
  });
  return filled.replace(SLOT, () => json);
}