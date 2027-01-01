import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { REG, yesNo } from "@/lib/registry";
import { moreAirlines } from "@/lib/related";
import { evidenceAudit, evidenceFor, longDate } from "@/lib/evidence";
import { PageHead } from "@/components/Shell";
import { Faq, Block } from "@/components/Faq";
import { airlineAnswer, airlineDescription, airlineFaq, airlineStats, airlineTitle, peers, CAPACITIES, effectiveMaxWh, largeLabel, mahToWh, whVerdict, verdictClass, verified } from "@/lib/content";
import { AmazonPicks } from "@/components/AmazonPicks";
import { POWER_BANK_PICKS } from "@/lib/picks";

export const Route = createFileRoute("/airlines/$id")({
  loader: ({ params }) => { const a = REG.airlines.find((x) => x.id === params.id); if (!a) throw notFound(); return a; },
  head: ({ loaderData: a }) => ({ meta: a ? [
    { title: airlineTitle(a) },
    { name: "description", content: airlineDescription(a) },
    { property: "og:title", content: `${a.name} power bank rules` }, { property: "og:description", content: airlineDescription(a) },
    { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" },
  ] : [{ title: "Airline not found | CabinVolt" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const a = Route.useLoaderData();
  const src = REG.sources[a.source];
  const evidence = evidenceFor(a.source);
  const recall = a.recallSource ? REG.sources[a.recallSource] : undefined;
  const checked = a.check.state === "checked";
  const banned = REG.models.filter((m) => a.bannedModels?.includes(m.id));
  const facts = [["Power banks allowed", a.limit ?? "Unverified"], ["Max per bank", a.maxWh ? `${a.maxExclusive ? "<" : "≤"} ${effectiveMaxWh(a)} Wh` : "Unverified"], ["Over 100 Wh", largeLabel(a)], ["Charge devices onboard", yesNo(a.use)], ["Recharge the bank onboard", yesNo(a.recharge)], ["Recalled units", a.banRecalled ? "Banned" : "Not stated"]];
  // A number from a record nobody could check must not look like a checked one.
  const unchecked = a.check.state === "not-checked" && a.limit != null;
  return (
    <>
      <PageHead eyebrow={`${a.iata} · ${a.check.state === "not-checked" ? "limits not checked" : `${a.coverage} coverage`}`} title={`${a.name} power bank rules`}>{a.note}</PageHead>
      <section className="mx-auto max-w-6xl px-5 grid lg:grid-cols-[2fr_1fr] gap-6">
        <div className="grid sm:grid-cols-2 gap-3">
          {facts.map(([k, v]) => <div key={k as string} className="panel p-5"><div className="font-mono text-[11px] uppercase text-muted-foreground">{k}</div><div className="font-display text-2xl font-semibold mt-1">{v}</div>{k === "Max per bank" && a.whBasis === "iata" && <div className="text-xs text-muted-foreground mt-1">IATA limit. The airline's page gives none.</div>}{unchecked && k !== "Recalled units" && <div className="text-xs text-caution mt-1">Not checked</div>}</div>)}
        </div>
        <aside className="panel p-6 h-fit">
          <p className="eyebrow">Source</p>
          {src && <a href={src.url} target="_blank" rel="noreferrer" className="block mt-2 font-medium hover:text-primary">{src.name} ↗</a>}
          {recall && <a href={recall.url} target="_blank" rel="noreferrer" className="block mt-2 font-medium hover:text-primary">{recall.name} ↗</a>}
          <p className={`text-sm mt-3 ${checked ? "text-muted-foreground" : "text-caution"}`}>{a.check.label}</p>
          {evidence?.notReadAgain && <p className="text-xs text-muted-foreground mt-1">Not read again on {longDate(evidenceAudit.checkedAt)}, because this airline's site refuses automatic reading. Look at the page yourself before you fly.</p>}
          {banned.length > 0 && <><p className="eyebrow mt-6">Named banned models</p><div className="flex flex-wrap gap-2 mt-2">{banned.map((m) => <Link key={m.id} to="/models/$id" params={{ id: m.id }} className="font-mono text-xs border rounded-full px-2.5 py-1 hover:border-danger">{m.model}</Link>)}</div></>}
          <a href={`/#a=${a.iata}`} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary text-primary-foreground px-5 py-2 font-medium">Check my power bank on {a.short} →</a>
        </aside>
      </section>
      <Block title={`Can I bring a power bank on ${a.short}?`}>
        <p className="text-foreground text-lg">{airlineAnswer(a)}</p>
        {verified(a) && (() => { const s = airlineStats(a); return <p>Among the {s.total} airlines with verified limits in CabinVolt, {s.oneBank} cap passengers at one power bank{s.isOneBank ? ` (${a.short} is one of them)` : ""}, {s.noUse} ban in-flight use, and {s.approval} still described an approval route for 100–160 Wh when we last read their page. From 1 January 2027 the IATA rules forbid power banks over 100 Wh. <Link to="/power-bank-rules-2027" className="text-primary hover:underline">What changed →</Link></p>; })()}
      </Block>
      <Block title={`Which power bank sizes are allowed on ${a.short}?`}>
        <p>Watt-hours (Wh) decide what flies, not mAh. Convert with mAh × {"3.7"} V ÷ 1000, or read the Wh value printed on the label, which always takes precedence.</p>
        <div className="overflow-x-auto"><table className="w-full text-sm border rounded-xl"><thead><tr className="text-left font-mono text-[11px] uppercase"><th className="p-3">Capacity</th><th className="p-3">≈ Wh</th><th className="p-3">On {a.short}</th></tr></thead>
          <tbody>{CAPACITIES.map((c) => { const wh = mahToWh(c); const v = whVerdict(a, wh); return <tr key={c} className="border-t"><td className="p-3">{c.toLocaleString("en")} mAh</td><td className="p-3 font-mono">{wh}</td><td className={`p-3 font-medium ${verdictClass(v)}`}>{v}</td></tr>; })}</tbody></table></div>
      </Block>
      <Block title={`How ${a.short} compares with other airlines`}>
        <div className="overflow-x-auto"><table className="w-full text-sm border rounded-xl"><thead><tr className="text-left font-mono text-[11px] uppercase"><th className="p-3">Airline</th><th className="p-3">Banks</th><th className="p-3">Max Wh</th><th className="p-3">100–160 Wh</th><th className="p-3">In-flight use</th></tr></thead>
          <tbody>{[a, ...peers(a)].map((x) => <tr key={x.id} className={`border-t ${x.id === a.id ? "bg-secondary/50" : ""}`}><td className="p-3">{x.id === a.id ? <strong>{x.name}</strong> : <Link to="/airlines/$id" params={{ id: x.id }} className="hover:text-primary underline-offset-2 hover:underline">{x.name}</Link>}</td><td className="p-3">{x.limit ?? "?"}</td><td className="p-3 font-mono">{x.maxWh ? `${x.maxExclusive ? "<" : "≤"}${effectiveMaxWh(x)}` : "?"}</td><td className="p-3">{largeLabel(x)}</td><td className="p-3">{yesNo(x.use)}</td></tr>)}</tbody></table></div>
        <div className="flex flex-wrap gap-2">{moreAirlines(a.id).map((x) => <Link key={x.id} to="/airlines/$id" params={{ id: x.id }} className="border rounded-full px-3 py-1 text-sm hover:border-primary">{x.name} power bank rules</Link>)}</div>
        <p><Link to="/airlines" className="text-primary">See all {REG.airlines.length} airlines →</Link></p>
      </Block>
      <Block title="Before you fly: a 4-step check">
        <ol className="list-decimal pl-5 space-y-2"><li>Find the Wh rating on the power bank label (or convert from mAh).</li><li>Confirm it is within {a.short}'s limit and you are within the per-passenger count.</li><li>Check the model is not on a recall list with the <a href={`/#a=${a.iata}`} className="text-primary hover:underline">CabinVolt checker</a>.</li><li>Pack it in your carry-on, terminals covered, never in checked baggage.</li></ol>
      </Block>
      <AmazonPicks title={verified(a) ? `Power banks that fit ${a.short}'s cabin rules` : "Power banks under the common 100 Wh limit"} intro="Every option below is under 100 Wh. Always confirm the Wh printed on the exact unit you buy." picks={POWER_BANK_PICKS} />
      <Faq items={airlineFaq(a)} />
    </>
  );
}
