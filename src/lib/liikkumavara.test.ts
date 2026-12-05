import { describe, expect, it } from "vitest";
import {
  ALL, BASIC, FULL_FIRST, FULL_LAST, FULL_REAL_CHANGE, MEASURED, OVER_BASE, OWNERS, PERUSOSA, Q1, Q3, Q5, QUINTILES, RENTERS, SOCIO, YEAR, curve, shockShare,
} from "./liikkumavara";

// Artikkelin (/liikkumavara) ja Facebook-kuvan (public/kuvat/liikkumavara-facebook.png) luvut.
describe("Liikkumavara: artikkelin luvut", () => {
  it("tuloviidennekset 2024, €/kk", () => {
    expect(YEAR).toBe(2024);
    expect(QUINTILES.map((q) => [q.income, q.housing, q.after])).toEqual([[1270, 471, 799], [1953, 475, 1478], [2492, 464, 2028], [3131, 511, 2620], [5049, 550, 4499]]);
    expect([Q1.over40, Q3.over40, Q5.over40]).toEqual([14.8, 1.7, 0.3]);
    expect(ALL.after).toBe(2125);
    // otsikko "lähes saman verran": asumiskustannusten ero viidennesten välillä alle 100 €
    const h = QUINTILES.map((q) => q.housing);
    expect(Math.max(...h) - Math.min(...h)).toBeLessThan(100);
  });
  it("vuokralla asuvat pienituloiset ja perusosa (kuvan luvut)", () => {
    expect(RENTERS).toMatchObject({ persons: 545300, income: 1113, housing: 521, after: 592 });
    expect(PERUSOSA).toBe(579);
    expect(OVER_BASE).toBe(13);
    expect(OWNERS.after).toBe(903);
    expect(MEASURED.find((m) => m.id === "yksinhuoltaja-vuokra")!.after).toBe(1212);
  });
  it("yllätysmeno", () => {
    expect(Math.round(shockShare(100, PERUSOSA))).toBe(17);
    expect(Math.round(shockShare(100, Q5.after))).toBe(2);
    expect(Math.round(shockShare(100, Q1.after))).toBe(13);
  });
  it("käyrä kulkee viidennesten kautta", () => {
    for (const q of QUINTILES) expect(curve(q.income)).toBeCloseTo(q.after, 6);
    expect(SOCIO.find((s) => s.label === "Työttömät")!.income).toBe(1361);
  });
  it("perusturvan varassa", () => {
    expect(FULL_LAST).toMatchObject({ year: 2024, persons: 248944, income: 1150, real: 1150 });
    expect(FULL_FIRST).toMatchObject({ year: 2010, real: 1483 });
    expect(Math.round(FULL_REAL_CHANGE)).toBe(-22);
    expect(BASIC.long.at(-1)!.persons).toBe(99215);
  });
});
