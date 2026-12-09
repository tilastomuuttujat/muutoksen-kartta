import { describe, expect, it } from "vitest";
import { loadMurrosData } from "./murros-data";
import { ALL, uniqueOnly, cellOf } from "./microscope";
import { isScenario } from "./history-atlas";
import { LANES, laneOf } from "./system-map";
import {
  MAASTO_H, MAASTO_TOP, SUBTHEMES, buildMaasto, fitBand, levelOf, maastoClusters, rowAt, subthemeOfNode, subthemeOfSeries,
} from "./maasto";

const data = loadMurrosData();
const m = buildMaasto(data.nodes, ALL);

describe("maasto", () => {
  it("pystysuunta jakautuu satoihin riveihin, jotka etenevät alueittain ylhäältä alas", () => {
    expect(m.rows.length).toBeGreaterThan(300);
    m.rows.slice(1).forEach((r, i) => {
      const prev = m.rows[i];
      expect(r.y).toBeGreaterThan(prev?.y ?? 0);
      expect(r.area).toBeGreaterThanOrEqual(prev?.area ?? 0);
    });
    expect(m.rows[0]?.y).toBeGreaterThan(MAASTO_TOP);
    expect(m.rows.at(-1)?.y).toBeLessThan(MAASTO_H);
    expect(m.areas).toHaveLength(LANES.length);
  });
  it("jokainen ilmiö on oman alueensa alateemassa ja jokaisella alueella on alateemoja", () => {
    for (const n of data.nodes) expect(subthemeOfNode(n).area).toBe(laneOf(n.domains));
    LANES.forEach((_, area) => expect(SUBTHEMES.some((s) => s.area === area)).toBe(true));
    expect(new Set(SUBTHEMES.map((s) => s.id)).size).toBe(SUBTHEMES.length);
  });
  it("jokainen ainutkertainen sarja on täsmälleen yhdellä rivillä tai jätetty luokittelemattomana pois", () => {
    const own = uniqueOnly(ALL);
    const onRows = m.rows.filter((r) => r.series);
    expect(new Set(onRows.map((r) => r.series?.k)).size).toBe(onRows.length);
    expect(onRows.length + m.dropped).toBe(own.length);
    expect(own.filter((s) => s.lane !== "Muut" && !subthemeOfSeries(s))).toEqual([]);
    expect(onRows.some((r) => r.series?.dup)).toBe(false);
  });
  it("rivin merkit ovat vain sarjan omia poikkeamia ja käänteitä", () => {
    for (const r of m.rows) {
      const s = r.series;
      if (!s) { expect(r.hits).toEqual([]); continue; }
      for (const h of r.hits) expect(cellOf(s, h.year)).toBeGreaterThan(0);
    }
  });
  it("ryppäät säilyttävät kaikki ilmiöt, eivätkä yhdistä alueita tai skenaarioita historiaan", () => {
    for (const k of [1, 1.9, 2, 4, 5.9, 6, 16]) {
      const cs = maastoClusters(m.points, k);
      expect(cs.reduce((n, c) => n + c.points.length, 0)).toBe(m.points.length);
      for (const c of cs) {
        expect(new Set(c.points.map((p) => p.area)).size).toBe(1);
        expect(new Set(c.points.map((p) => isScenario(p.node))).size).toBe(1);
      }
    }
    expect(maastoClusters(m.points, 1).length).toBeLessThan(m.points.length / 2);
    expect(maastoClusters(m.points, 6).length).toBe(m.points.length);
  });
  it("taso vaihtuu mittakaavan mukaan ja kaistale mahtuu näkyviin", () => {
    expect([levelOf(1), levelOf(2), levelOf(6)]).toEqual(["alueet", "alateemat", "rivit"]);
    for (const b of [...m.areas, ...m.subs]) {
      const f = fitBand(b);
      expect((b.y1 - b.y0) * f.k).toBeLessThanOrEqual(MAASTO_H);
      expect(f.k).toBeGreaterThanOrEqual(1);
    }
    const r = m.rows[10];
    expect(r && rowAt(m, r.y)?.index).toBe(10);
  });
});
