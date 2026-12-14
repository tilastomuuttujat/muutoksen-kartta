import { describe, expect, it } from "vitest";
import raw from "@/data/kriisisopeutuminen.json";

// Rekisteröinti ja tulokset: docs/kriisisopeutuminen.md. Laskenta: scripts/gmd-pohjoismaat/kriisisopeutuminen.py.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const r = raw as any;
const t = r.paa.testit;

describe("kriisisopeutuminen: dokumentissa lainatut luvut", () => {
  it("jaksot: Suomi 4, vertailu 8", () => {
    const fi = r.jaksot
      .filter((e: { maa: string }) => e.maa === "FIN")
      .map((e: { t: number }) => e.t);
    expect(fi).toEqual([1929, 1989, 2008, 2011]);
    expect(r.jaksot.length).toBe(12);
  });

  it("pääanalyysi: kaikki ennusteet suuntaan, mikään ei merkitsevä; kokonaisarvio kesken", () => {
    expect(t.S1_B.ero).toBeCloseTo(-3.12, 1);
    expect(t.S1_Bv.ero).toBeCloseTo(-2.22, 1);
    expect(t.S1_B.p).toBeCloseTo(0.238, 2);
    expect(t.S3.ero).toBeCloseTo(16.98, 1);
    expect(t.S3.p).toBeCloseTo(0.128, 2);
    expect(t.S4.ero).toBeCloseTo(3.43, 1);
    expect(t.S4.p).toBeCloseTo(0.285, 2);
    expect(r.paa.luokat).toEqual({
      S1: "ei ratkea",
      S2: "ei testattavissa",
      S3: "ei ratkea",
      S4: "ei ratkea",
    });
    expect(r.paa.kokonaisarvio).toBe("kesken");
  });

  it("herkkyys 1: kasvun jäljen huomioiminen kääntää S1:n", () => {
    const h = r.herkkyys["1_kasvun_vaikutus"];
    expect(h.M_B.b).toBeCloseTo(39.2, 0);
    expect(h.M_B.ero).toBeCloseTo(0.44, 1);
    expect(h.M_Bv.ero).toBeCloseTo(1.94, 1);
    expect(h.S1).toBe("kumoaa");
  });

  it("muut herkkyydet ja pandemia", () => {
    expect(r.herkkyys["2_norja_kaikki"].luokat.S3).toBe("tukee");
    expect(r.herkkyys["2_norja_kaikki"].kokonaisarvio).toBe("kesken");
    expect(r.herkkyys["5_sodanjalkeiset"].luokat.S1).toBe("ei testattavissa");
    const fi = r.pandemia2020.find((p: { maa: string }) => p.maa === "FIN");
    expect([fi.B_2017_2019, fi.B_2023_2024]).toEqual([-0.8, -3.6]);
  });
});

import { growthFit, rows } from "./kriisisopeutuminen";

describe("kriisisopeutuminen: sivuston taulukko", () => {
  it("rivit ja kasvusovite lukevat luvut datasta", () => {
    expect(rows().map((x) => x.luokka)).toEqual([
      "ei ratkea",
      "ei ratkea",
      "ei ratkea",
      "ei ratkea",
    ]);
    expect(rows()[0]!.ero).toBeCloseTo(-3.12, 1);
    expect(growthFit().b / 10).toBeCloseTo(3.9, 1);
    expect(growthFit().luokka).toBe("kumoaa");
  });
});
