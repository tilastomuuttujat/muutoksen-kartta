import { describe, expect, it } from "vitest";
import { dimensionScore } from "./kuntotesti";
import { SK } from "./siirtyman-kuntotesti";

describe("siirtymän kuntotesti", () => {
  it("every dimension score follows the floor-of-mean rule", () => {
    for (const c of SK.countries) for (const d of Object.keys(SK.dims)) {
      const dim = SK.results[c]![d]!;
      expect(dim.score).toBe(dimensionScore(dim.indicators));
    }
  });
  it("profiles quoted in docs/siirtyman-kuntotesti.md", () => {
    const p = (c: string) => ["1", "2", "3", "4", "5", "6"].map((d) => SK.results[c]![d]!.score);
    expect(p("FI")).toEqual([1, 1, 1, 1, 1, 1]);
    expect(p("SE")).toEqual([1, 0, 1, 2, 1, 1]);
    expect(p("DK")).toEqual([2, 2, 1, 1, 1, 1]);
    expect(p("NO")).toEqual([2, 2, 1, 1, 1, 1]);
  });
  it("Finland's indicators quoted in the register", () => {
    const fi = SK.results["FI"]!;
    expect(fi["1"]!.indicators["1b"]).toMatchObject({ level: 12.6, nordicMedian: 5.77 });
    expect(fi["3"]!.indicators["3a"]).toMatchObject({ level: 11.68, trend: -2.87, nordicMedian: 44.02, euMedian: 10.27 });
    expect(fi["4"]!.indicators["4a"]).toMatchObject({ level: 26.3, trend: 8.03 });
    expect(fi["5"]!.indicators["5a"]).toMatchObject({ score: 2, level: 72.1 });
    expect(fi["6"]!.indicators["6b"]).toMatchObject({ level: 9.63, nordicMedian: 6.67 });
  });
});
