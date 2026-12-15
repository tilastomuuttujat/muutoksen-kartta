import { describe, expect, it } from "vitest";
import { arvo } from "./pohjoismaat-macro";
import { tArvo } from "./pohjoismaat-taydennys";
import {
  ALKU,
  KLUSTERIT,
  MITTARIT,
  OLETUS,
  ero,
  jakso,
  klusteriArvo,
  mittariArvo,
  osuus,
  otsikko,
  ruudukko,
  sama,
} from "./klusterit";

// Säännöt: docs/klusterinakyma.md.
const mm = (id: string) => MITTARIT.find((x) => x.id === id)!;
const kl = (id: string) => KLUSTERIT.find((x) => x.id === id)!;

describe("klusterinäkymä: säännöt", () => {
  it("kymmenen klusteria, 43 mittaria, 13 arvotettua, tunnisteet yksilöllisiä", () => {
    expect(KLUSTERIT).toHaveLength(10);
    expect(MITTARIT).toHaveLength(43);
    expect(MITTARIT.filter((x) => x.suunta !== 0)).toHaveLength(13);
    expect(new Set(MITTARIT.map((x) => x.id)).size).toBe(43);
  });

  it("jokaisella mittarilla on Suomelle havaintoja", () => {
    for (const x of MITTARIT) {
      const n = Array.from({ length: 155 }, (_, i) => mittariArvo(x, "FIN", ALKU + i)).filter(
        (v) => v !== null,
      ).length;
      expect(n, x.id).toBeGreaterThan(30);
    }
  });

  it("muunnokset: kasvu10, log ja taso", () => {
    const p = (y: number) => tArvo("FIN", "jst_rpalkka", y)!;
    expect(mittariArvo(mm("palkka"), "FIN", 2000)).toBeCloseTo(
      (100 * Math.log(p(2000) / p(1990))) / 10,
      10,
    );
    const l = (m: "FIN" | "SWE", y: number) => tArvo(m, "ltp_lp", y)!;
    expect(ero(mm("lp"), ["SWE"], 2000)).toBeCloseTo(
      100 * Math.log(l("FIN", 2000) / l("SWE", 2000)),
      10,
    );
    expect(ero(mm("tyo"), ["SWE"], 2000)).toBeCloseTo(
      arvo("FIN", "unemp", 2000)! - arvo("SWE", "unemp", 2000)!,
      10,
    );
  });

  it("klusteriarvo: osuus arvotetuista, puolet havainnoista vaaditaan", () => {
    const R = ruudukko(["SWE", "DNK"], false);
    const j = 2000 - ALKU;
    const a = klusteriArvo(R, 0, kl("julkinen"), OLETUS, j)!;
    expect(a.tyyppi).toBe("osuus");
    const odotus = ["velka", "rahoitus"].filter((id) => (R.g[0]![id]![j] ?? 0) > 0).length;
    expect(a.tyyppi === "osuus" && a.p).toBe(odotus);
    // työ 2024: PWT päättyy 2023 ja JST 2020, joten vain työttömyys (1 / 3) → ei arvoa
    expect(klusteriArvo(R, 0, kl("tyo"), OLETUS, 2024 - ALKU)).toBeNull();
  });

  it("arvottamaton klusteri: rajattujen skaalattujen erojen keskiarvo", () => {
    const R = ruudukko(["SWE", "DNK"], false);
    const j = 2000 - ALKU;
    const a = klusteriArvo(R, 0, kl("kysynta"), OLETUS, j)!;
    expect(a.tyyppi).toBe("neutraali");
    const xs = kl("kysynta").mittarit.map((x) =>
      Math.max(-1, Math.min(1, R.g[0]![x.id]![j]! / R.q[x.id]!)),
    );
    expect(a.arvo).toBeCloseTo(xs.reduce((s, v) => s + v, 0) / xs.length, 10);
  });

  it("valinta muuttaa klusteria; tyhjä valinta = ei arvoa", () => {
    const R = ruudukko(["SWE", "DNK"], false);
    const ilman = new Set(OLETUS);
    ilman.delete("velka");
    expect(sama(ilman, OLETUS)).toBe(false);
    const a = klusteriArvo(R, 0, kl("julkinen"), ilman, 2000 - ALKU)!;
    expect(a.tyyppi === "osuus" && a.n).toBe(1);
    const tyhja = new Set(
      [...OLETUS].filter((id) => !kl("julkinen").mittarit.some((x) => x.id === id)),
    );
    expect(klusteriArvo(R, 0, kl("julkinen"), tyhja, 2000 - ALKU)).toBeNull();
  });

  it("osuusviiva vaatii neljä arvotettua havaintoa; otsikko seuraa sääntöä", () => {
    const R = ruudukko(["SWE", "DNK"], false);
    const kolme = new Set(["kasvu", "taso", "elinaika"]);
    expect(osuus(R, 0, kolme, 2000 - ALKU)).toBeNull();
    expect(osuus(R, 0, new Set([...kolme, "lapsikuol"]), 2000 - ALKU)).not.toBeNull();
    const p70 = jakso(R, 0, OLETUS, 1970, 1989)!;
    const p15 = jakso(R, 0, OLETUS, 2015, 2024)!;
    expect(p70).toBeLessThan(0.5);
    expect(p15).toBeLessThan(0.2);
    expect(otsikko(R, ["SWE", "DNK"], OLETUS)).toBe(
      "Suomi oli Ruotsia ja Tanskaa jäljessä jo 1970–1990. Nyt se on jäljessä lähes kaikessa.",
    );
  });
});
