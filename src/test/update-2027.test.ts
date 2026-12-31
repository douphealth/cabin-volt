// The release of 31 December 2026: more recalls and airlines, the limit of 2027, links to a result, and texts that do not age.
// @ts-expect-error jsdom ships without types
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { homePage } from "@/home/serve";
import { airlineDescription, airlineTitle, clip, modelTitle } from "@/lib/content";
import { COUNTRIES } from "@/lib/countries";
import { evidenceFor } from "@/lib/evidence";
import { evaluateLookup } from "@/lib/logic";
import { REG } from "@/lib/registry";
import { seoPages } from "@/seo.config";

const open = async (hash = "", scripts = true) => {
  const dom = new JSDOM(homePage(), {
    url: `https://cabinvolt.shop/${hash}`,
    ...(scripts ? { runScripts: "dangerously" } : {}),
    beforeParse(w: { Element: { prototype: { scrollIntoView?: () => void } } }) { w.Element.prototype.scrollIntoView = () => {}; },
  });
  const { document, Event } = dom.window;
  if (scripts) await new Promise((ready) => document.addEventListener("DOMContentLoaded", () => setTimeout(ready)));
  const text = (id: string) => (document.getElementById(id).textContent as string).replace(/\s+/g, " ").trim();
  const set = (id: string, value: string, type = "input") => { const el = document.getElementById(id); el.value = value; el.dispatchEvent(new Event(type, { bubbles: true })); };
  return { dom, document, text, set };
};

describe("homepage checker, odd input", async () => {
  const { text, set, document } = await open();
  const clear = () => document.getElementById("resetCheckerBtn").click();
  it("names the recalled models when only the brand is typed", () => {
    for (const [typed, model] of [["Anker", "A1263"], ["mycharge", "AO10FK"], ["Baseus", "PPCXM06"]] as const) {
      clear();
      set("modelInput", typed);
      expect(text("verdictBadge")).toBe("BRAND WITH RECALLS · MODEL NUMBER NEEDED");
      expect(text("verdictSummary").toUpperCase()).toContain(model);
    }
  });
  it("asks again when a number cannot be right", () => {
    clear(); set("whDirectInput", "20000");
    expect(text("verdictTitle")).toBe("20,000 looks like mAh, not Wh");
    clear(); set("mahInput", "20");
    expect(text("verdictTitle")).toBe("20 mAh cannot be right");
    clear(); set("whDirectInput", "50"); set("mahInput", "26800");
    expect(text("verdictTitle")).toBe("50 Wh and 26,800 mAh do not match");
    clear(); set("whDirectInput", "74"); set("mahInput", "20000");
    expect(text("verdictTitle")).toContain("Within");
  });
  it("gives no green result for an airline alone", () => {
    clear(); set("airlineSelect", "FR", "change");
    expect(text("verdictBadge")).toBe("RULES LOADED · POWER BANK NOT CHECKED YET");
  });
  it("does not say 'do not fly' for a serial number outside the notice, and never clears it", () => {
    clear(); set("modelInput", "BI-B41"); set("serialInput", "999X99");
    expect(text("verdictTitle")).toContain("Confirm your unit first");
    expect(text("verdictSummary")).toContain("official recall page");
  });
  it("applies the India ban to airlines that fly only from India", () => {
    for (const code of ["6E", "AI"]) { clear(); set("modelInput", "MK-PB-04"); set("airlineSelect", code, "change"); expect(text("verdictTitle")).toContain("MK-PB-04"); expect(text("verdictBadge")).toBe("ROUTE RESTRICTION MATCH"); }
  });
});

describe("long lists", () => {
  it("opens the rest of the airlines with one tap, and a search always looks through all", async () => {
    const { document, set } = await open();
    const grid = document.getElementById("airlineGrid"), more = document.getElementById("airlineMoreBtn");
    expect([grid.children.length, grid.classList.contains("is-short"), more.hidden]).toEqual([REG.airlines.length, true, false]);
    set("airlineSearch", "virgin");
    expect([grid.children.length, grid.classList.contains("is-short"), more.hidden]).toEqual([2, false, true]);
    set("airlineSearch", "");
    more.click();
    expect([grid.classList.contains("is-short"), more.hidden]).toEqual([false, true]);
  });
});
describe("link to a result", () => {
  it("opens with the same answer that was copied", async () => {
    const { text, document } = await open("#m=A1263&a=FR&n=2&wh=37&in=1");
    expect(text("verdictTitle")).toContain("Do not fly");
    expect([document.getElementById("modelInput").value, document.getElementById("airlineSelect").value, text("qtyValue"), document.getElementById("whDirectInput").value, document.getElementById("indiaRouteCheck").checked]).toEqual(["A1263", "FR", "2", "37", true]);
  });
  it("ignores nonsense in the link and never runs it", async () => {
    const { text, document } = await open("#m=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&a=ZZZ&n=99&wh=-4&v=abc");
    expect(document.querySelector("img[src='x']")).toBeNull();
    expect([document.getElementById("airlineSelect").value, text("qtyValue"), document.getElementById("whDirectInput").value]).toEqual(["", "5", ""]);
  });
  it("leaves the plain section links alone", async () => {
    expect((await open("#check")).text("verdictTitle")).toBe("Type a model or pick an airline");
  });
});

describe("page without its script", async () => {
  const { document } = await open("", false);
  it("already holds every airline, the notices and the questions", () => {
    const grid = document.getElementById("airlineGrid").textContent;
    for (const a of REG.airlines) expect(grid).toContain(`${a.name} (${a.iata})`);
    expect(document.querySelectorAll("#noticesGrid article")).toHaveLength(REG.updates.length);
    expect(document.querySelectorAll("#faqList .faq-item")).toHaveLength(5);
  });
  it("says the same in the visible questions and in the search data", () => {
    const data = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
    const faq = data["@graph"].find((x: { "@type": string }) => x["@type"] === "FAQPage").mainEntity as { name: string; acceptedAnswer: { text: string } }[];
    const plain = (s: string) => s.replace(/[^a-z0-9]+/gi, " ").trim().toLowerCase();
    const seen = plain(document.getElementById("faqList").textContent);
    for (const q of faq) { expect(seen).toContain(plain(q.name)); expect(seen).toContain(plain(q.acceptedAnswer.text)); }
  });
});

describe("texts that do not age", () => {
  it("puts no year into the title of the homepage and offers no approval over 100 Wh", () => {
    const html = homePage();
    expect(html.match(/<title>(.*?)<\/title>/)![1]).not.toMatch(/20\d\d/);
    expect(html).not.toMatch(/approval (only )?until|for flights until 31 December 2026/i);
    for (const a of REG.airlines) expect(`${airlineTitle(a)} ${a.note}`).not.toMatch(/rules 2026|until 31 December 2026/);
  });
  it("keeps every title and description inside the length a result page shows", () => {
    for (const a of REG.airlines) { expect(airlineTitle(a).length, airlineTitle(a)).toBeLessThanOrEqual(65); expect(airlineDescription(a).length).toBeLessThanOrEqual(160); }
    for (const m of REG.models) { expect(modelTitle(m).length, modelTitle(m)).toBeLessThanOrEqual(65); expect(clip(m.description).length).toBeLessThanOrEqual(160); }
    const titles = [...REG.airlines.map(airlineTitle), ...REG.models.map(modelTitle)];
    expect(new Set(titles).size).toBe(titles.length);
  });
  it("answers the same on any day of 2027", () => {
    for (const day of ["2027-01-01", "2027-08-15", "2028-03-01"]) {
      const now = new Date(`${day}T09:00:00Z`);
      const codes = (wh: string) => evaluateLookup({ airlineId: "easyjet", whInput: wh }, REG, now).reasons.map((r: { code: string }) => r.code);
      expect(evaluateLookup({ airlineId: "easyjet", whInput: "130" }, REG, now).severity).toBe("danger");
      expect(codes("99")).not.toContain("airline-wh-exceeded");
    }
  });
});

describe("new records", () => {
  it("reads the serial patterns of the new recalls", () => {
    for (const m of REG.models.filter((x) => x.scope === "serial-pattern")) {
      expect(m.unitRule, m.id).toBeTruthy();
      expect(() => new RegExp(m.serialPattern!)).not.toThrow();
      expect(evaluateLookup({ modelText: m.model }, REG).severity).not.toBe("info");
    }
  });
  it("sources every national rule and links only to airlines on record", () => {
    for (const c of COUNTRIES) {
      expect(c.sources.length).toBeGreaterThan(0);
      for (const s of c.sources) expect(REG.sources[s] && evidenceFor(s)?.excerpt, s).toBeTruthy();
      for (const id of c.airlines) expect(REG.airlines.some((a) => a.id === id), id).toBe(true);
    }
  });
  it("lists the new pages for search engines", () => {
    const paths = seoPages().map((p) => p.path);
    expect(paths).toEqual(expect.arrayContaining(["/power-bank-rules-2027", "/countries", "/airlines/american", "/models/pblg2w"]));
    expect(new Set(paths).size).toBe(paths.length);
  });
});
