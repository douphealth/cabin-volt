import { createFileRoute } from "@tanstack/react-router";
import { REG } from "@/lib/registry";
import { PageHead } from "@/components/Shell";

export const Route = createFileRoute("/methodology")({
  head: () => ({ meta: [
    { title: "Methodology — how CabinVolt verifies power bank rules" },
    { name: "description", content: "Authority order, review dates, limitations and the safety-first logic behind every CabinVolt verdict." },
    { property: "og:title", content: "How CabinVolt verifies" }, { property: "og:description", content: "Regulator first, airline second, manufacturer third. No optimistic claims." },
    { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => (
    <>
      <PageHead eyebrow="Methodology" title="Safety first. No optimistic claims.">Every verdict comes from the strictest applicable finding. Uncertainty is shown as "verify", never as "OK".</PageHead>
      <section className="mx-auto max-w-6xl px-5 grid md:grid-cols-2 gap-6">
        <div className="panel p-7"><p className="eyebrow mb-4">Authority order</p>
          <ol className="space-y-3">{REG.provenance.authorityOrder.map((a, i) => <li key={a} className="flex items-center gap-4"><span className="font-display text-3xl font-bold text-primary w-8">{i + 1}</span><span className="capitalize text-lg">{a}</span></li>)}</ol></div>
        <div className="panel p-7"><p className="eyebrow mb-4">Known limitations</p>
          <ul className="space-y-2 text-muted-foreground">{REG.provenance.limitations.map((l) => <li key={l}>— {l}</li>)}</ul>
          <p className="font-mono text-xs mt-6">Last review {REG.provenance.lastManualReview}. Not every source could be read again that day.</p></div>
        <div className="panel p-7 md:col-span-2"><p className="eyebrow mb-4">How a check works</p>
          <div className="grid sm:grid-cols-4 gap-4 text-sm">{["Match the exact model number against curated notices.", "Apply serial, batch, seller or route conditions.", "Compare watt-hours and count to ICAO and the airline.", "Return the strictest finding, with every source linked."].map((s, i) => <div key={i}><div className="font-mono text-primary">STEP 0{i + 1}</div><p className="mt-1 text-muted-foreground">{s}</p></div>)}</div></div>
      </section>
      <section className="mx-auto max-w-6xl px-5 mt-10 space-y-6 text-muted-foreground">
        <div><h2 className="font-display text-2xl text-foreground">Dates and evidence</h2><p className="mt-2">App release: {REG.edition}. Dataset snapshot: {REG.provenance.snapshotAsOf}. US recalls come from the public recall data of the CPSC: every power bank recall since 2022 that a search of it finds is on record here. Publication and effective dates describe the source; check dates say when we last read the passage. Some airline sites refuse automatic reading. Unless somebody opened the page in a browser, their records keep the older check date, and each airline page shows it. If we could not read an airline's limits, the page says “Limits not checked”. The Sources page distinguishes reviewed passages, pending applicability reviews and unavailable retrievals. A blocked source is not a withdrawn restriction.</p></div>
        <div><h2 className="font-display text-2xl text-foreground">India-route reporting</h2><p className="mt-2">Air India, flydubai, EGYPTAIR and Nepal Airlines state on their own pages that India's aviation authority (DGCA) has banned the MOBIKINS MK-PB-04 on flights to, from and within India. We have not read the DGCA circular itself, so this stands here as airline evidence.</p></div>
        <div><h2 className="font-display text-2xl text-foreground">Privacy and current capabilities</h2><p className="mt-2">Model, capacity and serial inputs are evaluated locally against the bundled dataset. No live CPSC lookup or photo recognition is implemented in this app. Fonts are requested from Google; opening cited links visits external websites. Hosting may receive request information, and platform error reporting may receive errors and page context. Hosting-log retention has not been verified. No promise is made that all website traffic stays on your device.</p></div>
        <div><h2 className="font-display text-2xl text-foreground">Review accountability</h2><p className="mt-2">The named publisher, accountable editor and correction contact have not yet been supplied. Until those details and the unresolved source reviews are complete, this remains a reference tool under review, not a certified launch-ready safety service.</p></div>
      </section>
    </>
  ),
});
