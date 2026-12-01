import { describe, expect, it } from "vitest";
import { VK, dimensionScore } from "./velan-kuntotesti";

describe("velan kuntotesti", () => {
  it("every dimension score follows the floor-of-mean rule", () => {
    for (const c of VK.countries) for (const d of Object.keys(VK.dims)) {
      const dim = VK.results[c]![d]!;
      expect(dim.score).toBe(dimensionScore(dim.indicators));
    }
  });
  it("Finland's numbers quoted in docs/velan-kuntotesti.md", () => {
    const fi = VK.results["FI"]!;
    expect(["1", "2", "3", "4", "5", "6"].map((d) => fi[d]!.score)).toEqual([0, 1, 0, 0, 1, 1]);
    expect(fi["1"]!.indicators["1a"]).toMatchObject({ level: 68.7, trend: 13.7, nordicMedian: 21.4, euMedian: 54.7 });
    expect(fi["4"]!.indicators["4a"]).toMatchObject({ score: 0, level: 3.78, trend: 2.63, nordicMedian: 1.78 });
    expect(fi["5"]!.indicators["5a"]).toMatchObject({ level: 16.99, trend: -8.78 });
    expect(fi["6"]!.indicators["6b"]).toMatchObject({ score: 0, level: 56.29, trend: 7.33 });
  });
  it("Sweden and Denmark profiles", () => {
    expect(["1", "2", "3", "4", "5", "6"].map((d) => VK.results["SE"]![d]!.score)).toEqual([2, 1, 2, 1, 2, 1]);
    expect(["1", "2", "3", "4", "5", "6"].map((d) => VK.results["DK"]![d]!.score)).toEqual([2, 2, 0, 1, 1, 1]);
  });
});
