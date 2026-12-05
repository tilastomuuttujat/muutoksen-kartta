import { describe, expect, it } from "vitest";
import { cellOf, hitsAt, laneDensity, matrixRows, weight, type Cell } from "./microscope";
import type { ScanSeries } from "./reflections";

const s = (k: string, lane: string, f: string, dup?: string): ScanSeries => ({ k, t: k, lane, y0: 2000, v: [], f, ...(dup ? { dup } : {}) });

describe("mikroskooppi", () => {
  it("lukee solukoodit ja painot", () => {
    const x = s("x", "Julkinen talous", ".0tab");
    expect([1999, 2000, 2001, 2002, 2003, 2004, 2005].map((y) => cellOf(x, y))).toEqual([null, null, 0, 1, 2, 3, null] as Cell[]);
    expect([0, 1, 2, 3].map((c) => weight(c as Cell))).toEqual([0, 1, 1, 2]);
  });
  it("tiheys vaatii vähintään kolme sarjaa ja ohittaa kaksoiskappaleet", () => {
    const rows = laneDensity([s("a", "Julkinen talous", "b0"), s("b", "Julkinen talous", "a0"), s("c", "Julkinen talous", "00"), s("d", "Julkinen talous", "bb", "a")], 2000, 2001);
    const r = rows.find((x) => x.lane === "Julkinen talous")!;
    expect(r.series).toBe(3);
    expect(r.years[0]!.density).toBeCloseTo(3 / 6);
    expect(r.years[1]!.density).toBe(0);
    const two = laneDensity([s("a", "Muut", "b"), s("b", "Muut", "b")], 2000, 2000)[0]!;
    expect(two.years[0]!.density).toBe(0);
  });
  it("matriisi ja linssi ohittavat kaksoiskappaleet", () => {
    const data = [s("a", "Muut", "a"), s("b", "Talous ja rahoitus", "0"), s("c", "Muut", "a", "a")];
    expect(matrixRows(data).map((r) => r.k)).toEqual(["b", "a"]);
    expect(hitsAt(data, 2000).map((h) => h.s.k)).toEqual(["a"]);
  });
});
