// Pohjoismaiden pitkien sarjojen täydennys GMD-otteeseen: tuottavuus, työ, koulutus, rahoitus,
// tulonjako ja väestö. Aineisto: src/data/pohjoismaat-taydennys.json (scripts/pohjoismaat-taydennys/build.py).
// Lähteet, rajaukset ja lisenssit: docs/pohjoismaat-taydennys.md.
import raw from "@/data/pohjoismaat-taydennys.json";
import type { Maa, Piste, Vertailu } from "./pohjoismaat-macro";

export type TaydennysMuuttuja = {
  id: string;
  nimi: string;
  yksikko: string;
  ryhma: string;
  vertailu: Exclude<Vertailu, "kriisi">;
  lahde: string;
  huom: string;
};
type Lahde = { nimi: string; viite: string; url: string; sha256?: string | Record<string, string> };
type Aineisto = {
  lahteet: Record<string, Lahde>;
  ensimmainen: number;
  viimeinen: number;
  maat: { id: Maa; nimi: string }[];
  ryhmat: { id: string; nimi: string }[];
  muuttujat: TaydennysMuuttuja[];
  sarjat: Record<string, Record<string, (number | null)[]>>;
  /** JST crisisJST: pankkikriisien alkuvuodet maittain */
  kriisit: Record<Maa, number[]>;
};

const DATA = raw as unknown as Aineisto;

export const TAYDENNYS_DOC = "docs/pohjoismaat-taydennys.md";
export const T_LAHTEET = DATA.lahteet;
export const T_ENSIMMAINEN = DATA.ensimmainen;
export const T_VIIMEINEN = DATA.viimeinen;
export const T_RYHMAT = DATA.ryhmat;
export const T_MUUTTUJAT = DATA.muuttujat;
/** Pankkikriisien alkuvuodet (JST R6 crisisJST, –2020). */
export const T_KRIISIT = DATA.kriisit;

export function tMuuttuja(id: string): TaydennysMuuttuja | undefined {
  return DATA.muuttujat.find((m) => m.id === id);
}

export function tArvo(maa: Maa, id: string, vuosi: number): number | null {
  return DATA.sarjat[maa]?.[id]?.[vuosi - DATA.ensimmainen] ?? null;
}

/** Maan sarja havaintoina; puuttuvat vuodet jäävät pois (mitään ei interpoloida). */
export function tSarja(maa: Maa, id: string): Piste[] {
  const out: Piste[] = [];
  (DATA.sarjat[maa]?.[id] ?? []).forEach((arvo, i) => {
    if (arvo !== null) out.push({ vuosi: DATA.ensimmainen + i, arvo });
  });
  return out;
}

/** Vuodet, joilta kaikilla annetuilla mailla on havainto. */
export function tYhteisetVuodet(id: string, maat: Maa[]): number[] {
  const out: number[] = [];
  for (let y = DATA.ensimmainen; y <= DATA.viimeinen; y++) {
    if (maat.every((m) => tArvo(m, id, y) !== null)) out.push(y);
  }
  return out;
}
