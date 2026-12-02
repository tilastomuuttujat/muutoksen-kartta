import { describe, expect, it } from "vitest";
import { CLOSE, FOREST, H93_COUNTRIES, H95, H97, H98, H99, PENSIONS, REFORM_HITS, REFORM_SHARE, REFORM_WRONG, ROWS, nf } from "./vari-vai-valine";

describe("Väri vai väline: artikkelin luvut", () => {
  it("väri ei näy", () => {
    expect(H93_COUNTRIES).toBe(36);
    expect(FOREST).toHaveLength(8);
    expect(FOREST.every((r) => r.ci[0] <= 0 && r.ci[1] >= 0)).toBe(true);
    expect(FOREST[0]!.countries).toBe(35);
    expect(H99).toMatchObject({ countries: 25, anyCiExcl0: false, clearEcon: 0, clearGeneral: 0 });
    expect(H95).toEqual({ rho: -0.09, series: 64 });
  });
  it("tiukat vaalit", () => {
    expect(CLOSE).toMatchObject({ n: 111, firstStage: 0.56, firstStageCi: [-0.52, 1.52] });
    expect(CLOSE.firstStageCi[0] < 0 && CLOSE.firstStageCi[1] > 0).toBe(true);
    expect(CLOSE.unemp.q).toBeGreaterThan(0.1);
    expect(CLOSE.emp.q).toBeGreaterThan(0.1);
  });
  it("uudistukset", () => {
    expect(REFORM_HITS.map((r) => r.id)).toEqual(["R2", "R3", "R7"]);
    expect(REFORM_WRONG).toHaveLength(4);
    expect(REFORM_SHARE).toMatchObject({ reforms: 0.33, colour: 0.13 });
    expect(H97).toMatchObject({ hitsMoney: 1, hitsServices: 0, computableServices: 1, hitsServicesSensitivity: 2 });
    expect(nf(Math.abs(H98.ptr.beta10))).toBe("6,5");
    expect(H98.ptr.p).toBe(0.001);
    expect(nf(H98.nrr.beta10, 1, true)).toBe("+1,3");
  });
  it("eläkkeet", () => {
    expect(PENSIONS).toEqual({ from: 8.3, to: 14.7, levelShare: 72 });
  });
  it("tulostaulun tilat", () => {
    expect(Object.fromEntries(ROWS.map((r) => [r.h, r.status]))).toEqual({
      h93: "oletus", h94: "kumottu", h99: "kumottu", h95: "kumottu", h96: "tuettu", h96b: "ehdokas", h97: "oletus", h98: "ehdokas",
    });
  });
});
