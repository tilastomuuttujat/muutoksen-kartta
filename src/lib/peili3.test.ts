import { describe, expect, it } from "vitest";
import { ALKU, teemaKayrat } from "./peili2";
import { kaikkiMuutokset } from "./peili2-tapahtumat";
import {
  KAIKKI_TAPAHTUMAT,
  PANKKIKRIISIT,
  erikseen,
  karki,
  lyhytHallitus,
  perustaso3,
  poikkeamat,
} from "./peili3";
import { NORJA, SELITTEET, selitteet } from "./peili3";
import { TEEMAT } from "./peili2";
import { JAKSOT, LAHENTYMINEN, alkuvuosi, etaisyys, jaksoKa, jaksonKayrat, lahentyminen } from "./peili3";
import { kayra, rivi } from "./peili2";

// Säännöt: docs/pohjoismainen-peili-3.md.
describe("peili 3: poikkeamapallot", () => {
  it("askel tuottaa yhden jakson, huippu askeleen kohdalla", () => {
    const a = Array.from({ length: 60 }, (_, i) => (i < 30 ? 0 : 1) + 0.001 * Math.sin(i));
    const p = poikkeamat(a, 1900);
    expect(p).toHaveLength(1);
    expect(p[0]!.suunta).toBe(1);
    expect(p[0]!.huippu.vuosi).toBeGreaterThanOrEqual(1929);
    expect(p[0]!.huippu.vuosi).toBeLessThanOrEqual(1930);
    expect(p[0]!.harvinaisuus).toBeGreaterThan(0.9);
  });
  it("vain yli 90. persentiilin muutokset; jaksot eivät limity", () => {
    for (const k of teemaKayrat(["FIN", "SWE", "DNK"])) {
      const ms = kaikkiMuutokset(k.arvot);
      const p = poikkeamat(k.arvot);
      expect(p.length).toBeLessThanOrEqual(Math.ceil(0.1 * ms.length));
      for (let i = 1; i < p.length; i++) expect(p[i]!.alku).toBeGreaterThan(p[i - 1]!.loppu);
      for (const j of p) expect(j.harvinaisuus).toBeGreaterThanOrEqual(0.89);
    }
  });
});

describe("peili 3: tapahtumat ja verrokit", () => {
  it("pankkikriisit JST:stä neljälle maalle, lasketaan kriiseihin", () => {
    expect(PANKKIKRIISIT).toHaveLength(21);
    expect(PANKKIKRIISIT.filter((t) => t.maa === "FIN").map((t) => t.vuosi)).toEqual([
      1877, 1900, 1921, 1931, 1991,
    ]);
    expect(KAIKKI_TAPAHTUMAT.length).toBeGreaterThan(PANKKIKRIISIT.length);
    expect(perustaso3(1950).keski).toBeGreaterThan(0);
  });
  it("kuhunkin erikseen: oma käyrä jokaiselle verrokille, samat teemat", () => {
    const e = erikseen(["SWE", "DNK"]);
    expect(e.map((x) => x.maa)).toEqual(["SWE", "DNK"]);
    const ids = teemaKayrat(["FIN", "SWE", "DNK"]).map((k) => k.id);
    for (const x of e) expect(x.kayrat.map((k) => k.id)).toEqual(ids);
    expect(e[0]!.kayrat[0]!.arvot).not.toEqual(e[1]!.kayrat[0]!.arvot);
  });
  it("otsikon käyrä ja hallituksen nimilappu", () => {
    const ks = teemaKayrat(["FIN", "SWE", "DNK"]);
    const k = karki(ks)!;
    expect(Math.abs(k.v)).toBeLessThanOrEqual(1);
    expect(k.vuosi).toBeGreaterThan(ALKU);
    expect(lyhytHallitus("Paasion II hallitus")).toBe("Paasion II");
    expect(lyhytHallitus("Ahon hallitus")).toBe("Ahon");
  });
});

it("Alkaen-suodatin: luettelossa käyrät, jotka alkavat ennen seuraavan painikkeen vuotta", () => {
  const ks = teemaKayrat(["FIN", "SWE", "DNK"]);
  const nimet = (a: number) => jaksonKayrat(ks, a).map((k) => k.id);
  for (const [i, a] of JAKSOT.entries()) {
    const raja = JAKSOT[i + 1] ?? Infinity;
    for (const k of ks) expect(nimet(a).includes(k.id)).toBe(alkuvuosi(k.arvot)! < raja);
  }
  expect(nimet(1900)).toContain("Muuttoliike"); // alkaa 1901
  expect(nimet(1850)).not.toContain("Muuttoliike");
  expect(nimet(1950)).not.toContain("Kulttuuri"); // alkaa 1995
  expect(nimet(1990)).toHaveLength(ks.length);
});

describe("lähentyminen", () => {
  const maat = ["FIN", "SWE", "DNK"] as const;
  const ks = teemaKayrat([...maat]);
  it("etäisyys on sarjojen |k|-keskiarvo samalla kattavuussäännöllä kuin käyrä", () => {
    for (const k of ks) {
      const e = etaisyys(k, [...maat]);
      const rivit = k.sarjat.map((s) => kayra(rivi(s, [...maat])));
      e.forEach((v, t) => {
        expect(v === null).toBe(k.arvot[t] === null);
        if (v === null) return;
        const ok = rivit.map((r) => r[t]).filter((x): x is number => x != null);
        expect(v).toBeCloseTo(ok.reduce((a, b) => a + Math.abs(b), 0) / ok.length, 10);
        expect(v).toBeGreaterThanOrEqual(Math.abs(k.arvot[t]!) - 1e-12);
      });
    }
  });
  it("jaksokeskiarvo vaatii kolme havaintoa viidestä vuodesta", () => {
    const a = Array.from({ length: 10 }, (_, i) => (i < 7 ? null : i));
    expect(jaksoKa(a, ALKU + 9)).toBeCloseTo(8, 10);
    const b = Array.from({ length: 10 }, (_, i) => (i < 8 ? null : i));
    expect(jaksoKa(b, ALKU + 9)).toBeNull();
  });
  it("luokitus rajalla 0,15 ja puolen vaihto", () => {
    for (const k of ks) {
      const l = lahentyminen(k, [...maat], 2024);
      if (!l) continue;
      expect(l.d).toBeCloseTo(l.nyt - l.ennen, 12);
      expect(l.suunta).toBe(l.d <= -LAHENTYMINEN.raja ? "lahentynyt" : l.d >= LAHENTYMINEN.raja ? "erkaantunut" : "ennallaan");
    }
    const tas = ks.find((k) => k.id === "Julkisen talouden tasapaino")!;
    expect(lahentyminen(tas, [...maat], 1900)).toBeNull();
  });
});

it("jokaisella teemalla on selite, Norjan varoitus vain Norjan kanssa", () => {
  for (const t of TEEMAT) {
    expect(SELITTEET[t], t).toBeTruthy();
    expect(SELITTEET[t]!.startsWith("Ylempänä:"), t).toBe(true);
    expect(selitteet(t, ["FIN", "SWE", "DNK"])).toEqual([SELITTEET[t]]);
  }
  expect(Object.keys(SELITTEET).filter((t) => !TEEMAT.includes(t))).toEqual([]);
  for (const t of Object.keys(NORJA)) expect(selitteet(t, ["FIN", "SWE", "DNK", "NOR"])).toHaveLength(2);
  expect(selitteet("Ryhmä A", ["FIN", "SWE", "DNK", "NOR"])).toEqual([]);
});
