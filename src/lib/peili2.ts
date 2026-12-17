// Pohjoismainen peili 2: Suomen asema verrokkien vaihteluvälissä 153 pitkässä sarjassa ja sarjojen ryhmittely.
// Säännöt: docs/pohjoismainen-peili-2.md (muutokset sinne ensin). Aineisto: scripts/peili2/build.py.
import raw from "@/data/peili2.json";
import lisa from "@/data/peili2-vapaa-aika.json";
import ttt from "@/data/peili2-ttt.json";
import type { Maa } from "./pohjoismaat-macro";

export const PEILI2_DOC = "docs/pohjoismainen-peili-2.md";
export type Muunnos = "taso" | "log" | "kasvu10";
export type Sarja = {
  id: string;
  nimi: string;
  yksikko: string;
  teema: string;
  lahde: string;
  lisenssi: string;
  laji: string;
  huom: string;
  muunnos: Muunnos;
  rinnakkainen: boolean;
  /** Työkirjan ulkopuolinen täydennys (Vapaa-aika): ei ulkona-osuuksissa, jaksoissa eikä ryhmittelyssä. */
  taydennys?: boolean;
  /** Täydennys, joka ei ole ryhmittelyssä (saman ilmiön toinen mittari tai osa jo mukana olevaa sarjaa). */
  erillis?: boolean;
  d: Record<string, [number, (number | null)[]]>;
};
type Aineisto = {
  tiedosto: string;
  ensimmainen: number;
  viimeinen: number;
  maat: { id: Maa; nimi: string }[];
  teemat: string[];
  sarjat: Sarja[];
};
const DATA = raw as unknown as Aineisto;
type Taydennys = { teema: string; lisaksi: Record<string, string>; sarjat: Sarja[] };
const LISA = lisa as unknown as Taydennys;
export type Merkkipaalu = { v: number; maa: string; laji: string; t: string; mk: string; u: string; sp: number };
type TttData = {
  lahde: { repo: string; tiedosto: string; commit: string; sha256: string };
  teemat: string[];
  min1: string[];
  sarjat: Sarja[];
  merkkipaalut: Merkkipaalu[];
};
const TTT = ttt as unknown as TttData;
export const TTT_LAHDE = TTT.lahde;

/** Julkinen talous (ohje docs/ohjeet/julkinen-talous-merkki-ja-teemajako.md): ylijäämä alijäämäksi. */
export const KAANNETYT: Readonly<Record<string, string>> = {
  govdef_GDP: "Julkinen alijäämä (pisin sarja)",
  cgovdef_GDP: "Valtion alijäämä",
};
export const JT_TEEMAT: Readonly<Record<string, string>> = {
  govexp_GDP: "Julkisen sektorin koko",
  govrev_GDP: "Julkisen sektorin koko",
  govtax_GDP: "Julkisen sektorin koko",
  cgovexp_GDP: "Julkisen sektorin koko",
  cgovrev_GDP: "Julkisen sektorin koko",
  cgovtax_GDP: "Julkisen sektorin koko",
  govdef_GDP: "Julkisen talouden tasapaino",
  govdebt_GDP: "Julkisen talouden tasapaino",
  cgovdef_GDP: "Julkisen talouden tasapaino",
  cgovdebt_GDP: "Julkisen talouden tasapaino",
};
const JT_UUDET = ["Julkisen sektorin koko", "Julkisen talouden tasapaino", "Julkiset menot tehtävittäin"];
function julkinenTalous(s: Sarja): Sarja {
  const teema = JT_TEEMAT[s.id] ?? (/^estat_cofog\d\d$/.test(s.id) ? JT_UUDET[2]! : s.teema);
  const nimi = KAANNETYT[s.id];
  if (!nimi) return teema === s.teema ? s : { ...s, teema };
  const d: Sarja["d"] = {};
  for (const [m, [v0, a]] of Object.entries(s.d)) d[m] = [v0, a.map((x) => (x == null ? null : x === 0 ? 0 : -x))];
  return {
    ...s,
    teema,
    nimi,
    yksikko: "% BKT:sta, positiivinen = alijäämä, negatiivinen = ylijäämä",
    huom: `${s.huom ? `${s.huom} ` : ""}Lähteen (GMD) ylijäämäsarja käännetty: positiivinen = alijäämä.`.trim(),
    d,
  };
}
const TYOKIRJA = DATA.sarjat.map(julkinenTalous);
const TYOKIRJAN_TEEMAT = DATA.teemat.flatMap((t) =>
  t === "Julkinen talous" ? JT_UUDET : t === "Julkiset menot tehtävittäin" ? [] : [t],
);
/** Työkirjan sarjat (tarkistussummalla lukittu), TTT-täydennykset ja Vapaa-aika teemajärjestyksessä. */
const TEEMAT0 = [...TYOKIRJAN_TEEMAT, ...TTT.teemat, LISA.teema];
const SARJAT0 = [
  ...TYOKIRJA,
  ...TTT.sarjat.map((s) => ({ ...s, taydennys: true })),
  ...LISA.sarjat.map((s) => ({ ...s, erillis: true })),
].sort((a, b) => TEEMAT0.indexOf(a.teema) - TEEMAT0.indexOf(b.teema));

export const ALKU = DATA.ensimmainen;
export const LOPPU = DATA.viimeinen;
export const VUODET = Array.from({ length: LOPPU - ALKU + 1 }, (_, i) => ALKU + i);
export const TEEMAT = TEEMAT0;
export const SARJAT = SARJAT0;
export const MAAT = DATA.maat;
export const MIN_VUODET = 15;
export const PITKA = 10;
export const KYNNYS = 0.5;
export const MIN_RYHMA = 3;
export type Verrokit = "se-dk" | "se-dk-no";
export const maatOf = (v: Verrokit): Maa[] =>
  v === "se-dk-no" ? ["FIN", "SWE", "DNK", "NOR"] : ["FIN", "SWE", "DNK"];
export const maaNimi = (m: Maa) => MAAT.find((x) => x.id === m)?.nimi ?? m;

export const sarja = (id: string) => SARJAT.find((s) => s.id === id);

export function arvo(s: Sarja, maa: Maa, vuosi: number): number | null {
  const c = s.d[maa];
  return c ? (c[1][vuosi - c[0]] ?? null) : null;
}

/** Vertailtava arvo: taso sellaisenaan, log 100·ln, kasvu10 keskimääräinen kasvu % vuodessa 10 vuodelta. */
export function muunnettu(s: Sarja, maa: Maa, vuosi: number): number | null {
  const a = arvo(s, maa, vuosi);
  if (a === null || s.muunnos === "taso") return a;
  if (s.muunnos === "log") return a > 0 ? 100 * Math.log(a) : null;
  const b = arvo(s, maa, vuosi - 10);
  return b !== null && a > 0 && b > 0 ? 10 * Math.log(a / b) : null;
}

export type Asema = { ala: number; yla: number; keski: number; ero: number; ulkona: -1 | 0 | 1 };
/** Tarkasteltavan maan asema verrokkien pienimmän ja suurimman arvon välissä. */
export function asema(f: number, verrokit: number[]): Asema {
  const ala = Math.min(...verrokit);
  const yla = Math.max(...verrokit);
  const keski = verrokit.reduce((a, b) => a + b, 0) / verrokit.length;
  return { ala, yla, keski, ero: f - keski, ulkona: f > yla ? 1 : f < ala ? -1 : 0 };
}

/** 90. persentiili (lähin järjestysluku); tyhjälle 0. */
export function p90(xs: number[]): number {
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(0.9 * a.length))] ?? 0;
}

export type Solu = Asema & { vuosi: number; f: number; k: number };
export type Rivi = { s: Sarja; fokus: Maa; solut: Solu[]; q: number };

const muisti = new Map<string, Rivi>();
/** Rivin solut vuosilta, joilta tarkasteltavalla maalla ja kaikilla verrokeilla on havainto. */
export function rivi(s: Sarja, maat: Maa[], fokus: Maa = "FIN"): Rivi {
  const key = `${s.id}|${maat.join()}|${fokus}`;
  const old = muisti.get(key);
  if (old) return old;
  const muut = maat.filter((m) => m !== fokus);
  const pohja: (Asema & { vuosi: number; f: number })[] = [];
  for (const vuosi of VUODET) {
    const f = muunnettu(s, fokus, vuosi);
    const vs = muut.map((m) => muunnettu(s, m, vuosi));
    if (f === null || vs.some((v) => v === null)) continue;
    pohja.push({ vuosi, f, ...asema(f, vs as number[]) });
  }
  const q = p90(pohja.map((c) => Math.abs(c.ero))) || 1;
  const r: Rivi = {
    s,
    fokus,
    q,
    solut: pohja.map((c) => ({ ...c, k: Math.max(-1, Math.min(1, c.ero / q)) })),
  };
  muisti.set(key, r);
  return r;
}

export type Jakso = { alku: number; loppu: number; suunta: 1 | -1; pituus: number };
/** Vähintään `min` peräkkäistä kalenterivuotta ulkona samalla puolella. */
export function jaksot(solut: { vuosi: number; ulkona: -1 | 0 | 1 }[], min = PITKA): Jakso[] {
  const out: Jakso[] = [];
  let cur: Jakso | null = null;
  for (const c of solut) {
    if (c.ulkona !== 0 && cur && c.vuosi === cur.loppu + 1 && c.ulkona === cur.suunta) {
      cur.loppu = c.vuosi;
      cur.pituus++;
    } else if (c.ulkona !== 0) {
      cur = { alku: c.vuosi, loppu: c.vuosi, suunta: c.ulkona, pituus: 1 };
      out.push(cur);
    } else cur = null;
  }
  return out.filter((j) => j.pituus >= min);
}

/** Pitkä jakso, joka ulottuu rivin viimeiseen vuoteen (2020 tai myöhempi). */
export function nykyjakso(r: Rivi): Jakso | null {
  const vika = r.solut[r.solut.length - 1];
  if (!vika || vika.vuosi < 2020) return null;
  const j = jaksot(r.solut).pop();
  return j && j.loppu === vika.vuosi ? j : null;
}

const PERUS: Maa[] = ["FIN", "SWE", "DNK"];
/** Sarjat, joilla on vähintään 15 yhteistä vuotta (Suomi, Ruotsi, Tanska). */
export const NAKYVAT = SARJAT.filter((s) => rivi(s, PERUS).solut.length >= MIN_VUODET);
export const POIS = SARJAT.filter((s) => !NAKYVAT.includes(s));
/** Osuuksissa ja jaksoissa mukana: työkirjan näkyvät sarjat ilman rinnakkaisia. */
export const LASKETTAVAT = NAKYVAT.filter((s) => !s.rinnakkainen && !s.taydennys);
/** Ryhmittelyssä mukana: laskettavat ja ne täydennykset, jotka eivät ole erillisiä. */
export const RYHMITELTAVAT = NAKYVAT.filter((s) => !s.rinnakkainen && !s.erillis);
/** Teemat, joiden käyrään riittää yksi sarja (TTT-sivun sääntö). */
export const MIN1: ReadonlySet<string> = new Set(TTT.min1);
/** Kulttuurin ja urheilun merkkipaalut (taustamerkintöjä, eivät laskennassa). */
export const MERKKIPAALUT: Merkkipaalu[] = TTT.merkkipaalut.filter((t) => t.v >= DATA.ensimmainen && t.v <= DATA.viimeinen);
/** Sarjat, jotka pysyvät omassa teemassaan mutta lasketaan lisäksi toisen teeman käyrään. */
export const LISATEEMA: Readonly<Record<string, string>> = LISA.lisaksi;
/** Teemakäyrissä mukana: laskettavat ja täydennykset. */
export const KAYRASARJAT = NAKYVAT.filter((s) => !s.rinnakkainen);
/** Täydennyssarjat, jotka eivät ole ryhmittelyssä. */
export const TAYDENNYKSET = NAKYVAT.filter((s) => s.erillis && !s.rinnakkainen);

export type Osuus = { vuosi: number; n: number; yla: number; ala: number };
/** Kuinka moni laskettava sarja on vuosittain välin ylä- tai alapuolella. */
export function osuudet(maat: Maa[], fokus: Maa = "FIN"): Osuus[] {
  const out = VUODET.map((vuosi) => ({ vuosi, n: 0, yla: 0, ala: 0 }));
  for (const s of LASKETTAVAT)
    for (const c of rivi(s, maat, fokus).solut) {
      const o = out[c.vuosi - ALKU]!;
      o.n++;
      if (c.ulkona > 0) o.yla++;
      if (c.ulkona < 0) o.ala++;
    }
  return out;
}

/** Vaihdettavien maiden odotus: yksi k:sta on muiden välin ulkopuolella osuuden 2/k ajasta. */
export const odotus = (maat: Maa[]) => 2 / maat.length;

export type Nyt = { r: Rivi; j: Jakso; solu: Solu };
/** Sarjat, joissa pitkä ulkona-jakso jatkuu yhä, pisin ensin. */
export function erotNyt(maat: Maa[], fokus: Maa = "FIN"): Nyt[] {
  const out: Nyt[] = [];
  for (const s of LASKETTAVAT) {
    const r = rivi(s, maat, fokus);
    const j = nykyjakso(r);
    const solu = r.solut[r.solut.length - 1];
    if (j && solu) out.push({ r, j, solu });
  }
  return out.sort((a, b) => b.j.pituus - a.j.pituus || a.r.s.nimi.localeCompare(b.r.s.nimi, "fi"));
}

/** Skaalattu ero vuosittain koko aikajanalla; null, kun havaintoa ei ole. */
export function kayra(r: Rivi): (number | null)[] {
  const out: (number | null)[] = VUODET.map(() => null);
  for (const c of r.solut) out[c.vuosi - ALKU] = c.k;
  return out;
}

/** Pearsonin korrelaatio yhteisiltä vuosilta; null, jos niitä on alle `min` tai jompikumpi on vakio. */
export function korrelaatio(a: (number | null)[], b: (number | null)[], min = MIN_VUODET) {
  let n = 0;
  let sa = 0;
  let sb = 0;
  let saa = 0;
  let sbb = 0;
  let sab = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    if (x == null || y == null) continue;
    n++;
    sa += x;
    sb += y;
    saa += x * x;
    sbb += y * y;
    sab += x * y;
  }
  if (n < min) return null;
  const va = saa - (sa * sa) / n;
  const vb = sbb - (sb * sb) / n;
  return va > 1e-12 && vb > 1e-12 ? (sab - (sa * sb) / n) / Math.sqrt(va * vb) : null;
}

/** Keskiarvolinkitys: yhdistää lähimmät joukot, kunnes pienin keskietäisyys ylittää kynnyksen. */
export function klusteroi(d: number[][], kynnys = KYNNYS): number[][] {
  const cs = d.map((_, i) => [i]);
  for (;;) {
    let best = Infinity;
    let bi = -1;
    let bj = -1;
    for (let i = 0; i < cs.length; i++)
      for (let j = i + 1; j < cs.length; j++) {
        let s = 0;
        for (const x of cs[i]!) for (const y of cs[j]!) s += d[x]![y]!;
        const m = s / (cs[i]!.length * cs[j]!.length);
        if (m < best) {
          best = m;
          bi = i;
          bj = j;
        }
      }
    if (bi < 0 || best > kynnys) return cs;
    cs[bi] = [...cs[bi]!, ...cs[bj]!];
    cs.splice(bj, 1);
  }
}

export type Jasen = { s: Sarja; merkki: 1 | -1; r: number };
export type Ryhma = {
  id: string;
  jasenet: Jasen[];
  keskeinen: Sarja;
  kayra: (number | null)[];
  teemat: { teema: string; n: number }[];
};
export type Ryhmittely = { ryhmat: Ryhma[]; yksin: Sarja[] };

const ryhmaMuisti = new Map<string, Ryhmittely>();
/** Sarjat, joiden ero verrokkeihin liikkuu yhdessä (tai peilikuvana). Lukuapu, ei syy. */
export function ryhmittely(maat: Maa[]): Ryhmittely {
  const key = maat.join();
  const old = ryhmaMuisti.get(key);
  if (old) return old;
  const ks = RYHMITELTAVAT.map((s) => kayra(rivi(s, maat)));
  const rr = ks.map((a) => ks.map((b) => (a === b ? 1 : (korrelaatio(a, b) ?? 0))));
  const cs = klusteroi(rr.map((row) => row.map((r) => 1 - Math.abs(r))));
  const isot = cs.filter((c) => c.length >= MIN_RYHMA).sort((a, b) => b.length - a.length);
  const ryhmat = isot.map((c, n): Ryhma => {
    const paino = (i: number) => c.reduce((s, j) => s + Math.abs(rr[i]![j]!), 0);
    const mid = c.reduce((a, b) => (paino(b) > paino(a) ? b : a));
    const jasenet = c
      .map((i): Jasen => ({ s: RYHMITELTAVAT[i]!, merkki: rr[i]![mid]! < 0 ? -1 : 1, r: rr[i]![mid]! }))
      .sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
    const merkki = new Map(c.map((i) => [i, rr[i]![mid]! < 0 ? -1 : 1]));
    const min = Math.ceil(c.length / 2);
    const kayraR = VUODET.map((_, t) => {
      const xs = c.map((i) => (ks[i]![t] == null ? null : ks[i]![t]! * merkki.get(i)!));
      const ok = xs.filter((v): v is number => v !== null);
      return ok.length >= min ? ok.reduce((a, b) => a + b, 0) / ok.length : null;
    });
    const tm = new Map<string, number>();
    for (const j of jasenet) tm.set(j.s.teema, (tm.get(j.s.teema) ?? 0) + 1);
    return {
      id: String.fromCharCode(65 + n),
      jasenet,
      keskeinen: RYHMITELTAVAT[mid]!,
      kayra: kayraR,
      teemat: [...tm].map(([teema, k]) => ({ teema, n: k })).sort((a, b) => b.n - a.n),
    };
  });
  const out = {
    ryhmat,
    yksin: cs.filter((c) => c.length < MIN_RYHMA).flatMap((c) => c.map((i) => RYHMITELTAVAT[i]!)),
  };
  ryhmaMuisti.set(key, out);
  return out;
}

export type Lohko = { otsikko: string; sarjat: { s: Sarja; kaanteinen: boolean }[] };
/** Kartan rivit teemoittain tai samankaltaisuusryhmittäin. */
export function lohkot(jarjestys: "teemat" | "ryhmat", maat: Maa[]): Lohko[] {
  const plain = (xs: Sarja[]) => xs.map((s) => ({ s, kaanteinen: false }));
  if (jarjestys === "teemat")
    return TEEMAT.map((t) => ({ otsikko: t, sarjat: plain(NAKYVAT.filter((s) => s.teema === t)) })).filter(
      (l) => l.sarjat.length,
    );
  const g = ryhmittely(maat);
  return [
    ...g.ryhmat.map((r) => ({
      otsikko: `Ryhmä ${r.id}`,
      sarjat: r.jasenet.map((j) => ({ s: j.s, kaanteinen: j.merkki < 0 })),
    })),
    { otsikko: "Omat polkunsa", sarjat: plain(g.yksin) },
    { otsikko: "Rinnakkaiset sarjat", sarjat: plain(NAKYVAT.filter((s) => s.rinnakkainen)) },
    { otsikko: "Täydennykset (eivät ryhmittelyssä)", sarjat: plain(TAYDENNYKSET) },
  ].filter((l) => l.sarjat.length);
}

/** Yksikkö, jossa ero näytetään. */
export const eroYksikko = (s: Sarja) =>
  s.muunnos === "log" ? "%" : s.muunnos === "kasvu10" ? "%-yks. vuodessa" : s.yksikko.startsWith("%") ? "%-yks." : s.yksikko;
/** Ero luettavana lukuna: log-sarjalle prosenttiero verrokkien (geometriseen) keskiarvoon. */
export const eroLuku = (s: Sarja, ero: number) => (s.muunnos === "log" ? 100 * (Math.exp(ero / 100) - 1) : ero);

/** Viimeisin vuosi, jolta on vähintään 90 % sarjojen enimmäismäärästä (uusimmat vuodet puuttuvat osasta). */
export function vertailuvuosi(maat: Maa[]): number {
  const o = osuudet(maat);
  const max = Math.max(...o.map((x) => x.n));
  return [...o].reverse().find((x) => x.n >= 0.9 * max)?.vuosi ?? LOPPU;
}
/** Arvo, joka piirretään: kasvusarjoille 10 vuoden kasvu, muille alkuperäinen taso. */
export const naytto = (s: Sarja, maa: Maa, vuosi: number) =>
  s.muunnos === "kasvu10" ? muunnettu(s, maa, vuosi) : arvo(s, maa, vuosi);
export const nayttoYksikko = (s: Sarja) =>
  s.muunnos === "kasvu10" ? "kasvu % vuodessa, 10 vuoden keskiarvo" : s.yksikko;
/** Muunnetun arvon palautus piirrettävään yksikköön. */
export const takaisin = (s: Sarja, x: number) => (s.muunnos === "log" ? Math.exp(x / 100) : x);


export const TASOITUS = 5;
/** Keskitetty liukuva keskiarvo: vaatii keskivuoden havainnon ja yli puolet ikkunan vuosista. Vain piirtoon. */
export function tasoita(a: (number | null)[], ikkuna = TASOITUS): (number | null)[] {
  const h = (ikkuna - 1) / 2;
  return a.map((v, i) => {
    if (v == null) return null;
    let sum = 0;
    let n = 0;
    for (let j = i - h; j <= i + h; j++) {
      const x = a[j];
      if (x != null) {
        sum += x;
        n++;
      }
    }
    return n >= Math.ceil(ikkuna / 2) ? sum / n : null;
  });
}

export type Erokayra = { id: string; nimi: string; sarjat: Sarja[]; arvot: (number | null)[] };
/** Teeman käyrä: laskettavien sarjojen skaalatun eron keskiarvo, kun vähintään puolet (ja kaksi) on havaittu. */
export function teemaKayrat(maat: Maa[]): Erokayra[] {
  const out: Erokayra[] = [];
  for (const teema of TEEMAT) {
    const sarjat = KAYRASARJAT.filter((s) => s.teema === teema || LISATEEMA[s.id] === teema);
    const pienin = MIN1.has(teema) ? 1 : 2;
    if (sarjat.length < pienin) continue;
    const ks = sarjat.map((s) => kayra(rivi(s, maat)));
    const min = Math.max(pienin, Math.ceil(sarjat.length / 2));
    const arvot = VUODET.map((_, t) => {
      const ok = ks.map((k) => k[t]).filter((v): v is number => v != null);
      return ok.length >= min ? ok.reduce((a, b) => a + b, 0) / ok.length : null;
    });
    out.push({ id: teema, nimi: teema, sarjat, arvot });
  }
  return out;
}
/** Yhdessä liikkuvien ryhmien käyrät samassa muodossa. */
export const ryhmaKayrat = (maat: Maa[]): Erokayra[] =>
  ryhmittely(maat).ryhmat.map((r) => ({
    id: r.id,
    nimi: `Ryhmä ${r.id}`,
    sarjat: r.jasenet.map((j) => j.s),
    arvot: r.kayra,
  }));
/** Käyrän viimeisin havaittu vuosi ja arvo. */
export function viimeisin(a: (number | null)[]): { vuosi: number; v: number } | null {
  for (let i = a.length - 1; i >= 0; i--) {
    const v = a[i];
    if (v != null) return { vuosi: ALKU + i, v };
  }
  return null;
}
/** Oletuksena näkyvät käyrät: viimeisin arvo itseisarvoltaan suurin. */
export const erottuvimmat = (ks: Erokayra[], n = 4) =>
  [...ks]
    .sort((a, b) => Math.abs(viimeisin(b.arvot)?.v ?? 0) - Math.abs(viimeisin(a.arvot)?.v ?? 0))
    .slice(0, n)
    .map((k) => k.id);
