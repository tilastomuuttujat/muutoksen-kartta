import { describe, expect, it } from "vitest";
import raw from "@/data/pitka-erkaantuminen.json";

// Rekisteröinti ja tulokset: docs/pitka-erkaantuminen.md. Laskenta: scripts/gmd-pohjoismaat/pitka-erkaantuminen.py.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const r = raw as any;
const p = r.paa;

describe("pitkä erkaantuminen: dokumentissa lainatut luvut", () => {
  it("E1: 2008–2024 on rauhan ajan 16 vuoden jaksoista toiseksi heikoin, luokka ei ratkea", () => {
    expect(p.E1.W).toBeCloseTo(-0.1457, 3);
    expect(p.E1.n).toBe(85);
    expect(p.E1.sijoitus).toBe(2);
    expect(p.E1.pienimmat[0]).toEqual({ alku: 1876, W: expect.closeTo(-0.1516, 3) });
    expect(p.E1.p10).toBeCloseTo(-0.0696, 3);
    expect(p.E1.luokka).toBe("ei ratkea");
    expect(p.omaKasvu_2008_2024.FIN).toBeCloseTo(-0.0283, 3);
    expect(p.omaKasvu_2008_2024.SWE).toBeCloseTo(0.1089, 3);
    expect(p.omaKasvu_2008_2024.DNK).toBeCloseTo(0.126, 3);
    expect(p.E1_10v.sijoitus).toBe(13);
  });

  it("E2: Suomen palautusosuuden mediaani on pienempi, mutta ero ei ole merkitsevä", () => {
    expect([p.E2.nFI, p.E2.nMuut]).toEqual([8, 6]);
    expect(p.E2.mediaaniFI).toBeCloseTo(-0.052, 2);
    expect(p.E2.mediaaniMuut).toBeCloseTo(0.239, 2);
    expect(p.E2.p).toBeCloseTo(0.351, 2);
    expect(p.E2.luokka).toBe("ei ratkea");
  });

  it("E3: devalvaation jälkeinen kasvuero +1,7 %-yks./v, p 0,056, ei ratkea", () => {
    expect(p.E3.tapahtumat).toEqual([1950, 1959, 1968, 1978, 1992]);
    expect(p.E3.D).toBeCloseTo(0.0171, 3);
    expect(p.E3.p).toBeCloseTo(4 / 72, 4);
    expect(p.E3.luokka).toBe("ei ratkea");
  });

  it("E4: katkokset 1910, 1918, 1926 ja 2008", () => {
    expect(p.E4.katkosvuodet).toEqual([1910, 1918, 1926, 2008]);
    const v = p.E4.vaiheet.map((x: { kulmakerroin_pp: number }) => x.kulmakerroin_pp);
    expect(v[3]).toBeCloseTo(0.627, 2);
    expect(v[4]).toBeCloseTo(-0.676, 2);
    const k = p.E4.jaksokeskiarvot.map((x: { d_pp: number }) => x.d_pp);
    expect(k.map((x: number) => Math.round(x * 100) / 100)).toEqual([
      -0.09, 1.63, 1.02, 0.33, -0.75,
    ]);
  });

  it("herkkyystarkastelut", () => {
    const h = r.herkkyys;
    expect([h["1_norja"].E1.luokka, h["1_norja"].E2.luokka, h["1_norja"].E3.luokka]).toEqual([
      "ei ratkea",
      "ei ratkea",
      "ei ratkea",
    ]);
    expect([
      h["2_kokonaisBKT"].E1.luokka,
      h["2_kokonaisBKT"].E2.luokka,
      h["2_kokonaisBKT"].E3.luokka,
    ]).toEqual(["tukee", "kumoaa", "tukee"]);
    expect(h["3_E3_ilman_lamanpohjia"].poistetut).toEqual([1959]);
    expect(h["3_E3_ilman_lamanpohjia"].luokka).toBe("tukee");
    expect(h["4_E1_sotavuodet_mukana"].sijoitus).toBe(8);
    expect(h["5_E2_palautus_t8"].luokka).toBe("ei ratkea");
  });
});

import { cards, fitSeries, gapSeries } from "./pitka-erkaantuminen";

describe("pitkä erkaantuminen: sivuston tekstit", () => {
  it("kortit lukevat luvut datasta", () => {
    const c = cards();
    expect(c.map((k) => k.luokka)).toEqual(["ei ratkea", "ei ratkea", "ei ratkea"]);
    expect(c[0]!.teksti[0]).toContain("−2,8 %");
    expect(c[0]!.teksti[0]).toContain("+10,9 %");
    expect(c[0]!.teksti[1]).toContain("2. heikoin 85");
    expect(c[0]!.teksti[1]).toContain("1876–1892");
    expect(c[1]!.teksti[1]).toContain("53 %");
    expect(c[1]!.teksti[1]).toContain("1876, 1898, 2008, 2011");
    expect(c[2]!.teksti[0]).toContain("1950, 1959, 1968, 1978, 1992");
    expect(c[2]!.teksti[1]).toContain("p = 0,056");
  });
  it("käyrä ja sovite kattavat 1860–2024", () => {
    expect(gapSeries().length).toBe(165);
    expect(fitSeries().length).toBe(165);
    expect(gapSeries().at(-1)![1]).toBeCloseTo(fitSeries().at(-1)![1], -1);
  });
});
