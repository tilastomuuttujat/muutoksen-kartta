import { describe, expect, it } from "vitest";
import { arvo } from "./pohjoismaat-macro";
import {
  KRIISIT,
  MITTARIT,
  esitys,
  haitta,
  palautui,
  palautumisaste,
  reaktio,
  seismo,
  tau,
  uraero,
} from "./seisminen-profiili";

// Säännöt: docs/seisminen-profiili.md (kirjattu ennen laskentaa).
const k = (id: string) => KRIISIT.find((x) => x.id === id)!;
const m = (id: string) => MITTARIT.find((x) => x.id === id)!;

describe("seisminen profiili: säännöt", () => {
  it("kriisit, lähtövuodet ja seuranta ennen sotavuosia", () => {
    expect(KRIISIT.map((x) => [x.t0, x.viimeinen])).toEqual([
      [1930, 1938],
      [1974, 1984],
      [1990, 2000],
      [2008, 2018],
      [2020, 2024],
    ]);
    expect(esitys("FIN", m("rGDP_pc"), k("1930"), 9)).toBeNull();
    expect(esitys("FIN", m("rGDP_pc"), k("2020"), 5)).toBeNull();
  });

  it("indeksi t−1 = 100 ja muutos lähtövuodesta", () => {
    expect(esitys("FIN", m("rGDP_pc"), k("2008"), -1)).toBe(100);
    const u = esitys("FIN", m("unemp"), k("1990"), 3)!;
    expect(u).toBeCloseTo(arvo("FIN", "unemp", 1993)! - arvo("FIN", "unemp", 1989)!, 10);
  });

  it("haitallinen suunta: lasku kasvulle, nousu työttömyydelle, korolle itseisarvo", () => {
    const g = esitys("FIN", m("rGDP_pc"), k("1990"), 3)!;
    expect(haitta("FIN", m("rGDP_pc"), k("1990"), 3)).toBeCloseTo(100 - g, 10);
    expect(haitta("FIN", m("unemp"), k("1990"), 3)).toBeCloseTo(
      esitys("FIN", m("unemp"), k("1990"), 3)!,
      10,
    );
    expect(haitta("FIN", m("ltrate"), k("1990"), 3)).toBeCloseTo(
      Math.abs(esitys("FIN", m("ltrate"), k("1990"), 3)!),
      10,
    );
  });

  it("τ on vuosimuutoksen itseisarvon mediaani 1950–2024 ja seismogrammi jakaa sillä", () => {
    const d: number[] = [];
    for (let y = 1950; y <= 2024; y++)
      d.push(Math.abs(arvo("SWE", "unemp", y)! - arvo("SWE", "unemp", y - 1)!));
    d.sort((a, b) => a - b);
    expect(d.length).toBe(75);
    expect(tau("SWE", m("unemp"))).toBeCloseTo(d[37]!, 10);
    expect(tau("SWE", m("unemp"))!).toBeGreaterThan(0);
    expect(seismo("SWE", m("unemp"), k("1990"), 4)).toBeCloseTo(
      haitta("SWE", m("unemp"), k("1990"), 4)! / tau("SWE", m("unemp"))!,
      10,
    );
  });

  it("reaktio > 2τ ja palautuminen ≤ τ, korkoa ei lasketa palautumiseen", () => {
    const r = reaktio("FIN", m("unemp"), k("1990"));
    expect(r).not.toBeNull();
    expect(haitta("FIN", m("unemp"), k("1990"), r!)!).toBeGreaterThan(2 * tau("FIN", m("unemp"))!);
    expect(palautui("FIN", m("ltrate"), k("1990"), 5)).toBeNull();
    expect(palautui("FIN", m("rGDP_pc"), k("1990"), 5)).toBe(
      esitys("FIN", m("rGDP_pc"), k("1990"), 5)! >= 100,
    );
    expect(palautumisaste("FIN", k("1990"), 5).n).toBe(5);
  });

  it("ero urasta: kymmenen vuoden ura ennen kriisiä, 1930-luvulla 1920–1929", () => {
    const y = (yr: number) => arvo("FIN", "rGDP_pc", yr)!;
    const g = Math.log(y(1989) / y(1979)) / 10;
    expect(uraero("FIN", k("1990"), 5)).toBeCloseTo(
      100 * (Math.log(y(1995) / y(1989)) - 6 * g),
      10,
    );
    const g30 = Math.log(y(1929) / y(1920)) / 9;
    expect(uraero("FIN", k("1930"), 5)).toBeCloseTo(
      100 * (Math.log(y(1935) / y(1929)) - 6 * g30),
      10,
    );
  });
});
