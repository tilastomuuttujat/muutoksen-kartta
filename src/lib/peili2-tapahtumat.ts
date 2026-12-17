// Pohjoismainen peili 2: tapahtumat erokäyrien alla ja käyrän muutos tarkasteluvuoden ympärillä.
// Säännöt: docs/pohjoismainen-peili-2.md (lisäys "tapahtumat käyrien alla"). Ei uutta aineistoa:
// kartan ilmiöt (murros-data.json) sekä lait, päätökset ja hallitukset (tapahtumat.json).
import murros from "@/data/murros-data.json";
import tapahtumat from "@/data/tapahtumat.json";
import type { Maa } from "./pohjoismaat-macro";
import { ALKU, LOPPU, kayra, rivi, type Erokayra, type Sarja } from "./peili2";

export type Kaista = "kriisi" | "paatos" | "muutos" | "laki";
export const KAISTAT: { id: Kaista; nimi: string }[] = [
  { id: "kriisi", nimi: "Kriisit ja sokit" },
  { id: "paatos", nimi: "Uudistukset ja päätökset" },
  { id: "muutos", nimi: "Pitkät muutokset" },
  { id: "laki", nimi: "Lait" },
];
export type Tapahtuma = {
  avain: string;
  kaista: Kaista;
  vuosi: number;
  /** viimeinen vuosi; sama kuin vuosi, jos tapahtuma on yksittäinen */
  loppu: number;
  nimi: string;
  laji: string;
  /** mistä oli kyse */
  teksti: string;
  /** kartan kirjaama pitkä vaikutus (toimituksellinen) */
  seuraus: string;
  /** 3–5, kartan tärkeysluokka; laeilla 3 */
  paino: number;
  /** Excelin teemat, joiden aihepiiriin tapahtuma kuuluu (tulkinta) */
  teemat: string[];
  lahde: "kartta" | "lakikartta" | "selitysatlas";
};
export type Hallitus = { nro: number; nimi: string; alku: string; loppu: string | null };

export const IKKUNA = 3;
export const SIIVU = 5;
export const MIN_SIIVU = 3;
export const TAVALLINEN = 0.8;
export const PITKA_KRIISI = 10;
export const KAANNE_VALI = 8;

/** Kartan aluesanat → Excelin teema (tulkinta, vain listan järjestämiseen). */
export const AIHEET: Record<string, string[]> = {
  Talous: ["talous", "maailmantalous"],
  Tuotanto: ["teollisuus", "metsätalous", "maatalous", "yritykset"],
  Työ: ["työ", "työttömyys", "työmarkkinat"],
  "Kysyntä ja ulkomaankauppa": ["vienti", "kauppa", "EU"],
  "Hinnat ja korot": ["raha", "inflaatio"],
  Rahoitus: ["rahoitus", "pankit", "velka"],
  "Julkisen sektorin koko": ["julkinen talous", "valtiontalous"],
  "Julkisen talouden tasapaino": ["julkinen talous", "valtiontalous", "velka"],
  "Julkiset menot tehtävittäin": ["julkinen talous", "valtiontalous"],
  Verotus: ["verotus"],
  Tulonjako: ["eriarvoisuus", "toimeentulo", "köyhyys"],
  Hyvinvointi: ["terveys", "hyvinvointi", "sosiaaliturva", "hoiva", "sosiaalivakuutus", "hyvinvointivaltio", "eläke", "sosiaalihuolto"],
  Koulutus: ["koulutus", "sivistys"],
  Osaaminen: ["osaaminen", "tutkimus"],
  Teknologia: ["teknologia", "digitalisaatio", "tekoäly"],
  Väestö: ["väestö", "perhe", "perheet", "lapset", "kaupungistuminen"],
  Energia: ["energia", "ilmasto", "ympäristö"],
  Instituutiot: ["hallinto", "demokratia", "oikeudet", "instituutiot", "oikeusvaltio"],
  Turvallisuus: ["turvallisuus", "huoltovarmuus", "puolustus"],
};
/** Lain nimestä haettavat sananosat → teema (tulkinta). */
export const LAKISANAT: Record<string, string[]> = {
  Työ: ["työ", "vuosiloma", "palkka"],
  Koulutus: ["koulu", "oppivelvollis", "ammatilli"],
  Verotus: ["vero"],
  Hyvinvointi: ["eläke", "sairaus", "terveyd", "sosiaali", "lapsilisä", "huolto", "äitiys", "päivähoi"],
  Tuotanto: ["elinkeino"],
  Instituutiot: ["kunnallis", "perustuslaki", "hallitusmuoto"],
};
/** Päätökset ja sokit, jotka ovat jo kartan ilmiöinä. */
export const KAKSOISKAPPALEET = ["D01", "D03", "D04", "X02"];

type Solmu = {
  id: string;
  title: string;
  year: number;
  year_end: number | null;
  type: string;
  domains: string[];
  importance: number;
  problem: string | null;
  long_effect: string | null;
};
type Laki = { id: string; vuosi: number; pvm: string | null; laji: string; nimi: string; huom: string };
type Paatos = { id: string; vuosi: number; laji: string; nimi: string; kuvaus: string };

const N = (murros as unknown as { nodes: Solmu[] }).nodes;
const T = tapahtumat as unknown as { lait: Laki[]; paatokset: Paatos[]; hallitukset: Hallitus[] };

const KAISTA_LAJI: Record<string, Kaista> = {
  kriisi: "kriisi",
  uudistus: "paatos",
  instituutio: "paatos",
  tapahtuma: "paatos",
  onnistuminen: "paatos",
  rakennemuutos: "muutos",
  "pitkä kaari": "muutos",
  "teknologinen murros": "muutos",
  väestömuutos: "muutos",
};
const teematOf = (sanat: string[]) =>
  Object.entries(AIHEET)
    .filter(([, lista]) => lista.some((x) => sanat.includes(x)))
    .map(([t]) => t);
const lakiTeemat = (nimi: string) => {
  const n = nimi.toLowerCase();
  return Object.entries(LAKISANAT)
    .filter(([, lista]) => lista.some((x) => n.includes(x)))
    .map(([t]) => t);
};

export const TAPAHTUMAT: Tapahtuma[] = [
  ...N.flatMap((n): Tapahtuma[] => {
    const k0 = KAISTA_LAJI[n.type];
    if (!k0 || n.year < ALKU || n.year > LOPPU) return [];
    const loppu = Math.max(n.year, n.year_end ?? n.year);
    const kaista: Kaista = k0 === "kriisi" && loppu - n.year > PITKA_KRIISI ? "muutos" : k0;
    return [
      {
        avain: `kartta:${n.id}`,
        kaista,
        vuosi: n.year,
        loppu,
        nimi: n.title,
        laji: n.type,
        teksti: n.problem ?? "",
        seuraus: n.long_effect ?? "",
        paino: n.importance,
        teemat: teematOf(n.domains ?? []),
        lahde: "kartta",
      },
    ];
  }),
  ...T.paatokset
    .filter((p) => !KAKSOISKAPPALEET.includes(p.id))
    .map(
      (p): Tapahtuma => ({
        avain: `paatos:${p.id}`,
        kaista: p.laji === "ulkoinen" ? "kriisi" : "paatos",
        vuosi: p.vuosi,
        loppu: p.vuosi,
        nimi: p.nimi,
        laji: p.laji === "ulkoinen" ? "ulkoinen sokki" : "päätös",
        teksti: p.kuvaus,
        seuraus: "",
        paino: 4,
        teemat: [],
        lahde: "selitysatlas",
      }),
    ),
  ...T.lait.map(
    (l): Tapahtuma => ({
      avain: `laki:${l.id}`,
      kaista: "laki",
      vuosi: l.vuosi,
      loppu: l.vuosi,
      nimi: l.nimi,
      laji: `${l.laji === "voimaan" ? "voimaan" : "annettu"} · ${l.id}`,
      teksti: l.huom,
      seuraus: "",
      paino: 3,
      teemat: lakiTeemat(l.nimi),
      lahde: "lakikartta",
    }),
  ),
]
  .filter((t) => t.vuosi >= ALKU && t.vuosi <= LOPPU)
  .sort((a, b) => a.vuosi - b.vuosi || b.paino - a.paino || a.nimi.localeCompare(b.nimi, "fi"));

export const HALLITUKSET: Hallitus[] = T.hallitukset;
/** Hallitus, joka istui vuoden puolivälissä (1.7.). */
export function hallitus(vuosi: number): Hallitus | null {
  const p = `${vuosi}-07-01`;
  return HALLITUKSET.find((h) => h.alku <= p && (h.loppu === null || p < h.loppu)) ?? null;
}
/** Päivämäärä vuosilukuna desimaaleineen (piirtoa varten). */
export const murto = (pvm: string) => {
  const [y = 0, m = 1, d = 1] = pvm.split("-").map(Number);
  return y + (m - 1) / 12 + (d - 1) / 365;
};

/** Onko tapahtuma tarkasteluvuoden lähellä: alku ±3 v, tai kriisi käynnissä. */
export function lahella(t: Tapahtuma, vuosi: number): boolean {
  if (Math.abs(t.vuosi - vuosi) <= IKKUNA) return true;
  return t.kaista === "kriisi" && t.vuosi <= vuosi && vuosi <= t.loppu;
}
export const lahiTapahtumat = (vuosi: number, lista: Tapahtuma[] = TAPAHTUMAT) =>
  lista.filter((t) => lahella(t, vuosi));
export const kaynnissa = (t: Tapahtuma, vuosi: number) =>
  t.loppu > t.vuosi && t.vuosi < vuosi - IKKUNA && vuosi <= t.loppu;

export type Perustaso = { keski: number; min: number; max: number; osuus: number; vuosia: number };
/** Montako tapahtumaa osuu ikkunaan keskimäärin, ja kuinka usein lähellä on kriisi, sokki, uudistus tai päätös. */
export function perustaso(alku: number, loppu = LOPPU, lista: Tapahtuma[] = TAPAHTUMAT): Perustaso {
  const maarat: number[] = [];
  let iso = 0;
  for (let v = alku; v <= loppu; v++) {
    const l = lahiTapahtumat(v, lista);
    maarat.push(l.length);
    if (l.some((t) => t.kaista === "kriisi" || t.kaista === "paatos")) iso++;
  }
  const n = maarat.length || 1;
  return {
    keski: maarat.reduce((a, b) => a + b, 0) / n,
    min: Math.min(...maarat),
    max: Math.max(...maarat),
    osuus: iso / n,
    vuosia: maarat.length,
  };
}

const ka = (a: (number | null)[], i0: number, i1: number): number | null => {
  let s = 0;
  let n = 0;
  for (let i = Math.max(0, i0); i <= i1 && i < a.length; i++) {
    const v = a[i];
    if (v != null) {
      s += v;
      n++;
    }
  }
  return n >= MIN_SIIVU ? s / n : null;
};
export type Muutos = { ennen: number; jalkeen: number; d: number };
/** Käyrän muutos vuoden ympärillä: keskiarvo t+1…t+5 miinus keskiarvo t−5…t−1 (vähintään 3 havaintoa kummassakin). */
export function muutos(arvot: (number | null)[], vuosi: number, eka = ALKU): Muutos | null {
  const i = vuosi - eka;
  const ennen = ka(arvot, i - SIIVU, i - 1);
  const jalkeen = ka(arvot, i + 1, i + SIIVU);
  return ennen === null || jalkeen === null ? null : { ennen, jalkeen, d: jalkeen - ennen };
}
/** Kaikkien vuosien |Δ| samalle käyrälle (perusjoukko tavallisuudelle). */
export function kaikkiMuutokset(arvot: (number | null)[], eka = ALKU): { vuosi: number; d: number }[] {
  const out: { vuosi: number; d: number }[] = [];
  arvot.forEach((_, i) => {
    const m = muutos(arvot, eka + i, eka);
    if (m) out.push({ vuosi: eka + i, d: m.d });
  });
  return out;
}
/** Osuus käyrän vuosista, joilla kymmenen vuoden muutos on itseisarvoltaan pienempi. */
export function tavallisuus(arvot: (number | null)[], vuosi: number, eka = ALKU): number | null {
  const m = muutos(arvot, vuosi, eka);
  if (!m) return null;
  const kaikki = kaikkiMuutokset(arvot, eka);
  return kaikki.filter((x) => Math.abs(x.d) < Math.abs(m.d)).length / kaikki.length;
}

export type Kaanne = { id: string; nimi: string; vuosi: number; d: number; tav: number };
/**
 * Suurimmat muutokset: enintään n vuotta suurimman |Δ|:n mukaan, vähintään 8 vuoden välein.
 * Mukaan vain muutokset, jotka ovat suurempia kuin 80 % saman käyrän kaikista muutoksista.
 */
export function kaanteet(kayrat: Pick<Erokayra, "id" | "nimi" | "arvot">[], alku: number, n = 6): Kaanne[] {
  const kaikki = kayrat
    .flatMap((k) => {
      const ms = kaikkiMuutokset(k.arvot);
      return ms.map((m) => ({
        id: k.id,
        nimi: k.nimi,
        ...m,
        tav: ms.filter((x) => Math.abs(x.d) < Math.abs(m.d)).length / ms.length,
      }));
    })
    .filter((m) => m.vuosi >= alku && m.tav >= TAVALLINEN)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d) || a.vuosi - b.vuosi);
  const out: Kaanne[] = [];
  for (const m of kaikki) {
    if (out.length >= n) break;
    if (out.every((o) => Math.abs(o.vuosi - m.vuosi) >= KAANNE_VALI)) out.push(m);
  }
  return out.sort((a, b) => a.vuosi - b.vuosi);
}

export type Ajuri = { s: Sarja; d: number };
/** Sarjat, joiden oman skaalatun eron muutos on suurin samalla ikkunalla (kirjanpitoa, ei selitys). */
export function ajurit(sarjat: Sarja[], maat: Maa[], vuosi: number, n = 3): Ajuri[] {
  return sarjat
    .flatMap((s) => {
      const m = muutos(kayra(rivi(s, maat)), vuosi);
      return m ? [{ s, d: m.d }] : [];
    })
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d))
    .slice(0, n);
}

/** Järjestys paneelissa: sama aihepiiri ensin, sitten tärkeys, sitten läheisyys vuoteen. */
export function jarjesta(lista: Tapahtuma[], vuosi: number, teemat: string[]): Tapahtuma[] {
  const osuu = (t: Tapahtuma) => (t.teemat.some((x) => teemat.includes(x)) ? 1 : 0);
  return [...lista].sort(
    (a, b) =>
      osuu(b) - osuu(a) || b.paino - a.paino || Math.abs(a.vuosi - vuosi) - Math.abs(b.vuosi - vuosi) || a.vuosi - b.vuosi,
  );
}
