import { REG } from "@/lib/registry";

/** The next n items after index i, wrapping round, so every item in the list is linked from n others. */
export const ring = <T,>(list: T[], i: number, n: number): T[] =>
  Array.from({ length: Math.max(0, Math.min(n, list.length - 1)) }, (_, k) => list[(i + k + 1) % list.length] as T);

export const moreAirlines = (id: string, n = 6) => ring(REG.airlines, REG.airlines.findIndex((a) => a.id === id), n);

/** Other notices for the same brand, topped up with the next models in the register (always at least three of those). */
export function relatedModels(id: string, n = 6) {
  const i = REG.models.findIndex((m) => m.id === id), brand = REG.models[i]?.brand;
  const same = REG.models.filter((m) => m.id !== id && m.brand === brand);
  const rest = ring(REG.models, i, REG.models.length).filter((m) => m.brand !== brand);
  return [...same, ...rest.slice(0, Math.max(3, n - same.length))];
}
