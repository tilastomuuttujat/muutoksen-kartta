import { describe, expect, it } from "vitest";
import data from "../data/synteesi-pilotti.json";

// Luvut, joita docs/synteesi-pilotti.md lainaa (tulososio 11.12.2026).
const { q1, q4 } = data;

describe("synteesipilotin vastakokeet", () => {
  it("kysymys 1: hajotelma täsmää ja luvut vastaavat tekstiä", () => {
    const v = q1.V1;
    expect(v.tulo_osuus_termi + v.hintaero_termi).toBeCloseTo(v.eriytyminen_d, 3);
    expect([v.eriytyminen_d, v.d_tulo_asukas, v.d_bkt_asukas, v.hintaero_termi]).toEqual([
      0.1278, 0.1097, -0.018, 0.0283,
    ]);
    expect(Math.round(v.hinnan_osuus! * 100)).toBe(22);
    expect(v.luokka).toBe("osittain hintaero");
    expect([v.b6n_per_bkt["2008"], v.b6n_per_bkt["2025"]]).toEqual([0.4684, 0.5174]);
    expect(Math.round(q1.V2.kasvu_suhteessa_2008 * 100)).toBe(60);
    expect(q1.V2.panokset).toEqual({
      palkat: 0.4456,
      etuudet: 0.2722,
      verot: -0.1312,
      muu: 0.0155,
    });
    expect([
      Math.round(q1.V2.etuuksien_osuus_kasvusta * 100),
      Math.round(q1.V2.etuuksien_osuus_2008 * 100),
    ]).toEqual([45, 32]);
    expect([q1.V3.ikarakenne_termi, q1.V3.d_bkt_tyoikainen]).toEqual([-0.0724, 0.0544]);
    expect([
      Math.round(q1.lisa_nuoret.nuoret_25_34 * 100),
      Math.round(q1.lisa_nuoret.kaikki_asukasta_kohti * 100),
    ]).toEqual([1, 10]);
    expect(q1.arvio).toBe("kestää");
  });

  it("kysymys 4: Suomi läpäisee, Tanska ei toista", () => {
    const t = (ika: string, k: number) => q4.V4_paa.find((x) => x.ika === ika && x.k === k)!;
    expect([t("25_29", 2).r, t("25_29", 2).n, t("25_29", 2).q]).toEqual([0.469, 26, 0.07]);
    expect([t("30_34", 0).r, t("30_34", 0).q, t("25_29", 1).r]).toEqual([0.4424, 0.07, -0.2484]);
    const others = q4.V4_paa.filter(
      (x) => !(x.ika === "25_29" && x.k === 2) && !(x.ika === "30_34" && x.k === 0),
    );
    expect(Math.min(...others.map((x) => x.q))).toBeGreaterThanOrEqual(0.25);
    const rev = q4.V5_kaanteinen.filter((x) => x.ika === "25_29");
    expect(Math.max(...rev.map((x) => x.r!))).toBeCloseTo(0.1, 1);
    expect(rev.find((x) => x.k === -2)!.r).toBeCloseTo(-0.41, 2);
    expect([q4.V6_tanska.r, q4.V6_tanska.n, q4.V6_tanska.p1]).toEqual([0.0412, 25, 0.4233]);
    expect(q4.V6_tanska_toistui).toBe(false);
    expect(q4.V7.FI.tfr).toEqual([1.87, 1.25]);
    expect(q4.V7.DK.tfr).toEqual([1.87, 1.47]);
    expect(q4.V7.SE.tfr).toEqual([1.98, 1.43]);
    expect(q4.V7.NO.tfr).toEqual([1.95, 1.45]);
    expect(Math.round(q4.V7.DK.nuorten_tulo_muutos! * 100)).toBe(8);
    expect(q4.V7.FI.nuorten_tulo_muutos).toBeCloseTo(0.003, 3);
    expect(q4.arvio).toBe("vain Suomessa");
  });
});
