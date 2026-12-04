import { describe, expect, it } from "vitest";
import { GENDER, INTERNAL_LAST, INTERNAL_PEAK, LAMA_FACTS, NORDIC_TERT, POP_SORTED, PREDICTORS, REGIONS, TERT_YEARS, lamaYear, rho, spearman, spread } from "./lukijapolut";
import { READER_PATHS } from "./reader-paths";
import { node } from "@/components/Publication";

const r = (id: string) => rho(PREDICTORS.find((p) => p.id === id)!);

describe("Lukijapolkujen julkaisut", () => {
  it("spearman", () => {
    expect(spearman([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1);
    expect(spearman([1, 2, 2, 4], [1, 2, 2, 4])).toBeCloseTo(1);
  });
  it("peruskoulu: sukupuoli, maakunnat ja Pohjoismaat", () => {
    expect(GENDER).toMatchObject({ first: 1970, last: 2025, cross: 1985 });
    expect(GENDER.firstM).toBeGreaterThan(GENDER.firstW);
    expect(Math.round(GENDER.lastW)).toBe(48);
    expect(Math.round(GENDER.lastM)).toBe(33);
    expect(TERT_YEARS).toEqual([1987, 2024]);
    const a = spread(1987), b = spread(2024);
    expect([a.loName, a.hiName, b.loName, b.hiName]).toEqual(["Kainuu", "Uusimaa", "Kymenlaakso", "Uusimaa"]);
    expect(b.ratio).toBeLessThan(a.ratio);
    expect(Math.abs(b.diff - a.diff)).toBeLessThan(1);
    expect(NORDIC_TERT.lockStart).toBe(2012);
  });
  it("kaupungistuminen: muutto ja maakunnat", () => {
    expect(INTERNAL_PEAK[0]).toBe(1974);
    expect(Math.round(INTERNAL_PEAK[1])).toBe(59);
    expect(Math.round(INTERNAL_LAST[1])).toBe(52);
    expect(REGIONS).toHaveLength(18);
    expect(POP_SORTED[0]!.name).toBe("Uusimaa");
    expect(POP_SORTED.at(-1)!.name).toBe("Kainuu");
    expect(POP_SORTED.filter((x) => x.change > 0)).toHaveLength(7);
    expect(r("tert1990")).toBeCloseTo(0.76, 2);
    expect(r("emp1990")).toBeCloseTo(0.64, 2);
    expect(r("unemp1990")).toBeCloseTo(-0.64, 2);
    expect(r("emp2024")).toBeCloseTo(0.18, 2);
    // Teksti: "Vuoden 1990 korkeakoulutettujen osuus ennusti kasvua parhaiten".
    expect(PREDICTORS.every((p) => Math.abs(rho(p)) <= r("tert1990"))).toBe(true);
  });
  it("lama: tekstin ja lamakoneen luvut", () => {
    const F = LAMA_FACTS;
    expect(F.trough).toBe(1993);
    expect(F.recovered).toBe(1997);
    expect(F.gdpDrop).toBeCloseTo(11.1, 1);
    expect(F.unemp).toEqual({ from: 3.2, peak: [1994, 16.6] });
    expect(F.debt).toEqual({ from: 13.8, peak: [1994, 56.2] });
    expect(F.deficit).toEqual([1993, -8]);
    expect(F.spending).toEqual({ from: 47.9, peak: [1993, 64.1], y2000: 47.9 });
    expect(F.credit.peak[0]).toBe(1991);
    expect(F.credit.low[0]).toBe(1997);
    // Lamakoneen vuositekstit
    expect(lamaYear(1989).unemp).toBe(Math.min(...[1985, 1986, 1987, 1988, 1989, 1990].map((y) => lamaYear(y).unemp!)));
    expect(lamaYear(1989).balance!).toBeGreaterThan(5);
    expect(lamaYear(1994).gdp!).toBeGreaterThan(lamaYear(1993).gdp!);
    expect(lamaYear(1997).debt!).toBeLessThan(lamaYear(1996).debt!);
    expect(lamaYear(2000).unemp!).toBeCloseTo(10, 0);
  });
  it("polut linkittyvät julkaisuihin ja kartan ilmiöihin", () => {
    expect(READER_PATHS.map((p) => p.article)).toEqual(["/polku-peruskoulu", "/polku-kaupungistuminen", "/polku-lama"]);
    for (const id of ["kansakouluasetus-1866", "muuttorajoitukset-1817", "markka-1860", "oppivelvollisuus-1921", "korkeakoulutuksen-massoittuminen-1960", "peruskoulu-1968", "keskiasteen-koulutusjarjestelma-1971",
      "maatalouden-koneellistuminen-1945", "maatalouden-rakennemuutos-1959", "kaupungistuminen", "ruotsiin_muutto", "lahiot",
      "rahoitusmarkkinoiden_vapauttaminen", "pankkikriisi", "1990-luvun-lama", "kehysmenettely"]) expect(node(id)?.mechanism, id).toBeTruthy();
  });
});
