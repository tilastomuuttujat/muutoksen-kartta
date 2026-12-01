import { describe, expect, it } from "vitest";
import { dimensionScore } from "./kuntotesti";
import { PK } from "./vaeston-kuntotesti";

describe("väestön kestävyyden kuntotesti", () => {
  it("every dimension score follows the floor-of-mean rule", () => {
    for (const c of PK.countries) for (const d of Object.keys(PK.dims)) {
      const dim = PK.results[c]![d]!;
      expect(dim.score).toBe(dimensionScore(dim.indicators));
    }
  });
  it("profiles quoted in docs/vaeston-kuntotesti.md", () => {
    const p = (c: string) => ["1", "2", "3", "4", "5", "6"].map((d) => PK.results[c]![d]!.score);
    expect(p("FI")).toEqual([0, 1, 2, 1, 1, 0]);
    expect(p("SE")).toEqual([1, 2, 0, 1, 1, 0]);
    expect(p("DK")).toEqual([1, 1, 1, 1, 1, 0]);
    expect(p("NO")).toEqual([1, 2, 2, 1, 1, null]);
  });
  it("Finland's indicators quoted in the register", () => {
    const fi = PK.results["FI"]!;
    expect(fi["1"]!.indicators["1a"]).toMatchObject({ level: 1.28, trend: -0.48, nordicMedian: 1.47 });
    expect(fi["1"]!.indicators["1b"]).toMatchObject({ score: 0, level: -3.03 });
    expect(fi["3"]!.indicators["3a"]).toMatchObject({ score: 2, level: 8.27 });
    expect(fi["4"]!.indicators["4a"]).toMatchObject({ level: 57.43, nordicMedian: 65.73 });
    expect(fi["6"]!.indicators["6a"]).toMatchObject({ score: 0, level: 38.48, years: [2014, 2023] });
  });
});
