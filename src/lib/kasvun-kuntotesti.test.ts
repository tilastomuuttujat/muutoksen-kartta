import { describe, expect, it } from "vitest";
import { KK } from "./kasvun-kuntotesti";
import { dimensionScore } from "./kuntotesti";

describe("kasvun kuntotesti", () => {
  it("every dimension score follows the floor-of-mean rule", () => {
    for (const c of KK.countries) for (const d of Object.keys(KK.dims)) {
      const dim = KK.results[c]![d]!;
      expect(dim.score).toBe(dimensionScore(dim.indicators));
    }
  });
  it("profiles quoted in docs/kasvun-kuntotesti.md", () => {
    const p = (c: string) => ["1", "2", "3", "4", "5", "6"].map((d) => KK.results[c]![d]!.score);
    expect(p("FI")).toEqual([1, 2, 1, 1, 2, 1]);
    expect(p("SE")).toEqual([1, 1, 1, 1, 2, 1]);
    expect(p("DK")).toEqual([1, 1, 1, 2, 0, 1]);
    expect(p("NO")).toEqual([2, 0, 0, 1, 0, 1]);
  });
  it("Finland's indicators quoted in the register", () => {
    const fi = KK.results["FI"]!;
    expect(fi["1"]!.indicators["1a"]).toMatchObject({ level: 30.07, trend: 5.12, nordicMedian: 37.06 });
    expect(fi["1"]!.indicators["1b"]).toMatchObject({ level: 22.03 });
    expect(fi["5"]!.indicators["5a"]).toMatchObject({ level: 18.76, nordicMedian: 29.45 });
    expect(fi["6"]!.indicators["6a"]).toMatchObject({ score: 2, level: -34.49 });
    expect(fi["6"]!.indicators["6b"]).toMatchObject({ score: 0, level: -16.63, trend: -56.58 });
    expect(KK.results["DK"]!["5"]!.indicators["5a"]).toMatchObject({ score: 0, level: 40.75 });
    expect(KK.context!.values).toMatchObject({ FI: 6.6, SE: 10, DK: 17.1, NO: 9.2 });
  });
});
