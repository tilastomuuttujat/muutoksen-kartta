import { describe, expect, it } from "vitest";
import { arvo } from "./pohjoismaat-macro";
import {
  T_ENSIMMAINEN,
  T_KRIISIT,
  T_LAHTEET,
  T_MUUTTUJAT,
  T_RYHMAT,
  T_VIIMEINEN,
  tArvo,
  tSarja,
  tYhteisetVuodet,
} from "./pohjoismaat-taydennys";

const MAAT = ["FIN", "SWE", "DNK", "NOR"] as const;

describe("pohjoismaiden täydennysaineisto", () => {
  it("rakenne: 26 muuttujaa, joka muuttujalla tunnettu ryhmä ja lähde", () => {
    expect(T_ENSIMMAINEN).toBe(1870);
    expect(T_VIIMEINEN).toBe(2024);
    expect(T_MUUTTUJAT).toHaveLength(26);
    const ryhmat = new Set(T_RYHMAT.map((r) => r.id));
    for (const m of T_MUUTTUJAT) {
      expect(ryhmat.has(m.ryhma)).toBe(true);
      expect(T_LAHTEET[m.lahde]).toBeDefined();
    }
  });

  it("arvot ovat äärellisiä ja kattavat jokaisen maan", () => {
    for (const m of T_MUUTTUJAT) {
      for (const maa of MAAT) {
        const s = tSarja(maa, m.id);
        expect(s.length).toBeGreaterThan(20);
        expect(s.every((p) => Number.isFinite(p.arvo))).toBe(true);
      }
    }
  });

  it("WID-sarjat alkavat vasta 1980 (Suomen aiemmat luvut eivät ole maakohtaisia)", () => {
    for (const id of ["wid_top10", "wid_top1", "wid_bot50", "wid_w10"]) {
      expect(tArvo("FIN", id, 1979)).toBeNull();
      expect(tSarja("FIN", id)[0]?.vuosi).toBe(1980);
    }
  });

  it("suhdeluvut ovat järkevällä alueella", () => {
    const rajat: Record<string, [number, number]> = {
      jst_luotto: [0, 300],
      jst_ltd: [20, 400],
      wid_top10: [15, 60],
      wid_bot50: [5, 40],
      pwt_labsh: [30, 85],
      pwt_emp_pop: [25, 70],
      ika65: [3, 30],
      tfr: [1, 4],
      elinaika: [65, 90],
      gm_elinaika: [25, 90],
      gm_lapsikuol: [1, 400],
      gm_tfr: [1, 6],
      oecd_tud: [10, 95],
      owid_co2: [0, 30],
    };
    for (const [id, [a, b]] of Object.entries(rajat)) {
      for (const maa of MAAT) {
        for (const p of tSarja(maa, id)) {
          expect(p.arvo, `${id} ${maa} ${p.vuosi}`).toBeGreaterThanOrEqual(a);
          expect(p.arvo, `${id} ${maa} ${p.vuosi}`).toBeLessThanOrEqual(b);
        }
      }
    }
  });

  it("pitkä elinajanodote (Gapminder) poikkeaa Eurostatista enintään 0,5 vuotta", () => {
    for (const maa of MAAT)
      for (const p of tSarja(maa, "elinaika")) {
        const g = tArvo(maa, "gm_elinaika", p.vuosi)!;
        expect(Math.abs(g - p.arvo), `${maa} ${p.vuosi}`).toBeLessThanOrEqual(0.5);
      }
  });

  it("pitkä hedelmällisyys (Gapminder) poikkeaa Nordic Statisticsista enintään 0,1", () => {
    let n = 0;
    for (const maa of MAAT)
      for (const p of tSarja(maa, "tfr")) {
        const g = tArvo(maa, "gm_tfr", p.vuosi)!;
        expect(Math.abs(g - p.arvo), `${maa} ${p.vuosi}`).toBeLessThanOrEqual(0.1);
        n++;
      }
    expect(n).toBeGreaterThan(150);
  });

  it("pankkikriisit: JST:n alkuvuodet", () => {
    expect(T_KRIISIT.FIN).toEqual([1877, 1900, 1921, 1931, 1991]);
    expect(T_KRIISIT.SWE).toContain(1991);
    expect(T_KRIISIT.DNK).toContain(2008);
    for (const maa of MAAT) for (const y of T_KRIISIT[maa]) expect(y).toBeLessThanOrEqual(2020);
  });

  it("LTP:n tuottavuus ja GMD:n BKT kasvavat Suomessa samaa tahtia pitkällä aikavälillä", () => {
    // tuntituottavuus × tunnit/asukas ≈ BKT/asukas; verrataan 1950–2019 kasvua GMD:hen
    const lp = (y: number) => tArvo("FIN", "ltp_lp", y)! * tArvo("FIN", "ltp_h_pc", y)!;
    const ltp = Math.log(lp(2019) / lp(1950));
    const gmd = Math.log(arvo("FIN", "rGDP_pc", 2019)! / arvo("FIN", "rGDP_pc", 1950)!);
    expect(Math.abs(ltp - gmd)).toBeLessThan(0.15);
  });

  it("yhteiset vuodet: tuottavuus 1890–, Penn World Table 1950–2023, JST –2020", () => {
    const k = ["FIN", "SWE", "DNK"] as ("FIN" | "SWE" | "DNK")[];
    expect(tYhteisetVuodet("ltp_lp", k)[0]).toBe(1890);
    expect(tYhteisetVuodet("pwt_hc", k).at(-1)).toBe(2023);
    expect(tYhteisetVuodet("jst_luotto", k).at(-1)).toBe(2020);
  });
});
