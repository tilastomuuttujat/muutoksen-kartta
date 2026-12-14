// Poikkeamakäyrät: Suomen ero verrokkeihin samalla asteikolla.
// Säännöt: docs/poikkeamakayrat.md (muutokset sinne ensin).
import type { Maa } from "./pohjoismaat-macro";
import {
  ALKU,
  KLUSTERIT,
  LOPPU,
  MITTARIT,
  VUODET,
  ruudukko,
  suunnattu,
  type Mittari,
  type Verrokki,
} from "./klusterit";
import { TAPAHTUMAT } from "./tapahtumakaista";

export const POIKKEAMA_DOC = "docs/poikkeamakayrat.md";
export const IKKUNA = 5;
export const KYNNYS = 0.9;
export const VERTAILUSADE = 20;

/** Yhteinen jakaja: suunnattujen erojen 90. persentiili kuhunkin verrokkiin erikseen. */
export const ASTEIKKO: Record<string, number> = ruudukko(["SWE", "DNK", "NOR"], true).q;

export type Kayra = { id: string; nimi: string; arvotettu: boolean; mittarit: Mittari[] };
export const KAYRAT: Kayra[] = [
  {
    id: "yht",
    nimi: "Kokonaisuus",
    arvotettu: true,
    mittarit: MITTARIT.filter((m) => m.suunta !== 0),
  },
  ...KLUSTERIT.map((k) => {
    const arv = k.mittarit.filter((m) => m.suunta !== 0);
    return {
      id: k.id,
      nimi: k.nimi,
      arvotettu: arv.length > 0,
      mittarit: arv.length ? arv : k.mittarit,
    };
  }),
];

export function skaalattu(m: Mittari, maat: Maa[], vuosi: number): number | null {
  const g = suunnattu(m, maat, vuosi);
  return g === null ? null : Math.max(-1, Math.min(1, g / (ASTEIKKO[m.id] || 1)));
}

/** Käyrän arvo vuosittain (−1…1); null, jos alle puolet mittareista on havaittu. */
export function sarja(k: Kayra, maat: Maa[]): (number | null)[] {
  const min = Math.ceil(k.mittarit.length / 2);
  return VUODET.map((y) => {
    const xs = k.mittarit.map((m) => skaalattu(m, maat, y)).filter((v): v is number => v !== null);
    return xs.length && xs.length >= min ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  });
}

const valimuisti = new Map<string, (number | null)[]>();
export function sarjaMuistista(k: Kayra, maat: Verrokki[]): (number | null)[] {
  const key = `${k.id}:${maat.join(",")}`;
  let s = valimuisti.get(key);
  if (!s) {
    s = sarja(k, maat);
    valimuisti.set(key, s);
  }
  return s;
}

function ka(s: (number | null)[], a: number, b: number): number | null {
  const xs: number[] = [];
  for (let y = a; y <= b; y++) {
    const v = s[y - ALKU];
    if (v != null) xs.push(v);
  }
  return xs.length >= 3 ? xs.reduce((p, c) => p + c, 0) / xs.length : null;
}

export type Muutos = { t: number; ennen: number; jalkeen: number; d: number };
export function muutokset(s: (number | null)[]): Muutos[] {
  const out: Muutos[] = [];
  for (let t = ALKU; t <= LOPPU; t++) {
    const e = ka(s, t - IKKUNA, t - 1);
    const j = ka(s, t + 1, t + IKKUNA);
    if (e !== null && j !== null) out.push({ t, ennen: e, jalkeen: j, d: j - e });
  }
  return out;
}

export type Jakso = {
  alku: number;
  loppu: number;
  suunta: 1 | -1;
  huippu: Muutos;
  harvinaisuus: number;
};
export function poikkeamat(s: (number | null)[]): Jakso[] {
  const m = muutokset(s);
  const abs = m.map((x) => Math.abs(x.d)).sort((a, b) => a - b);
  const q = abs[Math.floor(KYNNYS * abs.length)] ?? Infinity;
  const out: Jakso[] = [];
  let cur: Jakso | null = null;
  for (const x of m) {
    const f = Math.abs(x.d) > q;
    const sg = x.d > 0 ? 1 : -1;
    if (f && cur && x.t === cur.loppu + 1 && sg === cur.suunta) {
      cur.loppu = x.t;
      if (Math.abs(x.d) > Math.abs(cur.huippu.d)) cur.huippu = x;
    } else if (f) {
      cur = { alku: x.t, loppu: x.t, suunta: sg, huippu: x, harvinaisuus: 0 };
      out.push(cur);
    } else cur = null;
  }
  for (const j of out)
    j.harvinaisuus = abs.filter((v) => v < Math.abs(j.huippu.d)).length / abs.length;
  return out;
}

export const lahella = (y: number, w = IKKUNA) =>
  TAPAHTUMAT.filter((t) => Math.abs(t.vuosi - y) <= w);

/** Keskimääräinen tapahtumien määrä ±IKKUNA v sisällä vuosille y ± VERTAILUSADE. */
export function tavallisesti(y: number): number {
  let s = 0;
  let n = 0;
  for (let x = Math.max(ALKU, y - VERTAILUSADE); x <= Math.min(LOPPU, y + VERTAILUSADE); x++) {
    s += lahella(x).length;
    n++;
  }
  return s / n;
}

/** Otsikko kokonaiskäyrästä (docs/poikkeamakayrat.md, Otsikko). */
export function otsikko(maat: Verrokki[]): string {
  const s = sarjaMuistista(KAYRAT[0]!, maat);
  const nyt = s[s.length - 1];
  const kaksi = maat.length === 2 && maat.includes("SWE") && maat.includes("DNK");
  const yksi = {
    SWE: ["Ruotsista", "Ruotsin"],
    DNK: ["Tanskasta", "Tanskan"],
    NOR: ["Norjasta", "Norjan"],
  } as const;
  const [kenet, kenen] = kaksi
    ? ["Ruotsista ja Tanskasta", "Ruotsin ja Tanskan"]
    : maat.length === 3
      ? ["muista Pohjoismaista", "muiden Pohjoismaiden"]
      : yksi[maat[0]!];
  if (nyt == null) return "Suomen ero Pohjoismaihin samalla asteikolla";
  if (nyt >= 0) return `Suomi on nyt ${kenen} edellä`;
  let y = LOPPU - 1;
  while (y >= ALKU && (s[y - ALKU] == null || s[y - ALKU]! > nyt)) y--;
  return y >= ALKU
    ? `Suomi on nyt kauempana ${kenet} kuin kertaakaan sitten vuoden ${y}`
    : `Suomi on nyt kauempana ${kenet} kuin kertaakaan vuoden ${ALKU} jälkeen`;
}
