import { describe, expect, it } from "vitest";
import { ALKU, LOPPU, MITTARIT, VUODET, suunnattu } from "./klusterit";
import {
  ASTEIKKO,
  KAYRAT,
  KYNNYS,
  lahella,
  muutokset,
  otsikko,
  poikkeamat,
  sarja,
  sarjaMuistista,
  skaalattu,
  tavallisesti,
} from "./poikkeamakayrat";
import { TAPAHTUMAT } from "./tapahtumakaista";

// Säännöt: docs/poikkeamakayrat.md.
const k = (id: string) => KAYRAT.find((x) => x.id === id)!;

describe("poikkeamakäyrät: asteikko ja käyrät", () => {
  it("kokonaiskäyrä + kymmenen klusteria; kokonaiskäyrässä 13 arvotettua", () => {
    expect(KAYRAT).toHaveLength(11);
    expect(k("yht").mittarit).toHaveLength(13);
    expect(k("ymparisto").arvotettu).toBe(false);
    expect(k("kysynta").arvotettu).toBe(false);
    expect(k("kysynta").mittarit).toHaveLength(3);
    expect(k("rahoitus").mittarit.map((m) => m.id)).toEqual(["korko"]);
  });
  it("jokaisella mittarilla on positiivinen yhteinen jakaja", () => {
    for (const m of MITTARIT) expect(ASTEIKKO[m.id]).toBeGreaterThan(0);
  });
  it("skaalattu = suunnattu / q rajattuna −1…1, sama jakaja verrokista riippumatta", () => {
    const m = MITTARIT.find((x) => x.id === "kasvu")!;
    for (const maat of [["SWE"], ["SWE", "DNK"]] as const) {
      const g = suunnattu(m, [...maat], 1995)!;
      expect(skaalattu(m, [...maat], 1995)).toBeCloseTo(
        Math.max(-1, Math.min(1, g / ASTEIKKO["kasvu"]!)),
        12,
      );
    }
  });
  it("käyrä pysyy välillä −1…1 ja vaatii puolet mittareista", () => {
    const s = sarja(k("yht"), ["SWE", "DNK"]);
    expect(s).toHaveLength(VUODET.length);
    expect(s.every((v) => v === null || (v >= -1 && v <= 1))).toBe(true);
    const v = sarja(k("tulonjako"), ["SWE", "DNK"]);
    expect(v[1979 - ALKU]).toBeNull();
    expect(v[1990 - ALKU]).not.toBeNull();
  });
});

describe("poikkeamakäyrät: poikkeamat", () => {
  it("muutos = jälkeen − ennen, tapahtumavuosi pois, ikkunat vaativat 3 vuotta", () => {
    const s: (number | null)[] = VUODET.map((y) => (y < 2000 ? 0 : 1));
    const m = muutokset(s).find((x) => x.t === 2000)!;
    expect(m.ennen).toBe(0);
    expect(m.jalkeen).toBe(1);
    expect(muutokset(s).some((x) => x.t === LOPPU - 2)).toBe(false);
  });
  it("porras tuottaa yhden jakson, jonka huippu on portaan kohdalla", () => {
    const s: (number | null)[] = VUODET.map((y) => (y < 2000 ? 0 : 1) + 0.001 * Math.sin(y));
    const p = poikkeamat(s);
    expect(p.length).toBeGreaterThanOrEqual(1);
    const j = p.find((x) => x.alku <= 2000 && x.loppu >= 1999)!;
    expect(j.suunta).toBe(1);
    expect(Math.abs(j.huippu.t - 2000)).toBeLessThanOrEqual(1);
    expect(j.harvinaisuus).toBeGreaterThanOrEqual(KYNNYS);
  });
  it("vuoden 1991 pudotus on kokonaiskäyrän poikkeama (Ruotsi + Tanska)", () => {
    const p = poikkeamat(sarjaMuistista(k("yht"), ["SWE", "DNK"]));
    const j = p.find((x) => x.alku <= 1991 && x.loppu >= 1991);
    expect(j?.suunta).toBe(-1);
  });
});

describe("poikkeamakäyrät: tapahtumat ja otsikko", () => {
  it("läheisyys ja vertailukohta", () => {
    expect(lahella(1991).every((t) => Math.abs(t.vuosi - 1991) <= 5)).toBe(true);
    let s = 0;
    let n = 0;
    for (let y = 1971; y <= 2011; y++) {
      s += TAPAHTUMAT.filter((t) => Math.abs(t.vuosi - y) <= 5).length;
      n++;
    }
    expect(tavallisesti(1991)).toBeCloseTo(s / n, 12);
  });
  it("otsikko", () => {
    expect(otsikko(["SWE", "DNK"])).toMatch(
      /^Suomi on nyt kauempana Ruotsista ja Tanskasta kuin kertaakaan sitten vuoden \d{4}$/,
    );
    expect(otsikko(["NOR"])).toMatch(/Norjasta/);
  });
});
