import { describe, expect, it } from "vitest";
import { COLOUR, REFORMS, TARGET, count, verdict } from "./uudistukset";

describe("uudistusten jälki", () => {
  it("nine reforms with the H96b verdicts", () => {
    expect(REFORMS).toHaveLength(9);
    expect(REFORMS.filter((r) => verdict(r) === "vaikutti").map((r) => r.id)).toEqual(["R2", "R3", "R7"]);
    expect([count("vaikutti"), count("väärä suunta"), count("ei erotu")]).toEqual([3, 4, 2]);
  });
  it("every reform has a gap series covering its year and a target class", () => {
    for (const r of REFORMS) {
      expect(r.gap.some(([y]) => y === r.year)).toBe(true);
      expect(TARGET[r.id]).toBeDefined();
    }
  });
  it("colour comparison shares", () => {
    expect([COLOUR.shareReforms, COLOUR.shareColour]).toEqual([0.33, 0.13]);
  });
});
