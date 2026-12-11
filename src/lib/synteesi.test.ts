import { describe, expect, it } from "vitest";
import {
  Q1,
  Q4,
  dkLagRows,
  lagRows,
  logPct,
  num,
  pct,
  q1Contrib,
  q1Parts,
  tfrChange,
} from "./synteesi";

describe("/synteesi", () => {
  it("muotoilee suomalaisittain", () => {
    expect(num(-0.25, 2)).toBe("−0,25");
    expect(pct(0.2216)).toBe("22 %");
    expect(logPct(Q1.V1.d_tulo_asukas)).toBe("+12 %");
    expect(logPct(Q1.V1.d_bkt_asukas, 1)).toBe("−1,8 %");
  });
  it("hajotelman osat summautuvat eriytymiseen ja osuudet yhteen", () => {
    const p = q1Parts();
    expect(p.reduce((a, b) => a + b.value, 0)).toBeCloseTo(Q1.V1.eriytyminen_d, 3);
    expect(p.reduce((a, b) => a + b.share, 0)).toBeCloseTo(1, 6);
  });
  it("tulolajit suurimmasta pienimpään, summa = kasvu", () => {
    const c = q1Contrib();
    expect(c.map((x) => x.id)).toEqual(["palkat", "etuudet", "verot", "muu"]);
    expect(c.reduce((a, b) => a + b.value, 0)).toBeCloseTo(Q1.V2.kasvu_suhteessa_2008, 3);
  });
  it("viivekuvaaja: Suomi −3…3, Tanska 0…3, testattu viive on rekisterin valinta", () => {
    expect(lagRows("25_29").map((t) => t.k)).toEqual([-3, -2, -1, 0, 1, 2, 3]);
    expect(dkLagRows("25_29").map((t) => t.k)).toEqual([0, 1, 2, 3]);
    expect(dkLagRows("25_29").find((t) => t.k === 2)!.r).toBe(Q4.V6_tanska.r);
    expect(Q4.tanskan_valinta).toEqual({ ika: "25_29", k: 2 });
  });
  it("tasotaulukko: Suomen lasku suurin", () => {
    const t = tfrChange();
    const drop = (g: string) => {
      const x = t.find((r) => r.geo === g)!;
      return x.from - x.to;
    };
    expect(Math.max(...t.map((r) => r.from - r.to))).toBe(drop("FI"));
    expect(t.filter((r) => r.income == null).map((r) => r.geo)).toEqual(["SE", "NO"]);
  });
  it("kuvaajien sarjat alkavat indeksistä 100 vertailuvuonna", () => {
    const at = (s: number[][], y: number) => s.find(([a]) => a === y)![1];
    for (const k of ["tulo_asukas", "bkt_asukas", "bkt_tyoikainen", "nuoret_25_34"] as const)
      expect(at(Q1.sarjat[k], 2008)).toBeCloseTo(100, 6);
    expect(at(Q4.sarjat.nuorten_tulo.FI, 2010)).toBeCloseTo(100, 6);
  });
});
