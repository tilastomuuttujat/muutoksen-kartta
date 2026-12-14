import { describe, expect, it } from "vitest";
import { arvo } from "./pohjoismaat-macro";
import {
  ALKU,
  ARVOTETUT,
  RIVIT,
  ero,
  jakso,
  osuus,
  otsikko,
  persentiili90,
  riviArvo,
  ruudukko,
  suunnattu,
  tummuus,
} from "./raitakartta";

// Säännöt: docs/raitakartta.md.
const rivi = (id: string) => RIVIT.find((r) => r.id === id)!;

describe("raitakartta: säännöt", () => {
  it("kuusi arvotettua riviä, arvotetut ensin", () => {
    expect(ARVOTETUT).toBe(6);
    expect(RIVIT.slice(0, 6).every((r) => r.suunta !== 0)).toBe(true);
    expect(RIVIT.slice(6).every((r) => r.suunta === 0)).toBe(true);
  });

  it("kasvu on kymmenen vuoden keskimääräinen log-muutos", () => {
    const y = (v: number) => arvo("FIN", "rGDP_pc", v)!;
    expect(riviArvo(rivi("kasvu"), "FIN", 2000)).toBeCloseTo(
      (100 * Math.log(y(2000) / y(1990))) / 10,
      10,
    );
  });

  it("keskiarvotilan ero on Suomi miinus maiden keskiarvo, tulotasolla log-suhde", () => {
    const u = (m: "FIN" | "SWE" | "DNK", v: number) => arvo(m, "unemp", v)!;
    expect(ero(rivi("tyo"), ["SWE", "DNK"], 2024)).toBeCloseTo(
      u("FIN", 2024) - (u("SWE", 2024) + u("DNK", 2024)) / 2,
      10,
    );
    const t = (m: "FIN" | "SWE", v: number) => arvo(m, "rGDP_pc_USD", v)!;
    expect(ero(rivi("taso"), ["SWE"], 2024)).toBeCloseTo(
      100 * Math.log(t("FIN", 2024) / t("SWE", 2024)),
      10,
    );
  });

  it("suunnattu ero: positiivinen = Suomi paremmin; puuttuva verrokki tyhjentää ruudun", () => {
    expect(suunnattu(rivi("tyo"), ["SWE"], 2024)).toBeCloseTo(
      -ero(rivi("tyo"), ["SWE"], 2024)!,
      10,
    );
    expect(suunnattu(rivi("vienti"), ["SWE"], 2024)).toBeCloseTo(
      ero(rivi("vienti"), ["SWE"], 2024)!,
      10,
    );
    expect(ero(rivi("tyo"), ["SWE", "DNK"], 1880)).toBeNull();
  });

  it("asteikko on 90. persentiili ja tummuus rajataan ykköseen", () => {
    expect(persentiili90([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, -11])).toBe(10);
    expect(tummuus(20, 10)).toBe(1);
    expect(tummuus(0, 10)).toBe(0);
  });

  it("erillistilassa vertailu per maa ja yhteinen rivikohtainen asteikko", () => {
    const r = ruudukko(["SWE", "DNK", "NOR"], true);
    expect(r.vertailut).toEqual([["SWE"], ["DNK"], ["NOR"]]);
    const kaikki = r.g.flatMap((k) => k[2]!).filter((x): x is number => x !== null);
    expect(r.q[2]).toBe(persentiili90(kaikki));
  });

  it("osuus vaatii vähintään neljä arvotettua riviä", () => {
    const r = ruudukko(["SWE", "DNK"], false);
    expect(osuus(r, 0, 1870 - ALKU)).toBeNull();
    const o = osuus(r, 0, 2024 - ALKU)!;
    expect(o.n).toBe(6);
    expect(o.p).toBe(0);
  });

  it("otsikko seuraa jaksolukuja", () => {
    const r = ruudukko(["SWE", "DNK"], false);
    expect(jakso(r, 0, 1970, 1989)!).toBeGreaterThanOrEqual(0.5);
    expect(otsikko(r, ["SWE", "DNK"])).toBe(
      "Suomi kulki Ruotsia ja Tanskaa edellä 1970–1990. Nyt se on jäljessä lähes kaikessa.",
    );
    const e = ruudukko(["SWE", "DNK", "NOR"], true);
    expect(otsikko(e, ["SWE", "DNK", "NOR"])).toBe(
      "Suomi kulki Ruotsia ja Tanskaa edellä 1970–1990, Norjaa ei. Nyt se on jäljessä lähes kaikessa.",
    );
  });
});
