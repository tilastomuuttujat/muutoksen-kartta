import { describe, expect, it } from "vitest";
import { ABROAD_1960_79, INTERNAL_PEAK, MIGRATION, OUT_PEAK, RATIO, STATIONS, URBAN, nodeTitle, swap, transition, EXAMPLE, internalRate } from "./varaa-lahtea";

describe("Kenellä on varaa lähteä: artikkelin luvut", () => {
  it("muuttoliike 1945–", () => {
    expect(MIGRATION[0]!.year).toBe(1945);
    expect(ABROAD_1960_79).toEqual({ out: 412953, in: 199593, net: 213360 });
    // Artikkelin Ruotsi-luvut mahtuvat kaikkien maiden lukuihin.
    expect(ABROAD_1960_79.out).toBeGreaterThan(320000);
    expect(ABROAD_1960_79.net).toBeGreaterThan(180000);
    expect(OUT_PEAK).toMatchObject({ year: 1969, out: 54107 });
    expect(INTERNAL_PEAK.year).toBe(1974);
    expect(Math.round(internalRate(INTERNAL_PEAK))).toBe(59);
  });
  it("kaupungistumisen lukko (docs/lukot.md)", () => {
    expect(URBAN).toMatchObject({ lockStart: 1967, years: 58, placeboMax: 3 });
    expect(URBAN.last.year).toBe(2024);
    expect(URBAN.last.fi).toBeLessThan(URBAN.last.lo);
  });
  it("asuntojen hintaero kasvoi", () => {
    expect(RATIO.from).toBe(2006);
    expect(RATIO.to).toBe(2025);
    expect(RATIO.first).toBeCloseTo(4.6, 1);
    expect(RATIO.last).toBeCloseTo(8.24, 1);
    expect(swap("Kemijärvi", "Helsinki", 70)!.m2).toBeCloseTo(70 * 605 / 4983, 6);
    expect(swap("Helsinki", "Helsinki", 50)!.m2).toBe(50);
  });
  it("siirtymälaskuri", () => {
    const r = transition(EXAMPLE);
    expect(r.cost).toBe(600 + 1600 + 600 + 800 + 500);
    expect(r.gap).toBe(1500 - 4100);
  });
  it("aikajanan ilmiöt löytyvät kartalta", () => {
    for (const s of STATIONS) for (const n of s.nodes) expect(nodeTitle(n), n).toBeTruthy();
  });
});
