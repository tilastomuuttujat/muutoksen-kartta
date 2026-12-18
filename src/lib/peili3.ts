// Pohjoismainen peili 3: peilien 1 ja 2 käyrät, tapahtumat ja tulkinta yhdellä näytöllä.
// Säännöt: docs/pohjoismainen-peili-3.md; muu laskenta docs/pohjoismainen-peili-2.md.
import type { Maa } from "./pohjoismaat-macro";
import {
  ALKU,
  LOPPU,
  MERKKIPAALUT,
  MIN1,
  VUODET,
  kayra,
  rivi,
  teemaKayrat,
  viimeisin,
  type Erokayra,
  type Merkkipaalu,
} from "./peili2";
import {
  IKKUNA,
  kaikkiMuutokset,
  lahella,
  perustaso,
  TAPAHTUMAT,
  type Tapahtuma,
} from "./peili2-tapahtumat";
import { T_KRIISIT } from "./pohjoismaat-taydennys";

export const PEILI3_DOC = "docs/pohjoismainen-peili-3.md";
export const POIKKEAMA_KYNNYS = 0.9;

export type Poikkeama = {
  alku: number;
  loppu: number;
  suunta: 1 | -1;
  huippu: { vuosi: number; d: number };
  /** osuus käyrän vuosista, joilla |Δ| on pienempi kuin huipun */
  harvinaisuus: number;
};

/** Peili 1:n poikkeamasääntö peili 2:n muutokselle: |Δ| yli 90. persentiilin, peräkkäiset vuodet jaksoksi. */
export function poikkeamat(arvot: (number | null)[], eka = ALKU): Poikkeama[] {
  const ms = kaikkiMuutokset(arvot, eka);
  if (!ms.length) return [];
  const abs = ms.map((m) => Math.abs(m.d)).sort((a, b) => a - b);
  const q = abs[Math.min(abs.length - 1, Math.floor(POIKKEAMA_KYNNYS * abs.length))]!;
  const harv = (d: number) => ms.filter((m) => Math.abs(m.d) < Math.abs(d)).length / ms.length;
  const out: Poikkeama[] = [];
  let cur: Poikkeama | null = null;
  for (const m of ms) {
    if (Math.abs(m.d) <= q) {
      cur = null;
      continue;
    }
    const suunta = m.d > 0 ? 1 : -1;
    if (cur && cur.suunta === suunta && m.vuosi === cur.loppu + 1) {
      cur.loppu = m.vuosi;
      if (Math.abs(m.d) > Math.abs(cur.huippu.d)) cur.huippu = m;
    } else {
      cur = { alku: m.vuosi, loppu: m.vuosi, suunta, huippu: m, harvinaisuus: 0 };
      out.push(cur);
    }
  }
  for (const p of out) p.harvinaisuus = harv(p.huippu.d);
  return out;
}

export const VERROKKI_NIMI: Record<Maa, string> = {
  FIN: "Suomi",
  SWE: "Ruotsi",
  DNK: "Tanska",
  NOR: "Norja",
};
export const VERROKKI_VIIVA: Record<Maa, string | undefined> = {
  FIN: undefined,
  SWE: undefined,
  DNK: "7 4",
  NOR: "2 3",
};

/** Kuhunkin erikseen: teemakäyrät Suomi–verrokki-pareille. */
export function erikseen(verrokit: Maa[]): { maa: Maa; kayrat: Erokayra[] }[] {
  return verrokit.map((maa) => ({ maa, kayrat: teemaKayrat(["FIN", maa]) }));
}

export type Tapahtuma3 = Omit<Tapahtuma, "lahde"> & {
  lahde: Tapahtuma["lahde"] | "jst";
  maa?: Maa;
};

/** JST:n pankkikriisien alkuvuodet tapahtumina (kriisit ja sokit -joukko, oma kaista). */
export const PANKKIKRIISIT: Tapahtuma3[] = (Object.entries(T_KRIISIT) as [Maa, number[]][])
  .flatMap(([maa, vs]) =>
    vs.map((v): Tapahtuma3 => ({
      avain: `jst:${maa}:${v}`,
      kaista: "kriisi",
      vuosi: v,
      loppu: v,
      nimi: `Pankkikriisi alkaa: ${VERROKKI_NIMI[maa]}`,
      laji: "pankkikriisi (JST)",
      teksti: "",
      seuraus: "",
      paino: maa === "FIN" ? 4 : 3,
      teemat: ["Rahoitus"],
      lahde: "jst",
      maa,
    })),
  )
  .filter((t) => t.vuosi >= ALKU && t.vuosi <= LOPPU)
  .sort((a, b) => a.vuosi - b.vuosi);

export const KAIKKI_TAPAHTUMAT: Tapahtuma3[] = [...TAPAHTUMAT, ...PANKKIKRIISIT].sort(
  (a, b) => a.vuosi - b.vuosi || b.paino - a.paino,
);

export const lahella3 = (t: Tapahtuma3, vuosi: number) => lahella(t as Tapahtuma, vuosi);
export const perustaso3 = (alku: number) =>
  perustaso(alku, LOPPU, KAIKKI_TAPAHTUMAT as Tapahtuma[]);

/** Teemaselitteet (docs/ohjeet/julkinen-talous-merkki-ja-teemajako.md, kohta 5). */
export const SELITTEET: Readonly<Record<string, string>> = {
  "Julkisen talouden tasapaino":
    "Ylempänä: Suomessa enemmän alijäämää ja velkaa suhteessa BKT:hen kuin verrokeilla. Alijäämä on esitetty positiivisena (lähteen ylijäämäsarja käännetty). Velka on bruttovelkaa: julkisia varoja ei ole vähennetty.",
  "Julkisen sektorin koko":
    "Ylempänä: Suomessa suuremmat julkiset menot, tulot ja verotulot suhteessa BKT:hen. Suurempi ei tarkoita parempaa eikä huonompaa.",
};
export const NORJA_VAROITUS =
  "Norjan julkinen talous on öljytulojen ja valtion rahaston takia poikkeuksellinen: suuri ylijäämä ja bruttovelka, jota vastaavat moninkertaiset varat. Vertailu Norjaan liioittelee Suomen eroa.";
/** Selitteet käyrälle; Norjan varoitus tasapaino-teemaan, kun Norja on verrokkina. */
export function selitteet(id: string, maat: Maa[]): string[] {
  const out = SELITTEET[id] ? [SELITTEET[id]!] : [];
  if (id === "Julkisen talouden tasapaino" && maat.includes("NOR")) out.push(NORJA_VAROITUS);
  return out;
}

/** Kulttuurin ja urheilun merkkipaalut (TTT): taustamerkintöjä, eivät perustasossa. */
export const MERKIT: Merkkipaalu[] = MERKKIPAALUT;
export const merkkiLahella = (t: Merkkipaalu, vuosi: number, ikkuna = IKKUNA) => Math.abs(t.v - vuosi) <= ikkuna;

/** Alkaen-painikkeet. */
export const JAKSOT = [1850, 1900, 1950, 1990];
/** Käyrän ensimmäinen havaittu vuosi. */
export const alkuvuosi = (a: (number | null)[]) => {
  const i = a.findIndex((v) => v != null);
  return i < 0 ? null : ALKU + i;
};
/** Vasemman luettelon käyrät: alkavat ennen seuraavan Alkaen-painikkeen vuotta (viimeisellä kaikki). */
export function jaksonKayrat<K extends Pick<Erokayra, "arvot">>(ks: K[], alku: number): K[] {
  const raja = JAKSOT.find((v) => v > alku) ?? Infinity;
  return ks.filter((k) => {
    const a = alkuvuosi(k.arvot);
    return a !== null && a < raja;
  });
}

/** Kaistan nimilappu: "Ahon hallitus" → "Ahon", "Paasion II hallitus" → "Paasion II" (genetiivi säilyy). */
export const lyhytHallitus = (nimi: string) => nimi.replace(/ hallitus$/, "");

/** Otsikko: käyrä, jonka viimeisin arvo on itseisarvoltaan suurin. */
export function karki(ks: Erokayra[]): { k: Erokayra; vuosi: number; v: number } | null {
  let best: { k: Erokayra; vuosi: number; v: number } | null = null;
  for (const k of ks) {
    const p = viimeisin(k.arvot);
    if (p && (!best || Math.abs(p.v) > Math.abs(best.v))) best = { k, ...p };
  }
  return best;
}

// --- Lähentyminen ja erkaantuminen (docs/pohjoismainen-peili-3.md, lisäys 18.12.2026)
export const LAHENTYMINEN = { jakso: 5, vali: 20, minJakso: 3, raja: 0.15, puoli: 0.1 } as const;

const etaisyysMuisti = new Map<string, (number | null)[]>();
/** Etäisyys: sarjojen |k|-arvojen keskiarvo vuosittain, kun vähintään puolet (ja 2, min1-teemoissa 1) on havaittu. */
export function etaisyys(k: Pick<Erokayra, "id" | "sarjat">, maat: Maa[]): (number | null)[] {
  const key = `${k.id}|${k.sarjat.map((s) => s.id).join()}|${maat.join()}`;
  const old = etaisyysMuisti.get(key);
  if (old) return old;
  const pienin = MIN1.has(k.id) ? 1 : 2;
  const min = Math.max(pienin, Math.ceil(k.sarjat.length / 2));
  const ks = k.sarjat.map((s) => kayra(rivi(s, maat)));
  const out = VUODET.map((_, t) => {
    const ok = ks.map((r) => r[t]).filter((v): v is number => v != null);
    return ok.length >= min ? ok.reduce((a, b) => a + Math.abs(b), 0) / ok.length : null;
  });
  etaisyysMuisti.set(key, out);
  return out;
}

/** Jakson keskiarvo vuosilta loppu−4…loppu; null, jos havaintoja on alle kolme. */
export function jaksoKa(a: (number | null)[], loppu: number, eka = ALKU): number | null {
  const xs: number[] = [];
  for (let v = loppu - LAHENTYMINEN.jakso + 1; v <= loppu; v++) {
    const x = a[v - eka];
    if (x != null) xs.push(x);
  }
  return xs.length >= LAHENTYMINEN.minJakso ? xs.reduce((p, q) => p + q, 0) / xs.length : null;
}

export type Suunta = "erkaantunut" | "ennallaan" | "lahentynyt";
export type Lahentyminen = {
  k: Erokayra;
  ennen: number;
  nyt: number;
  d: number;
  suunta: Suunta;
  /** Suomi siirtyi verrokkien toiselle puolelle (käyrän jaksokeskiarvot eri puolilla, |x| ≥ 0,1). */
  puoliVaihtui: boolean;
};
/** Etäisyyden muutos 20 vuodessa (viiden vuoden jaksot); null, jos ei laskettavissa. */
export function lahentyminen(k: Erokayra, maat: Maa[], vuosi: number): Lahentyminen | null {
  const e = etaisyys(k, maat);
  const nyt = jaksoKa(e, vuosi);
  const ennen = jaksoKa(e, vuosi - LAHENTYMINEN.vali);
  if (nyt === null || ennen === null) return null;
  const d = nyt - ennen;
  const suunta: Suunta = d <= -LAHENTYMINEN.raja ? "lahentynyt" : d >= LAHENTYMINEN.raja ? "erkaantunut" : "ennallaan";
  const a = jaksoKa(k.arvot, vuosi - LAHENTYMINEN.vali);
  const b = jaksoKa(k.arvot, vuosi);
  const puoliVaihtui =
    a !== null && b !== null && Math.sign(a) !== Math.sign(b) && Math.min(Math.abs(a), Math.abs(b)) >= LAHENTYMINEN.puoli;
  return { k, ennen, nyt, d, suunta, puoliVaihtui };
}
