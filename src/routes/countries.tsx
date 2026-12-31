import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHead } from "@/components/Shell";
import { Block, Faq, type QA } from "@/components/Faq";
import { COUNTRIES } from "@/lib/countries";
import { evidenceFor, longDate } from "@/lib/evidence";
import { REG } from "@/lib/registry";

const TITLE = "Power bank rules by country";
const DESC = "Power bank rules for flights in China, Hong Kong, India, Japan, South Korea, the UK, the EU and the US: number, size and use on board, with official sources.";

const FAQ: QA[] = [
  { q: "Which country's rule counts for my flight?", a: "Several can count at once: the country you leave from, the country you land in, the home country of the airline, and the airline's own rules. If they differ, follow the strictest one." },
  { q: "Can I take a power bank without a 3C mark to China?", a: "The 3C rule of 28 June 2025 names domestic flights in China. A connecting flight inside China is a domestic flight, and there a power bank without a readable 3C mark is refused. For an international flight, ask the airline." },
  { q: "Japan and South Korea say 160 Wh. Can I take a 150 Wh power bank there?", a: "Not on an airline that follows the IATA rules. From 1 January 2027 they forbid power banks over 100 Wh for every passenger, whatever a national page still says." },
];

export const Route = createFileRoute("/countries")({
  head: () => ({ meta: [
    { title: `${TITLE} | CabinVolt` }, { name: "description", content: DESC },
    { property: "og:title", content: TITLE }, { property: "og:description", content: DESC }, { property: "og:type", content: "article" },
  ] }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHead eyebrow="Rules by country" title={TITLE}>
        Everywhere: carry-on only, two per person at most, no recharging on board. From 1 January 2027 the IATA rules also forbid more than 100 Wh. These places add rules of their own.
      </PageHead>
      <section className="mx-auto max-w-6xl px-5">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Rules by country, table">
          <table className="w-full min-w-[640px] text-sm border rounded-xl">
            <thead><tr className="text-left font-mono text-[11px] uppercase"><th className="p-3">Place</th><th className="p-3">Applies to</th><th className="p-3">How many</th><th className="p-3">Size</th><th className="p-3">Charging a phone from it</th></tr></thead>
            <tbody>{COUNTRIES.map((c) => <tr key={c.id} className="border-t align-top"><th scope="row" className="p-3 text-left font-medium"><a href={`#${c.id}`} className="text-primary hover:underline">{c.name}</a></th><td className="p-3">{c.applies}</td><td className="p-3">{c.count}</td><td className="p-3">{c.size}</td><td className="p-3">{c.use}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">“ICAO: 2” and “IATA: 100 Wh” mean that the source of this place names no number of its own, so the international rule applies.</p>
      </section>
      <section className="mx-auto max-w-6xl px-5 mt-10 grid gap-5 md:grid-cols-2">
        {COUNTRIES.map((c) => (
          <article key={c.id} id={c.id} className="panel p-6 scroll-mt-24">
            <h2 className="font-display text-2xl font-semibold">{c.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{c.applies} · {c.since === "No date given" ? "the source gives no start date" : `since ${c.since}`}</p>
            <ul className="mt-4 list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">{c.points.map((p) => <li key={p}>{p}</li>)}</ul>
            {c.airlines.length > 0 && <p className="mt-4 text-sm">Airlines on record: {c.airlines.map((id, i) => { const a = REG.airlines.find((x) => x.id === id)!; return <span key={id}>{i > 0 && ", "}<Link to="/airlines/$id" params={{ id }} className="text-primary hover:underline">{a.short}</Link></span>; })}</p>}
            <ul className="mt-4 space-y-1 text-xs text-muted-foreground">{c.sources.map((s) => <li key={s}>Source: <a href={REG.sources[s]!.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{REG.sources[s]!.name} ↗</a>, read on {longDate(evidenceFor(s)!.checkedAt)}</li>)}</ul>
          </article>
        ))}
      </section>
      <Block title="Not on this list?">
        <p>Then we have not read a national rule for that place. The ICAO rule and your airline's rules still apply. <Link to="/airlines" className="text-primary hover:underline">See airline rules →</Link> · <Link to="/power-bank-rules-2027" className="text-primary hover:underline">What changed on 1 January 2027 →</Link> · <a href="/#check" className="text-primary hover:underline">Check your power bank →</a></p>
      </Block>
      <Faq items={FAQ} />
    </>
  );
}
