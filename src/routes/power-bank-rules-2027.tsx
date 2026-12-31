import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHead } from "@/components/Shell";
import { Block, Faq, type QA } from "@/components/Faq";
import { evidenceFor, longDate } from "@/lib/evidence";
import { mahFor } from "@/lib/flying-rules";
import { REG } from "@/lib/registry";

const TITLE = "Power bank rules from 1 January 2027";
const DESC = "From 1 January 2027 the IATA rules forbid power banks over 100 Wh for passengers, even with airline approval. Two per person stays the maximum.";

const FAQ: QA[] = [
  { q: "My power bank has 27,000 mAh. Is it still allowed?", a: "At 3.7 V that is 99.9 Wh, just under the limit. Look for the Wh value on the label, because it counts more than the mAh. If the label says more than 100 Wh, or cannot be read, do not bring it." },
  { q: "The airline approved my 130 Wh power bank before. Does that still count?", a: "Not for flights from 1 January 2027 on airlines that follow the IATA rules. The larger power bank moved to the list of forbidden items, and approval no longer changes that. Ask the airline if its page still says something else." },
  { q: "Can I put a larger power bank in my checked bag?", a: "No. Power banks of any size are forbidden in checked bags." },
  { q: "Does the change also cover laptops and camera batteries?", a: "The 100 Wh ban names power banks. Batteries inside devices and spare batteries for them have rules of their own, so ask your airline about those over 100 Wh." },
];

export const Route = createFileRoute("/power-bank-rules-2027")({
  head: () => ({ meta: [
    { title: `${TITLE}: what changed | CabinVolt` }, { name: "description", content: DESC },
    { property: "og:title", content: `${TITLE}: what changed` }, { property: "og:description", content: DESC }, { property: "og:type", content: "article" },
  ] }),
  component: Page,
});

const ROWS: [string, string, string][] = [
  ["Power bank up to 100 Wh", "Cabin only, no approval", "Cabin only, no approval"],
  ["Power bank over 100 and up to 160 Wh", "Cabin only, with airline approval", "Forbidden"],
  ["Power bank over 160 Wh", "Forbidden", "Forbidden"],
  ["Power banks per person", "2 at most", "2 at most, no airline may allow more"],
  ["Other spare batteries per person", "20, more with airline approval", "18, more with airline approval"],
  ["Recharging a power bank on board", "Forbidden", "Forbidden"],
];
// These airlines state the new limit on their own pages; the passages are in the evidence records.
const SAY_SO = ["airseoul", "eva", "jetstar", "qantas", "virginaustralia"];
const SOURCES = ["iata_dgr68", "iata_dgr68_table", "icao"];
const LINK = "text-primary hover:underline";

function AirlineList({ ids }: { ids: string[] }) {
  return <>{ids.map((id, i) => <span key={id}>{i > 0 && ", "}<Link to="/airlines/$id" params={{ id }} className={LINK}>{REG.airlines.find((a) => a.id === id)!.name}</Link></span>)}</>;
}

function Page() {
  // The page of these airlines still accepted more than 100 Wh on the day we read it.
  const older = REG.airlines.filter((a) => a.limit != null && a.maxWh === 160).map((a) => a.id);
  return (
    <>
      <PageHead eyebrow="IATA rules, 68th edition" title={TITLE}>
        Nothing over 100 Wh. Until 31 December 2026 an airline could approve a power bank of up to 160 Wh. From 1 January 2027 the IATA rules forbid it for passengers and crew, in the cabin and in checked bags.
      </PageHead>
      <section className="mx-auto max-w-6xl px-5">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Rules before and after 1 January 2027, table">
          <table className="w-full min-w-[560px] text-sm border rounded-xl">
            <thead><tr className="text-left font-mono text-[11px] uppercase"><th className="p-3">Item</th><th className="p-3">Until 31 December 2026</th><th className="p-3">From 1 January 2027</th></tr></thead>
            <tbody>{ROWS.map(([item, before, now]) => <tr key={item} className="border-t"><th scope="row" className="p-3 text-left font-medium">{item}</th><td className="p-3 text-muted-foreground">{before}</td><td className={`p-3 font-medium ${before === now ? "" : "text-primary"}`}>{now}</td></tr>)}</tbody>
          </table>
        </div>
        <ul className="mt-3 space-y-1 text-xs text-muted-foreground">{SOURCES.map((s) => <li key={s}>Source: <a href={REG.sources[s]!.url} target="_blank" rel="noopener noreferrer" className={LINK}>{REG.sources[s]!.name} ↗</a>, read on {longDate(evidenceFor(s)!.checkedAt)}</li>)}</ul>
      </section>
      <Block title="Is mine over 100 Wh?">
        <p>Look for “Wh” on the label. If only mAh is printed, multiply it by the cell voltage and divide by 1,000. At the usual 3.7 V, 100 Wh is about {mahFor(100).toLocaleString("en")} mAh. So power banks of 10,000 and 20,000 mAh are well under the limit, and one of 30,000 mAh (111 Wh) is over it.</p>
        <p><Link to="/calculator" className={LINK}>Convert mAh to Wh →</Link> · <a href="/#check" className={LINK}>Check your model and airline →</a></p>
      </Block>
      <Block title="What to do with a larger one">
        <ul className="list-disc pl-5 space-y-2">
          <li>Leave it at home, also when only the return flight is in 2027.</li>
          <li>Do not move it to checked baggage. It is forbidden there too.</li>
          <li>Two power banks of up to 100 Wh each are still allowed on most airlines. <Link to="/100wh-power-banks" className={LINK}>See power banks under 100 Wh →</Link></li>
        </ul>
      </Block>
      <Block title="What the airlines say">
        <p>These airlines state the new limit on their own pages: <AirlineList ids={SAY_SO} />.</p>
        <p>The pages of these airlines still described up to 160 Wh on the day we read them: <AirlineList ids={older} />. That day is shown on each airline's page here. An airline page that has not been updated does not change the IATA rule.</p>
        <p>The pages of the FAA in the United States and the CAA in the United Kingdom also still describe approval for 100–160 Wh. National rules can differ from the IATA rules, so ask the airline if you think an exception applies. <Link to="/countries" className={LINK}>Rules by country →</Link></p>
      </Block>
      <Faq items={FAQ} />
    </>
  );
}
