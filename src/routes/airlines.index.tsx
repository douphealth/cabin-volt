import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { REG, yesNo, hasDocumentedOnboardUse } from "@/lib/registry";
import { PageHead } from "@/components/Shell";
import { effectiveMaxWh } from "@/lib/content";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/airlines/")({
  head: () => ({ meta: [
    { title: "Airline power bank rules compared | CabinVolt" },
    { name: "description", content: `How many power banks ${REG.airlines.length} airlines allow, how large they may be and whether you may use one on board. Each record shows the day it was checked.` },
    { property: "og:title", content: "Airline power bank rules compared" },
    { property: "og:description", content: `Count, Wh limits and onboard use across ${REG.airlines.length} airline records.` },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Airlines,
});

type Key = "name" | "limit" | "maxWh";
function Airlines() {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Key>("name");
  const [noUse, setNoUse] = useState(false);
  const rows = useMemo(() => REG.airlines
    .filter((a) => (a.name + a.iata).toLowerCase().includes(q.toLowerCase()) && (!noUse || hasDocumentedOnboardUse(a)))
    .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : ((a[sort] ?? 99) as number) - ((b[sort] ?? 99) as number)), [q, sort, noUse]);
  return (
    <>
      <PageHead eyebrow="Airline policies" title="Who lets what on board.">Dated records from each carrier's own pages, each with the day we last checked it. Strictest first when you sort by count or Wh.</PageHead>
      <section className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap gap-3 mb-5">
          <input aria-label="Search airline or IATA" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search airline or IATA…" className="flex-1 min-w-48 rounded-xl border bg-background/60 px-4 py-2.5 outline-none focus:border-primary" />
          {(["name", "limit", "maxWh"] as Key[]).map((k) => <Button key={k} variant={sort === k ? "default" : "outline"} aria-pressed={sort === k} onClick={() => setSort(k)}>{k === "name" ? "A–Z" : k === "limit" ? "Count" : "Max Wh"}</Button>)}
          <label className="flex items-center gap-2 text-sm text-muted-foreground pointer-coarse:min-h-11"><input type="checkbox" checked={noUse} onChange={(e) => setNoUse(e.target.checked)} className="accent-primary" />Documented onboard use (conditions apply)</label>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map((a) => (
            <Link key={a.id} to="/airlines/$id" params={{ id: a.id }} className="panel lift p-5 block">
              <div className="flex justify-between items-start"><h3 className="font-display text-lg font-semibold">{a.name}</h3><span className="font-mono text-xs border rounded px-1.5 py-0.5">{a.iata}</span></div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="rounded-lg bg-secondary/60 py-2"><div className="font-display text-2xl font-bold">{a.limit ?? "?"}</div><div className="font-mono text-[10px] text-muted-foreground">MAX</div></div>
                <div className="rounded-lg bg-secondary/60 py-2"><div className="font-display text-2xl font-bold">{effectiveMaxWh(a) ?? "?"}</div><div className="font-mono text-[10px] text-muted-foreground">WH</div></div>
                <div className="rounded-lg bg-secondary/60 py-2 flex flex-col justify-center"><div className={`text-xs font-semibold ${a.use === "no" ? "text-danger" : a.use === "yes" ? "text-safe" : "text-caution"}`}>{yesNo(a.use)}</div><div className="font-mono text-[10px] text-muted-foreground">USE</div></div>
              </div>
              <p className={`mt-3 text-xs ${a.check.state === "checked" ? "text-muted-foreground" : "text-caution"}`}>{a.check.label}{a.check.state === "checked" && a.coverage !== "full" ? " · some points still open" : ""}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
