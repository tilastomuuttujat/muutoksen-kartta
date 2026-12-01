import { describe, expect, it } from "vitest";
import { dimensionScore } from "./kuntotesti";
import { UK } from "./uudistuvuuden-kuntotesti";

describe("uudistuvuuden kuntotesti", () => {
  it("every dimension score follows the floor-of-mean rule", () => {
    for (const c of UK.countries) for (const d of Object.keys(UK.dims)) {
      const dim = UK.results[c]![d]!;
      expect(dim.score).toBe(dimensionScore(dim.indicators));
    }
  });
  it("profiles quoted in docs/uudistuvuuden-kuntotesti.md", () => {
    const p = (c: string) => ["1", "2", "3", "4", "5", "6"].map((d) => UK.results[c]![d]!.score);
    expect(p("FI")).toEqual([1, 1, 1, 2, 1, 1]);
    expect(p("SE")).toEqual([1, 1, 2, 1, 2, 2]);
    expect(p("DK")).toEqual([1, 1, 1, 1, 1, 2]);
    expect(p("NO")).toEqual([1, 1, 1, 1, 1, 1]);
  });
  it("Finland's indicators quoted in the register", () => {
    const fi = UK.results["FI"]!;
    expect(fi["1"]!.indicators["1a"]).toMatchObject({ level: 39.67, trend: -0.33, nordicMedian: 53.63, euMedian: 44.57 });
    expect(fi["1"]!.indicators["1b"]).toMatchObject({ score: 2, level: 29.4 });
    expect(fi["3"]!.indicators["3a"]).toMatchObject({ score: 2, level: 3.03, trend: -0.41 });
    expect(fi["4"]!.indicators["4a"]).toMatchObject({ score: 2, level: 7.67 });
    expect(fi["4"]!.indicators["4b"]).toMatchObject({ score: 2, level: 31.09 });
    expect(fi["6"]!.indicators["6a"]).toMatchObject({ score: 1, level: 4, nordicMedian: 8.88, euMedian: 14.08 });
  });
});
