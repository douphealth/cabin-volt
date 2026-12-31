import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { REG, scopeLabel } from "@/lib/registry";
import { PageHead } from "@/components/Shell";

export const Route = createFileRoute("/models/")({
  head: () => ({ meta: [
    { title: "Power bank recalls & bans tracked for flights | CabinVolt" },
    { name: "description", content: `${REG.models.length} power bank recalls and flight bans from Anker, Baseus, Belkin, Costco, IKEA, Xiaomi and more: which units are affected, and the official refund page.` },
    { property: "og:title", content: "Recalled power banks you shouldn't fly with" },
    { property: "og:description", content: "Tracked model notices, reported restrictions and unit eligibility scope." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Models,
});

function Models() {
  const brands = [...new Set(REG.models.map((m) => m.brand))].sort();
  const [brand, setBrand] = useState("");
  const [q, setQ] = useState("");
  const list = useMemo(() => REG.models.filter((m) => (!brand || m.brand === brand) && [m.brand, m.model, ...(m.aliases ?? []), m.name].join(" ").toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => b.date.localeCompare(a.date)), [brand, q]);
  return (
    <>
      <PageHead eyebrow="Recalls & reported restrictions" title="Models with a cited safety notice.">A curated selection, not a worldwide database. Some applicability remains under review. Not finding your model does not mean it's safe.</PageHead>
      <section className="mx-auto max-w-6xl px-5">
        <input aria-label="Search model or name" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search model or name…" className="w-full rounded-xl border bg-background/60 px-4 py-2.5 outline-none focus:border-primary font-mono" />
        <div className="flex flex-wrap gap-2 my-4">
          {["", ...brands].map((b) => <button key={b || "all"} onClick={() => setBrand(b)} aria-pressed={brand === b} className={`rounded-full border px-3 py-1 text-sm pointer-coarse:min-h-11 ${brand === b ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground hover:text-foreground"}`}>{b || "All brands"}</button>)}
        </div>
        {!list.length && <p className="panel p-6">No notice on record for “{q.trim()}”. That does not clear a power bank: this list covers US recalls since 2022 and selected others. Look at the maker's site and the recall list of your country too.</p>}
        <div className="grid md:grid-cols-2 gap-4">
          {list.map((m) => (
            <Link key={m.id} to="/models/$id" params={{ id: m.id }} className="panel lift p-5 block">
              <div className="flex justify-between gap-3"><div><div className="font-mono text-xl font-semibold">{m.model}</div><div className="text-sm text-muted-foreground">{m.brand} · {m.name}</div></div>
                <div className="text-right"><span className={`font-mono text-[10px] uppercase rounded-full px-2 py-0.5 ${m.issue === "recall" ? "bg-danger/15 text-danger" : "bg-caution/15 text-caution"}`}>{m.issue}</span><div className="font-mono text-xs text-muted-foreground mt-2">{m.date}</div></div></div>
              <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{m.description}</p>
              <p className="font-mono text-[11px] text-primary mt-3">{scopeLabel(m.scope)}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
