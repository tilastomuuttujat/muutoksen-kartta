import { expect, it } from "vitest";
import raw from "@/data/peili2.json";
import { arvo as gmd } from "./pohjoismaat-macro";
import {
  ALKU,
  LOPPU,
  KAYRASARJAT,
  LASKETTAVAT,
  LISATEEMA,
  NAKYVAT,
  POIS,
  MERKKIPAALUT,
  MIN1,
  RYHMITELTAVAT,
  SARJAT,
  TEEMAT,
  arvo,
  asema,
  erotNyt,
  jaksot,
  klusteroi,
  korrelaatio,
  lohkot,
  maatOf,
  muunnettu,
  odotus,
  osuudet,
  rivi,
  ryhmittely,
  sarja,
  erottuvimmat,
  kayra,
  ryhmaKayrat,
  tasoita,
  teemaKayrat,
  viimeisin,
} from "./peili2";

const SEDK = maatOf("se-dk");
const KAIKKI = maatOf("se-dk-no");

it("aineistossa on työkirjan 153 sarjaa ja arvot vastaavat aiempaa GMD-otetta", () => {
  expect(SARJAT.filter((s) => !s.taydennys).length).toBe(153);
  expect(NAKYVAT.length + POIS.length).toBe(SARJAT.length);
  expect(LASKETTAVAT.length).toBe(NAKYVAT.filter((s) => !s.rinnakkainen && !s.taydennys).length);
  expect(SARJAT.filter((s) => s.rinnakkainen && !s.taydennys).length).toBe(9);
  for (const y of [1920, 1994, 2024]) expect(arvo(sarja("unemp")!, "FIN", y)).toBe(gmd("FIN", "unemp", y));
  expect(arvo(sarja("unemp")!, "FIN", 1919)).toBeNull();
});
it("asema: vaihteluväli, keskiarvo ja ulkona-merkki", () => {
  expect(asema(5, [4, 8])).toEqual({ ala: 4, yla: 8, keski: 6, ero: -1, ulkona: 0 });
  expect(asema(9, [4, 8]).ulkona).toBe(1);
  expect(asema(3, [4, 8, 20]).ulkona).toBe(-1);
  expect(asema(8, [4, 8]).ulkona).toBe(0);
});
it("kansallisen valuutan sarjasta verrataan vain 10 vuoden kasvua", () => {
  const s = sarja("rGDP_pc")!;
  const a = arvo(s, "FIN", 2000)!;
  const b = arvo(s, "FIN", 1990)!;
  expect(muunnettu(s, "FIN", 2000)).toBeCloseTo(10 * Math.log(a / b), 10);
  expect(muunnettu(s, "FIN", 1865)).toBeNull();
  expect(muunnettu(sarja("unemp")!, "FIN", 1994)).toBe(16.7);
});
it("rivi käyttää vain vuosia, joilta kaikilla valituilla mailla on havainto", () => {
  const s = sarja("jst_kotit")!;
  const a = rivi(s, SEDK).solut;
  const b = rivi(s, KAIKKI).solut;
  expect(a.length).toBeGreaterThan(b.length);
  expect(b[0]!.vuosi).toBeGreaterThanOrEqual(1978);
  for (const c of b) expect(arvo(s, "NOR", c.vuosi)).not.toBeNull();
  for (const c of a) for (const m of SEDK) expect(arvo(s, m, c.vuosi)).not.toBeNull();
  for (const c of a) expect(Math.abs(c.k)).toBeLessThanOrEqual(1);
});
it("pitkä jakso vaatii 10 peräkkäistä kalenterivuotta samalla puolella", () => {
  const mk = (alku: number, n: number, u: -1 | 0 | 1) =>
    Array.from({ length: n }, (_, i) => ({ vuosi: alku + i, ulkona: u }));
  expect(jaksot(mk(2000, 10, 1))).toEqual([{ alku: 2000, loppu: 2009, suunta: 1, pituus: 10 }]);
  expect(jaksot(mk(2000, 9, 1))).toEqual([]);
  expect(jaksot([...mk(2000, 6, 1), ...mk(2006, 6, -1)])).toEqual([]);
  expect(jaksot([...mk(2000, 6, 1), ...mk(2007, 6, 1)])).toEqual([]);
  expect(jaksot([...mk(1990, 12, -1), ...mk(2002, 1, 0), ...mk(2003, 11, -1)]).map((j) => j.alku)).toEqual([
    1990, 2003,
  ]);
});
it("korrelaatio vaatii 15 yhteistä vuotta ja tunnistaa peilikuvan", () => {
  const a = Array.from({ length: 20 }, (_, i) => Math.sin(i));
  expect(korrelaatio(a, a)).toBeCloseTo(1, 10);
  expect(korrelaatio(a, a.map((x) => -2 * x))).toBeCloseTo(-1, 10);
  expect(korrelaatio(a.slice(0, 14), a.slice(0, 14))).toBeNull();
  expect(korrelaatio(a, a.map((x, i) => (i < 8 ? null : x)))).toBeNull();
  expect(korrelaatio(a, a.map(() => 3))).toBeNull();
});
it("keskiarvolinkitys pysähtyy kynnykseen", () => {
  const d = [
    [0, 0.1, 0.9, 0.9],
    [0.1, 0, 0.9, 0.9],
    [0.9, 0.9, 0, 0.6],
    [0.9, 0.9, 0.6, 0],
  ];
  expect(klusteroi(d, 0.5)).toEqual([[0, 1], [2], [3]]);
  expect(klusteroi(d, 0.7)).toEqual([[0, 1], [2, 3]]);
});
it("perustaso: vaihdettavien maiden odotus on 2/3 ja 1/2", () => {
  expect(odotus(SEDK)).toBeCloseTo(2 / 3, 10);
  expect(odotus(KAIKKI)).toBe(0.5);
});
it("dokumentin luvut (docs/pohjoismainen-peili-2.md, Tulokset 15.12.2026)", () => {
  const o = (m: "FIN" | "SWE" | "DNK") => osuudet(SEDK, m)[2022 - ALKU]!;
  expect([o("FIN").yla + o("FIN").ala, o("FIN").n]).toEqual([93, 135]);
  expect(o("SWE").yla + o("SWE").ala).toBe(77);
  expect(o("DNK").yla + o("DNK").ala).toBe(95);
  expect(erotNyt(SEDK, "FIN").length).toBe(65);
  expect(erotNyt(SEDK, "SWE").length).toBe(38);
  expect(erotNyt(SEDK, "DNK").length).toBe(54);
  expect(erotNyt(SEDK)[0]!.r.s.id).toBe("rGDP_pc_USD");
  // Ryhmät muuttuivat 17.12.2026, kun TTT-täydennykset tulivat ryhmittelyyn (tulos dokumentissa).
  const g = ryhmittely(SEDK);
  expect(g.ryhmat.length).toBe(12);
  expect(g.ryhmat[0]!.jasenet.length).toBe(73);
  expect(g.yksin.length).toBe(20);
  expect(g.ryhmat.reduce((n, r) => n + r.jasenet.length, 0) + g.yksin.length).toBe(RYHMITELTAVAT.length);
});
it("kartan lohkot sisältävät jokaisen näkyvän sarjan kerran", () => {
  for (const j of ["teemat", "ryhmat"] as const) {
    const ids = lohkot(j, SEDK).flatMap((l) => l.sarjat.map((x) => x.s.id));
    expect(ids.length).toBe(NAKYVAT.length);
    expect(new Set(ids).size).toBe(NAKYVAT.length);
  }
});

it("tasoitus on keskitetty viiden vuoden keskiarvo eikä täytä aukkoja", () => {
  expect(tasoita([1, 2, 3, 4, 5])).toEqual([2, 2.5, 3, 3.5, 4]);
  // puuttuva keskivuosi pysyy puuttuvana, ja alle kolmen havainnon ikkuna jää tyhjäksi
  expect(tasoita([1, null, 3, null, null, null, 7])).toEqual([null, null, null, null, null, null, null]);
  expect(tasoita([1, null, 3, 5, null])).toEqual([null, null, 3, null, null]);
});

it("teeman käyrä on sarjojen skaalatun eron keskiarvo, kun vähintään puolet on havaittu", () => {
  const ks = teemaKayrat(SEDK);
  expect(ks.length).toBeGreaterThan(5);
  for (const k of ks) {
    const pienin = MIN1.has(k.id) ? 1 : 2;
    expect(k.sarjat.length).toBeGreaterThanOrEqual(pienin);
    expect(k.sarjat.every((s) => (s.teema === k.id || LISATEEMA[s.id] === k.id) && KAYRASARJAT.includes(s))).toBe(true);
    const min = Math.max(pienin, Math.ceil(k.sarjat.length / 2));
    const rivit = k.sarjat.map((s) => kayra(rivi(s, SEDK)));
    k.arvot.forEach((v, t) => {
      const ok = rivit.map((r) => r[t]).filter((x): x is number => x != null);
      if (ok.length < min) expect(v).toBeNull();
      else {
        expect(v).toBeCloseTo(ok.reduce((a, b) => a + b, 0) / ok.length, 10);
        expect(Math.abs(v!)).toBeLessThanOrEqual(1);
      }
    });
  }
});

it("oletuskäyrät ovat ne, joiden viimeisin arvo on kauimpana nollasta", () => {
  const ks = teemaKayrat(SEDK);
  const ids = erottuvimmat(ks);
  expect(ids).toHaveLength(4);
  const raja = Math.min(...ids.map((id) => Math.abs(viimeisin(ks.find((k) => k.id === id)!.arvot)!.v)));
  for (const k of ks.filter((k) => !ids.includes(k.id)))
    expect(Math.abs(viimeisin(k.arvot)?.v ?? 0)).toBeLessThanOrEqual(raja);
  expect(ryhmaKayrat(SEDK).map((k) => k.sarjat.length)).toEqual(ryhmittely(SEDK).ryhmat.map((r) => r.jasenet.length));
});

it("Vapaa-aika-täydennys: oma teema, pwt_avh lisäksi, ei osuuksissa eikä ryhmissä", () => {
  expect(TEEMAT.at(-1)).toBe("Vapaa-aika");
  const va = SARJAT.filter((s) => s.teema === "Vapaa-aika").map((s) => s.id);
  expect(va.sort()).toEqual(["oecd_cp09", "oecd_eylme"]);
  expect(sarja("pwt_avh")!.teema).toBe("Työ");
  expect(SARJAT.filter((s) => s.taydennys).every((s) => !LASKETTAVAT.includes(s))).toBe(true);
  expect(LASKETTAVAT.some((s) => s.id === "pwt_avh")).toBe(true);
  const k = teemaKayrat(SEDK).find((x) => x.id === "Vapaa-aika")!;
  expect(k.sarjat.map((s) => s.id).sort()).toEqual(["oecd_cp09", "oecd_eylme", "pwt_avh"]);
  expect(k.arvot.findIndex((v) => v !== null) + ALKU).toBe(1970);
});

const pyor = (k: { arvot: (number | null)[] }, v: number) => {
  const x = k.arvot[v - ALKU];
  return x == null ? null : Math.round(x * 100) / 100;
};
it("julkinen talous: alijäämä positiivisena ja kolme teemaa (ohjeen tarkistusarvot)", () => {
  expect(TEEMAT).not.toContain("Julkinen talous");
  const i = TEEMAT.indexOf("Julkisen sektorin koko");
  expect(TEEMAT.slice(i, i + 3)).toEqual([
    "Julkisen sektorin koko",
    "Julkisen talouden tasapaino",
    "Julkiset menot tehtävittäin",
  ]);
  for (const id of ["govdef_GDP", "cgovdef_GDP"]) {
    const s = sarja(id)!;
    const alkup = raw.sarjat.find((x) => x.id === id)!;
    for (const [m, [v0, a]] of Object.entries(alkup.d) as [string, [number, (number | null)[]]][])
      a.forEach((x, j) => expect(arvo(s, m as "FIN", v0 + j)).toBe(x == null ? null : x === 0 ? 0 : -x));
    expect(s.nimi).toMatch(/alijäämä$|alijäämä \(pisin sarja\)$/);
  }
  expect(sarja("govdebt_GDP")!.teema).toBe("Julkisen talouden tasapaino");
  expect(SARJAT.filter((s) => s.teema === "Julkiset menot tehtävittäin").map((s) => s.id).sort()).toEqual(
    Array.from({ length: 10 }, (_, j) => `estat_cofog${String(j + 1).padStart(2, "0")}`),
  );
  expect(sarja("estat_cofog1001")!.teema).toBe("Hyvinvointi");
  const kv = { 1882: 0, 1914: 1, 1950: 2, 1991: 3, 2010: 4, 2024: 5 } as const;
  const odotus = {
    "se-dk": {
      "Julkisen sektorin koko": [0.12, 0.39, 0.95, -0.12, -0.29, 0.22],
      "Julkisen talouden tasapaino": [null, 0.09, -0.24, -0.53, 0.2, 0.92],
    },
    "se-dk-no": {
      "Julkisen sektorin koko": [0.17, 0.45, 0.99, 0.12, -0.18, 0.28],
      "Julkisen talouden tasapaino": [null, 0.01, -0.23, -0.46, 0.62, 1],
    },
  } as const;
  for (const v of ["se-dk", "se-dk-no"] as const)
    for (const [teema, arvot] of Object.entries(odotus[v])) {
      const k = teemaKayrat(maatOf(v)).find((x) => x.id === teema)!;
      for (const [y, j] of Object.entries(kv)) expect(pyor(k, Number(y))).toBe(arvot[j]);
    }
  const d = rivi(sarja("govdef_GDP")!, SEDK).solut.at(-1)!;
  expect([d.vuosi, Math.round(d.k * 100) / 100]).toEqual([2024, 0.85]);
});

it("TTT:n visuaalisen peilin täydennykset: teemat, säännöt ja merkkipaalut", () => {
  const ttt = SARJAT.filter((s) => s.taydennys && !["oecd_cp09", "oecd_eylme"].includes(s.id));
  expect(ttt.length).toBe(73);
  const uudet = [
    "Kulttuuri",
    "Kansalaisyhteiskunta (V-Dem)",
    "Väestönkehitys",
    "Muuttoliike",
    "Kaupungistuminen",
    "Vientisuunnat",
    "Palvelukauppa",
    "Viennin volyymi ja vaihtosuhde",
    "Tuottavuuden kasvu toimialoittain",
    "Työtuntien kasvu toimialoittain",
  ];
  expect(TEEMAT.slice(TEEMAT.indexOf("Turvallisuus") + 1)).toEqual([...uudet, "Vapaa-aika"]);
  expect([...MIN1].sort()).toEqual(["Kaupungistuminen", "Muuttoliike", "Vientisuunnat"]);
  // ulkona-osuudet ja jaksot vain työkirjasta, ryhmissä ei-erilliset täydennykset
  expect(ttt.every((s) => !LASKETTAVAT.includes(s))).toBe(true);
  for (const s of NAKYVAT.filter((x) => x.taydennys && !x.rinnakkainen))
    expect(RYHMITELTAVAT.includes(s)).toBe(!s.erillis);
  expect(RYHMITELTAVAT.some((s) => s.id === "oecd_cp09")).toBe(false);
  const ks = teemaKayrat(SEDK);
  const mu = ks.find((k) => k.id === "Muuttoliike")!;
  expect(mu.sarjat.map((s) => s.id)).toEqual(["muu_net_preferred_per_1000"]);
  expect(mu.arvot.findIndex((v) => v !== null) + ALKU).toBe(1901);
  expect(viimeisin(ks.find((k) => k.id === "Kansalaisyhteiskunta (V-Dem)")!.arvot)!.vuosi).toBe(2024);
  expect(MERKKIPAALUT.length).toBe(53);
  expect(MERKKIPAALUT.every((t) => t.v >= ALKU && t.v <= LOPPU && t.u.startsWith("https://"))).toBe(true);
});
