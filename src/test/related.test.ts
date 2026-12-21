import { describe, expect, it } from "vitest";
import { REG } from "@/lib/registry";
import { moreAirlines, relatedModels } from "@/lib/related";

const minInbound = (ids: string[], out: (id: string) => string[]) => {
  const n = new Map(ids.map((id) => [id, 0]));
  for (const id of ids) { const l = out(id); expect(l).not.toContain(id); expect(new Set(l).size).toBe(l.length); for (const t of l) n.set(t, n.get(t)! + 1); }
  return Math.min(...n.values());
};
describe("related pages", () => {
  it("links every airline from six other airline pages", () => expect(minInbound(REG.airlines.map((a) => a.id), (id) => moreAirlines(id).map((a) => a.id))).toBe(6));
  it("links every model from at least three other model pages", () => expect(minInbound(REG.models.map((m) => m.id), (id) => relatedModels(id).map((m) => m.id))).toBeGreaterThanOrEqual(3));
});
