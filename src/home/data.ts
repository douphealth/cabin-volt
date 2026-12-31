// The homepage is a hand-made page with its own script, but its models and airlines are the ones in
// src/data/registry.json, the list behind every other page. serve.ts writes them into the page.
import { REG, hasDocumentedOnboardUse, type Airline, type Model, type Update } from "@/lib/registry";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const source = (keys: string[]) => keys.map((key) => REG.sources[key]).find(Boolean);

const homeModel = (m: Model) => {
  const from = source(m.sources ?? []);
  return {
    code: m.model,
    brand: m.brand,
    page: `/models/${m.id}`,
    aliases: m.aliases ?? [],
    name: `${m.brand} ${m.name} (${m.model})`,
    // Only a route ban is softer than a recall. Any other or new kind of notice counts as a recall.
    severity: m.issue === "regulator-ban" ? "route" : "recall",
    scope: m.scope,
    serialPrefixes: m.serialPrefixes ?? [],
    serialLength: m.serialLength ?? null,
    serialPattern: m.serialPattern ?? null,
    unitRule: m.unitRule ?? null,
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
  const size = a.maxWh == null ? "" : a.large === "no" ? ` ${a.maxExclusive ? "under" : "up to"} ${a.maxWh} Wh` : ` up to 100 Wh${a.whBasis === "iata" ? " (IATA limit)" : ""}`;
  const use =
    a.use === "no" ? "No use and no charging on board."
    : a.use === "yes" ? "You may charge a device from it if it stays within reach and visible. Never recharge the power bank itself."
    : hasDocumentedOnboardUse(a) ? "Charging a device is allowed except during taxi, takeoff and landing. Never recharge the power bank itself."
    : "Never recharge the power bank in flight. Ask the airline whether you may use it.";
  const unchecked = a.check.state === "checked" ? "" : "From our older record: ";
  return [`${unchecked}${count}${size}, cabin only.`, use, a.homeNote].filter(Boolean).join(" ");
}

const homeAirline = (a: Airline) => {
  const from = source([a.source]);
  return {
    code: a.iata,
    name: a.name,
    page: `/airlines/${a.id}`,
    india: a.indiaCarrier === true,
    maxBanks: a.limit ?? 2,
    // The airline's own limit when it has no approval route for larger power banks.
    ownMaxWh: a.large === "no" ? a.maxWh : null,
    ownMaxExclusive: a.maxExclusive,
    ownLimit: a.limit != null,
    // The day somebody last read the limits on the airline's own page, or that nobody could.
    checked: a.check.label,
    confirmed: a.check.state === "checked",
    onboardUse: a.use === "no" ? "Prohibited" : a.use === "yes" ? "Allowed in plain sight" : hasDocumentedOnboardUse(a) ? "Allowed except takeoff/landing" : "Verify carrier policy",
    category: [a.limit === 1 && "strict1", a.use === "no" && "nouse", hasDocumentedOnboardUse(a) && "allowed", a.homeNote && "advisory"].filter(Boolean),
    note: airlineNote(a),
    sourceUrl: from?.url ?? "",
  };
};

const homeNotice = (u: Update) => ({
  date: u.date,
  type: u.kind,
  tag: u.tag,
  title: u.title,
  body: u.description,
  testModel: REG.models.find((m) => m.id === u.model)?.model ?? "",
  testAirline: REG.airlines.find((a) => a.id === u.airline)?.iata ?? "",
  url: REG.sources[u.source]?.url ?? "",
});

export const homeData = () => ({
  models: REG.models.map(homeModel),
  airlines: [...REG.airlines].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })).map(homeAirline),
  notices: [...REG.updates].sort((a, b) => b.date.localeCompare(a.date)).map(homeNotice),
});

// The script of the page draws the airline cards and the notices with their buttons. Until it runs, and for readers
// without a script such as search engines, the same facts stand here as plain cards with a link.
const CARD = "glass-panel rounded-2xl p-4 flex flex-col gap-1.5 text-xs leading-relaxed";
const plainAirlines = (list: ReturnType<typeof homeData>["airlines"]) =>
  list.map((a) => `<a href="${a.page}" class="${CARD}"><h3 class="font-bold text-sm">${esc(a.name)} (${a.code})</h3><p>${esc(a.note)}</p><p>${esc(a.checked)}</p></a>`).join("");
const plainNotices = (list: ReturnType<typeof homeData>["notices"]) =>
  list.map((n) => `<article class="${CARD}"><time datetime="${n.date}">${n.date}</time><h3 class="font-bold text-base">${esc(n.title)}</h3><p>${esc(n.body)}</p><a href="${esc(n.url)}" rel="noopener noreferrer">Source ↗</a></article>`).join("");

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
  const data = homeData();
  const json = JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const filled = html.replace(/\{\{(\w+)\}\}/g, (all, key) => {
    if (!TEXTS[key]) throw new Error(`home.html asks for ${all}, which src/home/data.ts does not know`);
    return String(TEXTS[key]());
  });
  return filled
    .replace(SLOT, () => json)
    .replace("<!--airlines-->", () => plainAirlines(data.airlines))
    .replace("<!--notices-->", () => plainNotices(data.notices));
}