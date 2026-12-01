import { describe, expect, it } from "vitest";
import { dimensionScore } from "./kuntotesti";
import { HK } from "./kotitalouksien-kuntotesti";

describe("kotitalouksien kuntotesti", () => {
  it("every dimension score follows the floor-of-mean rule", () => {
    for (const c of HK.countries) for (const d of Object.keys(HK.dims)) {
      const dim = HK.results[c]![d]!;
      expect(dim.score).toBe(dimensionScore(dim.indicators));
    }
  });
  it("profiles quoted in docs/kotitalouksien-kuntotesti.md", () => {
    const p = (c: string) => ["1", "2", "3", "4", "5", "6"].map((d) => HK.results[c]![d]!.score);
    expect(p("FI")).toEqual([0, 1, 0, 1, 1, 0]);
    expect(p("SE")).toEqual([0, 2, 1, 1, 2, 0]);
    expect(p("DK")).toEqual([1, 1, 1, 1, 1, 2]);
    expect(p("NO")).toEqual([null, null, 0, 1, 1, 2]);
  });
  it("Finland's indicators quoted in the register", () => {
    const fi = HK.results["FI"]!;
    expect(fi["1"]!.indicators["1a"]).toMatchObject({ score: 0, level: 113.18, trend: 8.61, nordicMedian: 162.81, euMedian: 72.44 });
    expect(fi["1"]!.indicators["1b"]).toMatchObject({ level: 2.37, trend: 1.47 });
    expect(fi["2"]!.indicators["2b"]).toMatchObject({ level: 127.92, nordicMedian: 493.38 });
    expect(fi["6"]!.indicators["6a"]).toMatchObject({ score: 0, level: 10.33 });
    expect(fi["6"]!.indicators["6b"]).toMatchObject({ score: 0, level: 2.91, nordicMedian: 8.96, euMedian: 19.52 });
  });
});
