// The homepage must not wait for other people's servers, and no page may show an unchecked limit as checked.
// @ts-expect-error jsdom ships without types
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import design from "../../design/home.html?raw";
import shapes from "../../design/icons.json";
import licence from "../../public/licenses/lucide.txt?raw";
// @ts-expect-error plain script without types
import { finishPage } from "../../scripts/home-page-parts.mjs";
import { homePage } from "@/home/serve";
import { airlineAnswer, airlineFaq, verified, whVerdict } from "@/lib/content";
import { evidenceAudit, evidenceFor, longDate } from "@/lib/evidence";
import { evaluateLookup } from "@/lib/logic";
import { REG, type Airline } from "@/lib/registry";

const html = homePage();
const { document, Event } = new JSDOM(html, { runScripts: "dangerously", url: "https://cabinvolt.shop/" }).window;
const airline = (id: string) => REG.airlines.find((a) => a.id === id)!;
const verdict = (code: string, wh: string) => {
  for (const [id, value, type] of [["airlineSelect", code, "change"], ["whDirectInput", wh, "input"]]) {
    const el = document.getElementById(id);
    el.value = value;
    el.dispatchEvent(new Event(type, { bubbles: true }));
  }
  return ["verdictBadge", "verdictTitle", "verdictSummary", "verdictSourceText"].map((id) => document.getElementById(id).textContent as string);
};

describe("homepage without outside servers", () => {
  it("loads no script from another site and no stylesheet that holds back the page", () => {
    expect([...document.querySelectorAll("script[src]")]).toHaveLength(0);
    for (const link of document.querySelectorAll('head > link[rel="stylesheet"]')) {
      const outside = /^https?:/.test(link.getAttribute("href"));
      expect(outside ? link.getAttribute("media") : "own").toBe(outside ? "print" : "own");
    }
    expect(html).not.toContain("unpkg.com");
  });
  it("carries every icon of the design in the page, hidden from screen readers", () => {
    const wanted = [...design.matchAll(/data-lucide="([^"]+)"/g)].map((m) => m[1]!);
    expect(new Set(wanted)).toEqual(new Set(Object.keys(shapes)));
    expect(html).not.toContain("data-lucide");
    for (const name of new Set(wanted)) {
      const found = [...document.querySelectorAll(`svg.lucide-${name}`)] as { innerHTML: string; getAttribute(n: string): string }[];
      expect(found.length, name).toBeGreaterThan(0);
      for (const svg of found) expect([svg.getAttribute("aria-hidden"), svg.innerHTML.length > 10]).toEqual(["true", true]);
    }
  });
  it("keeps the icon that the script turns, and fails on an icon without a shape", () => {
    expect(document.getElementById("advancedChevron").tagName.toLowerCase()).toBe("svg");
    expect(() => finishPage('<i data-lucide="no-such-icon"></i>', shapes)).toThrow("no-such-icon");
  });
  it("keeps the licence notice of the icons", () => {
    expect(licence).toContain("Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT).");
    expect(licence).toContain("Permission to use, copy, modify, and/or distribute this software");
    expect(html).toContain("/licenses/lucide.txt");
  });
  it("takes its counts and dates from the registry", () => {
    expect(html).not.toMatch(/\{\{\w+\}\}/);
    expect(html).toContain(`Dataset snapshot ${REG.provenance.snapshotAsOf} · ${REG.models.length} models · ${REG.airlines.length} airlines · ${Object.keys(REG.sources).length} sources`);
  });
});

describe("check date of every airline", () => {
  it.each(REG.airlines.map((a) => [a.name, a] as const))("shows the real one for %s", (_, a) => {
    const record = evidenceFor(a.source)!;
    expect(a.check.label).toContain(longDate(record.checkedAt));
    expect(a.check.state === "checked").toBe(record.status === "reviewed" && a.limit != null && a.maxWh != null);
    expect(verified(a)).toBe(a.check.state === "checked");
    const card = document.querySelector(`[data-select-airline="${a.iata}"]`).textContent as string;
    expect(card).toContain(a.check.label);
    if (record.notReadAgain) expect(record.checkedAt < evidenceAudit.checkedAt).toBe(true);
  });
  it.each(REG.airlines.filter((a) => a.check.state !== "checked").map((a) => [a.name, a] as const))("never presents the limits of %s as checked", (_, a) => {
    const [badge, title, , source] = verdict(a.iata, "50");
    expect(badge).toBe("AIRLINE LIMITS NOT CHECKED");
    expect(title).toBe(`Ask ${a.name}: we have not checked its limits`);
    expect(source).toContain("Limits not checked");
    expect(airlineAnswer(a)).toMatch(/^(Not confirmed|We have not verified)/);
    expect(airlineFaq(a)[0]!.a).toContain("not verified");
    expect(whVerdict(a, 74)).toBe("Check airline");
    const codes = evaluateLookup({ airlineId: a.id, whInput: "50" }, REG, new Date(`${REG.edition}T00:00:00Z`)).reasons.map((r: { code: string }) => r.code);
    expect(codes).toContain("airline-not-checked");
  });
  it("lets an old airline check go stale even after a new release", () => {
    const stale = (id: string) => evaluateLookup({ airlineId: id, whInput: "50" }, REG, new Date("2026-12-26T00:00:00Z")).reasons.some((r: { code: string }) => r.code === "snapshot-stale");
    expect([stale("lufthansa"), stale("scoot")]).toEqual([true, false]);
  });
});

describe("rules read on 25 December 2026", () => {
  it("gives the Qantas limit as its page states it for 2027", () => {
    const q = airline("qantas");
    expect([q.limit, q.maxWh, q.large]).toEqual([2, 100, "no"]);
    expect(verdict("QF", "130")[1]).toContain("over the limit");
  });
  it.each(["airseoul", "skyangkor"])("does not clear 130 Wh on %s before 2027", (id) => {
    const r = evaluateLookup({ airlineId: id, whInput: "130", flightDate: "2026-12-29" }, REG, new Date("2026-12-25T00:00:00Z"));
    expect(r.reasons.some((x: { code: string }) => x.code === "over100-airline-unknown")).toBe(true);
    expect(r.severity).not.toBe("info");
  });
  it("links the recall ban to the recall notice and the limits to the page with the limits", () => {
    for (const id of ["airseoul", "skyangkor"]) {
      const r = evaluateLookup({ airlineId: id, modelText: "PBP-100", whInput: "50" }, REG, new Date("2026-12-25T00:00:00Z"));
      const by = (code: string) => r.reasons.find((x: { code: string }) => x.code === code)?.sourceKeys;
      expect(by("airline-model-ban")).toEqual([id]);
      expect(by("wh-within-stated-limit")).toEqual([airline(id).source]);
    }
  });
  it("knows every model number of the HALO recall", () => {
    for (const n of ["0060", "0061", "0062", "0063", "0064", "0085", "0086", "0087"]) {
      expect(evaluateLookup({ modelText: `HAL-PBK-${n}` }, REG).code).toBe("recall-all");
    }
  });
  it("resolves every recall source of an airline", () => {
    for (const a of REG.airlines as Airline[]) if (a.recallSource) expect(REG.sources[a.recallSource]).toBeDefined();
  });
});

describe("rules read on 1 January 2027", () => {
  it.each([["singapore", "SQ", "no"], ["vueling", "VY", "no"], ["indigo", "6E", "ask"]])("gives the limits of %s as its own page states them", (id, code, large) => {
    const a = airline(id);
    expect([a.limit, a.maxWh, a.large, a.use, a.recharge, a.check.label]).toEqual([2, 100, large, "no", "no", "Checked 1 January 2027"]);
    expect(verdict(code, "130")[1]).toContain("over the limit");
    expect(verdict(code, "74")[0]).not.toBe("AIRLINE LIMITS NOT CHECKED");
  });
  it("does not clear 130 Wh on IndiGo, whose page describes no approval", () => {
    const r = evaluateLookup({ airlineId: "indigo", whInput: "130", flightDate: "2026-12-31" }, REG, new Date("2026-12-31T00:00:00Z"));
    expect(r.reasons.some((x: { code: string }) => x.code === "over100-airline-unknown")).toBe(true);
    expect(r.severity).not.toBe("info");
  });
  it("gives no retrieval hash to a page that was opened in a browser", () => {
    for (const id of ["klm", "indigo", "emirates", "ba"]) {
      const record = evidenceFor(airline(id).source)!;
      expect([record.checkedAt, record.note.includes("Opened in a browser"), "retrievalSha256" in record], id).toEqual(["2027-01-01", true, false]);
    }
  });
  it("keeps the old date where the page could not be read", () => {
    const kept = evidenceAudit.records.filter((x) => x.notReadAgain);
    expect(kept.map((x) => x.id).sort()).toEqual(["aegean", "korean26", "lufthansa26", "qatar", "wizz26"]);
    for (const x of kept) expect(x.checkedAt, x.id).toBe("2026-11-17");
  });
});
