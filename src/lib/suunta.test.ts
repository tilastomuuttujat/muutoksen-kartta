import { describe, expect, it } from "vitest";
import { NAKYVAT, TEEMAT, sarja } from "./peili2";
import { SELITTEET } from "./peili3";
import { EI_ARVOTETA, SUUNTA, VIITE, linssi, tulos, viitteet } from "./suunta";

const SE_DK = ["FIN", "SWE", "DNK"] as const;

describe("suuntalinssi", () => {
  it("hyväksytty luokitus: 31 näkyvää sarjaa, 9 niistä Kansalaisyhteiskunta (V-Dem)", () => {
    const ids = Object.keys(SUUNTA);
    expect(ids).toHaveLength(31);
    for (const id of ids)
      expect(
        NAKYVAT.some((s) => s.id === id),
        id,
      ).toBe(true);
    expect(ids.filter((id) => sarja(id)?.teema === "Kansalaisyhteiskunta (V-Dem)")).toHaveLength(9);
    const miinus = ids.filter((id) => SUUNTA[id]!.s === -1).sort();
    expect(miinus).toEqual(
      [
        "estat_longunemp",
        "gm_lapsikuol",
        "unemp",
        "unodc_homicide",
        "vdem_corr",
        "wdi_infant",
      ].sort(),
    );
  });

  it("velka, alijäämä ja pitkä korko eivät ole arvotettuja; velalle ja alijäämälle viitearvot", () => {
    for (const id of ["govdebt_GDP", "govdef_GDP", "ltrate"]) expect(SUUNTA[id]).toBeUndefined();
    expect(VIITE["govdebt_GDP"]!.arvo).toBe(60);
    expect(VIITE["govdef_GDP"]!.arvo).toBe(3);
  });

  it("jokaisella teemalla on arvotettu sarja tai syy", () => {
    for (const t of TEEMAT) {
      const on = Object.keys(SUUNTA).some((id) => sarja(id)?.teema === t);
      expect(on || t in EI_ARVOTETA, t).toBe(true);
    }
    for (const t of Object.keys(EI_ARVOTETA)) expect(SELITTEET[t], t).toBeTruthy();
  });

  it("tulos seuraa k:n ja suunnan merkkiä", () => {
    expect(tulos(0.3, 1)).toBe("edullisempi");
    expect(tulos(0.3, -1)).toBe("epaedullisempi");
    expect(tulos(-0.3, -1)).toBe("edullisempi");
    expect(tulos(0.01, 1)).toBe("tasolla");
    expect(tulos(null, 1)).toBe("ei havaintoa");
  });

  it("linssi ohittaa arvottamattomat sarjat eikä muuta k:ta", () => {
    const tyo = NAKYVAT.filter((s) => s.teema === "Työ");
    const m = linssi(tyo, [...SE_DK], 2020);
    expect(m.length).toBeGreaterThan(0);
    expect(m.every((x) => x.s.id in SUUNTA)).toBe(true);
    const u = m.find((x) => x.s.id === "unemp")!;
    expect(u.k).not.toBeNull();
    expect(u.tulos).toBe(tulos(u.k, -1));
  });

  it("viitteet antavat maiden arvot ilman arvotusta", () => {
    const jt = NAKYVAT.filter((s) => s.teema === "Julkisen talouden tasapaino");
    const v = viitteet(jt, [...SE_DK], 2020);
    expect(v.map((x) => x.id).sort()).toEqual(["govdebt_GDP", "govdef_GDP"]);
    expect(v[0]!.arvot.map((a) => a.maa)).toEqual([...SE_DK]);
  });
});
