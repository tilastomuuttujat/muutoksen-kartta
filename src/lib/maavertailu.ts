// Maavertailu: lukijaystävällinen näkymä kuuden kuntotestin tuloksiin. Ei kokonaispistettä eikä summia testien yli.
import type { Score } from "./kuntotesti";
import { COUNTRIES, TESTS, type Test } from "./kuntotestit";

export type DimRef = { test: Test; dim: string; name: string; question: string };
export type DuelRow = DimRef & { a: Score | null; b: Score | null; side: "a" | "b" | "tasan" | "ei vertailua" };

function each(fn: (r: DimRef) => void) {
  for (const t of TESTS) for (const [d, m] of Object.entries(t.data.dims)) fn({ test: t, dim: d, name: m.name, question: m.question });
}
const sc = (t: Test, c: string, d: string): Score | null => t.data.results[c]?.[d]?.score ?? null;

/** Kohdat, joissa maa on ainoa neljästä annetulla tuloksella (ainoa kunnossa = erottuva vahvuus, ainoa heikko = erottuva varoitus). */
export function onlyOne(country: string, score: Score): DimRef[] {
  const out: DimRef[] = [];
  each((r) => {
    if (sc(r.test, country, r.dim) !== score) return;
    if (COUNTRIES.every((c) => c === country || sc(r.test, c, r.dim) !== score)) out.push(r);
  });
  return out;
}

/** Kahden maan kohta kohdalta: kumman tulos on parempi. */
export function duel(a: string, b: string): DuelRow[] {
  const out: DuelRow[] = [];
  each((r) => {
    const x = sc(r.test, a, r.dim), y = sc(r.test, b, r.dim);
    const side = x === null || y === null ? "ei vertailua" : x > y ? "a" : x < y ? "b" : "tasan";
    out.push({ ...r, a: x, b: y, side });
  });
  return out;
}

/** Yhden testin sisäinen kallistuma: montako kohtaa kallistuu kummallekin. Ei lasketa testien yli. */
export function tilt(rows: DuelRow[], testKey: string) {
  const r = rows.filter((x) => x.test.key === testKey);
  return { a: r.filter((x) => x.side === "a").length, b: r.filter((x) => x.side === "b").length, tasan: r.filter((x) => x.side === "tasan").length };
}
