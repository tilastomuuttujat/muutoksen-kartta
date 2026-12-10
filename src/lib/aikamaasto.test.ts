import { describe, expect, it } from "vitest";
import { loadMurrosData } from "./murros-data";
import { ALL, cellOf } from "./microscope";
import { buildMaasto } from "./maasto";
import { LANES } from "./system-map";
import { MIN_CHANGES, bandShade, buildAikamaasto, levelOfRowPx, pillarYears, robustScale, yearChanges } from "./aikamaasto";

const data = loadMurrosData();
const a = buildAikamaasto(data.nodes, ALL);
const m = buildMaasto(data.nodes, ALL);

describe("aikamaasto", () => {
  it("muutos on suhteellinen positiiviselle sarjalle ja erotus muuten, vain peräkkäisille vuosille", () => {
    expect(yearChanges(2000, [100, 110, null, 121])).toEqual([{ year: 2001, c: expect.closeTo(0.1, 9) }]);
    expect(yearChanges(2000, [-1, 2, 4])).toEqual([{ year: 2001, c: 3 }, { year: 2002, c: 2 }]);
  });
  it("mittakaava on mediaani ja kvartiiliväli/1,349 ja vaatii vähintään 15 muutosta", () => {
    expect(robustScale(Array.from({ length: MIN_CHANGES - 1 }, (_, i) => i))).toBeNull();
    const cs = Array.from({ length: 21 }, (_, i) => i); // 0..20
    const r = robustScale(cs)!;
    expect(r.med).toBe(10);
    expect(r.sc).toBeCloseTo(10 / 1.349, 9);
    expect(robustScale(Array(20).fill(1))).toBeNull();
  });
  it("rivit ja luokittelu tulevat suoraan /maasto-sivulta samassa järjestyksessä", () => {
    const rows = m.rows.filter((r) => r.series).map((r) => r.series!.t);
    expect(a.series.length + a.skipped).toBe(rows.length);
    expect(a.series.map((s) => s.t)).toEqual(rows.filter((t) => a.series.some((s) => s.t === t)));
    expect(a.series.length).toBeGreaterThan(350);
    expect(a.areaBands.map((b) => b.area)).toEqual([...new Set(a.series.map((s) => s.a))]);
    expect(a.areaBands.length).toBeLessThanOrEqual(LANES.length);
  });
  it("merkinnät ovat skannerin omia eikä sivu määrittele poikkeamaa uudelleen", () => {
    const byTitle = new Map(m.rows.filter((r) => r.series).map((r) => [r.series!.t, r.series!]));
    for (const p of a.points.filter((_, i) => i % 37 === 0)) expect(p.f).toBe(cellOf(byTitle.get(a.series[p.s]!.t)!, p.year) ?? 0);
  });
  it("kaistan ruudut summautuvat tilastojen havainnoista", () => {
    for (const b of a.areaBands) {
      const n = [...b.years.values()].reduce((x, e) => x + e.n, 0);
      expect(n).toBe(b.series.reduce((x, s) => x + a.bySeries[s]!.size, 0));
    }
    const total = [...a.perYear.values()].reduce((x, y) => x + y, 0);
    expect(total).toBe(a.points.length);
  });
  it("sävy ja taso noudattavat lukittuja rajoja", () => {
    expect(bandShade({ n: 10, fl: 0, dn: 0 })).toBeNull();
    expect(bandShade({ n: 10, fl: 5, dn: 3 })).toEqual({ t: 1, down: true });
    expect(bandShade({ n: 10, fl: 4, dn: 1 })!.down).toBe(false);
    expect([levelOfRowPx(1), levelOfRowPx(3), levelOfRowPx(10)]).toEqual(["alueet", "alateemat", "tilastot"]);
  });
  it("tunnetut kriisivuodet erottuvat osuuspalkissa", () => {
    const p = pillarYears(a);
    for (const y of [1918, 1991]) expect(p).toContain(y);
  });
});
