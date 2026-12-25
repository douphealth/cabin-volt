// The served homepage, run as a visitor's browser runs it: every model and airline on it must match the registry.
// @ts-expect-error jsdom ships without types
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { homePage } from "@/home/serve";
import { matchModel } from "@/lib/logic";
import { REG } from "@/lib/registry";

const html = homePage();
const { document, Event } = new JSDOM(html, { runScripts: "dangerously", url: "https://cabinvolt.shop/" }).window;
const text = (id: string) => document.getElementById(id).textContent.trim() as string;
const set = (id: string, value: string, type = "input") => {
  const el = document.getElementById(id);
  el.value = value;
  el.dispatchEvent(new Event(type, { bubbles: true }));
};
const check = (model: string, airline = "", wh = "", serial = "", date = "") => {
  set("modelInput", model);
  set("airlineSelect", airline, "change");
  set("whDirectInput", wh);
  set("serialInput", serial);
  set("flightDateInput", date, "change");
  return { title: text("verdictTitle"), summary: text("verdictSummary"), pill: text("verdictCodePill"), link: document.getElementById("verdictSourceLink").href as string };
};

describe("homepage checker", () => {
  it.each(REG.models.map((m) => [m.model, m] as const))("knows %s as the model page does", (_, m) => {
    for (const typed of [m.model, m.model.toLowerCase(), `${m.brand} ${m.model}`, ...(m.aliases ?? [])]) {
      expect(matchModel(typed, REG.models)?.id).toBe(m.id);
      const seen = check(typed);
      expect(seen.title).toContain(`(${m.model})`);
      expect(seen.title.startsWith("Do not fly: ")).toBe(m.issue === "recall");
      expect(seen.summary).toContain(m.description);
      expect(seen.link).toBe(new URL(REG.sources[m.sources![0]!]!.url).href);
    }
  });
  it.each(["2030", "PB-04", "A126", "iPhone 17", "banana"])("does not take %s for a tracked model", (typed) => {
    expect(check(typed).title).toContain(`not in ${REG.models.length}-model snapshot`);
  });
  it("reads serial numbers by the ranges in the registry", () => {
    expect(check("BI-B41", "", "", "000G21 12345").summary).toContain("MATCH");
    expect(check("BI-B41", "", "", "999X99").summary).toContain("not in the ranges");
    expect(check("BPB002", "", "", "35S12345678901").summary).toContain("MATCH");
    expect(check("BPB002", "", "", "35S1").summary).toContain("14 characters");
  });
  it.each(REG.airlines.map((a) => [a.name, a] as const))("gives the registry limits of %s", (_, a) => {
    const over = check("", a.iata, "130", "", "2027-06-01");
    expect(over.title).toContain("over the limit");
    if (a.large === "no" && a.maxWh) expect(check("", a.iata, String(a.maxWh + 1)).pill).toBe(`MAX ${a.maxWh} Wh`);
    expect(check("", a.iata, String(a.maxExclusive ? 100 : 101)).title).not.toContain("Within");
    expect(check("", a.iata, "50").link).toBe(new URL(REG.sources[a.source]!.url).href);
    expect(text("verdictChecks").includes("Onboard use prohibited")).toBe(a.use === "no");
    expect(text("verdictChecks")).toContain(`1 of max ${a.limit ?? 2} (${a.iata})`);
  });
  it("states the counts of the registry", () => {
    for (const [, n] of html.matchAll(/\b(\d+) (?:tracked |recalled )*(?:models|power bank recalls)\b/g)) expect(Number(n)).toBe(REG.models.length);
    for (const [, n] of html.matchAll(/\b(\d+) (?:tracked |operating )*(?:airlines?|carriers)\b/gi)) expect(Number(n)).toBe(REG.airlines.length);
  });
  it("links every notice to a source of the registry and to a tracked model", () => {
    const urls = Object.values(REG.sources).map((s) => s.url);
    const notices = [...document.querySelectorAll("#noticesGrid article")] as { querySelector(q: string): { getAttribute(n: string): string } | null }[];
    expect(notices.length).toBeGreaterThan(0);
    for (const n of notices) {
      expect(urls).toContain(n.querySelector("a")!.getAttribute("href"));
      const model = n.querySelector("[data-test-model]")?.getAttribute("data-test-model");
      if (model) expect(check(model).title).not.toContain("not in");
    }
  });
});