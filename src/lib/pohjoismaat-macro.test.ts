import { describe, expect, it } from "vitest";
import raw from "@/data/pohjoismaat-macro.json";
import {
  ENSIMMAINEN,
  MAAT,
  MUUTTUJAT,
  VIIMEINEN,
  arvo,
  eroVerrokkeihin,
  indeksi,
  kattavuus,
  kriisivuodet,
  sarja,
  yhteisetVuodet,
} from "./pohjoismaat-macro";

// Poiminta: scripts/pohjoismaat-macro/build.py, säännöt docs/pohjoismaat-macro.md.
const sarjat = raw.sarjat as unknown as Record<string, Record<string, (number | null)[]>>;

describe("pohjoismaiden makrosarjat", () => {
  it("neljä päämaata, ei Islantia", () => {
    expect(MAAT.map((m) => m.id)).toEqual(["FIN", "SWE", "NOR", "DNK"]);
    expect(Object.keys(sarjat).sort()).toEqual(["DNK", "FIN", "NOR", "SWE"]);
  });

  it("vuodet 1860–2024: ei ennustevuosia", () => {
    expect([ENSIMMAINEN, VIIMEINEN]).toEqual([1860, 2024]);
    for (const maa of Object.values(sarjat)) {
      for (const arvot of Object.values(maa)) expect(arvot.length).toBe(2024 - 1860 + 1);
    }
    expect(arvo("FIN", "rGDP_pc", 2025)).toBeNull();
  });

  it("jokaisella maalla on jokainen 41 muuttujasta", () => {
    expect(MUUTTUJAT.length).toBe(41);
    for (const m of MAAT) {
      for (const v of MUUTTUJAT) expect(kattavuus(m.id, v.id), `${m.id} ${v.id}`).not.toBeNull();
    }
  });

  it("Suomen tunnetut arvot ja sarjojen alkuvuodet", () => {
    expect(arvo("FIN", "unemp", 2024)).toBe(8.4);
    expect(arvo("FIN", "rGDP_pc", 2024)).toBeCloseTo(40619.7, 1);
    expect(arvo("FIN", "pop", 2024)).toBeCloseTo(5.6209, 4);
    expect(kattavuus("FIN", "rGDP_pc")).toEqual({ alku: 1860, loppu: 2024, n: 165 });
    expect(kattavuus("FIN", "unemp")?.alku).toBe(1920);
    expect(kattavuus("FIN", "gen_govdebt_GDP")?.alku).toBe(1914);
  });

  it("kriisimerkinnät ovat alkuvuosia sellaisina kuin aineisto ne antaa", () => {
    expect(kriisivuodet("FIN", "BankingCrisis")).toEqual([1900, 1921, 1931, 1990]);
    expect(kriisivuodet("SWE", "BankingCrisis")).toEqual([1878, 1907, 1919, 1991, 2008]);
    expect(kriisivuodet("FIN", "SovDebtCrisis")).toEqual([]);
    expect(kriisivuodet("FIN", "unemp")).toEqual([]);
  });

  it("indeksi on 100 perusvuonna ja tyhjä, jos perusvuosi puuttuu", () => {
    const s = indeksi("FIN", "rGDP_pc", 1990);
    expect(s.find((p) => p.vuosi === 1990)?.arvo).toBe(100);
    expect(s.find((p) => p.vuosi === 2024)?.arvo).toBeCloseTo((40619.7 / 28204.9) * 100, 2);
    expect(indeksi("FIN", "unemp", 1900)).toEqual([]);
  });

  it("tasoero lasketaan vain tasoltaan vertailukelpoisille muuttujille ja yhteisille vuosille", () => {
    expect(eroVerrokkeihin("rGDP_pc")).toEqual([]); // kansallista valuuttaa
    const ero = eroVerrokkeihin("unemp");
    expect(ero.map((p) => p.vuosi)).toEqual(yhteisetVuodet("unemp"));
    const v2024 = ero.find((p) => p.vuosi === 2024)?.arvo ?? NaN;
    const ka = ((arvo("SWE", "unemp", 2024) ?? 0) + (arvo("NOR", "unemp", 2024) ?? 0) + (arvo("DNK", "unemp", 2024) ?? 0)) / 3;
    expect(v2024).toBeCloseTo(8.4 - ka, 10);
  });

  it("prosenttiosuudet ovat uskottavalla välillä", () => {
    for (const m of MAAT) {
      for (const id of ["unemp", "exports_GDP", "inv_GDP", "govtax_GDP"]) {
        for (const p of sarja(m.id, id)) expect(p.arvo, `${m.id} ${id} ${p.vuosi}`).toBeGreaterThanOrEqual(0);
      }
      for (const p of sarja(m.id, "unemp")) expect(p.arvo).toBeLessThan(40);
    }
  });
});
