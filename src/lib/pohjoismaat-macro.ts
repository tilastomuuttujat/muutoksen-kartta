// Pohjoismaiden pitkät makrosarjat (Global Macro Database 2026_09), neljä maata 1860–2024.
// Aineisto: src/data/pohjoismaat-macro.json, tehty skriptillä scripts/pohjoismaat-macro/build.py.
// Säännöt: docs/pohjoismaat-macro.md.
import raw from "@/data/pohjoismaat-macro.json";

export type Maa = "FIN" | "SWE" | "NOR" | "DNK";
/** taso = tasoja voi verrata maiden välillä; oma = vertaa vain muutosta omasta perusvuodesta; kriisi = 0/1 */
export type Vertailu = "taso" | "oma" | "kriisi";
export type Muuttuja = { id: string; nimi: string; yksikko: string; ryhma: string; vertailu: Vertailu };
export type Piste = { vuosi: number; arvo: number };

type Aineisto = {
  lahde: { nimi: string; julkaisu: string; tiedosto: string; sha256: string; viite: string; osoite: string };
  ensimmainen: number;
  viimeinen: number;
  maat: { id: Maa; nimi: string }[];
  ryhmat: { id: string; nimi: string }[];
  muuttujat: Muuttuja[];
  sarjat: Record<string, Record<string, (number | null)[]>>;
};

const DATA = raw as unknown as Aineisto;

export const LAHDE = DATA.lahde;
export const ENSIMMAINEN = DATA.ensimmainen;
export const VIIMEINEN = DATA.viimeinen;
export const MAAT = DATA.maat;
export const RYHMAT = DATA.ryhmat;
export const MUUTTUJAT = DATA.muuttujat;
export const VERROKIT: Maa[] = ["SWE", "NOR", "DNK"];

export function muuttuja(id: string): Muuttuja | undefined {
  return MUUTTUJAT.find((m) => m.id === id);
}

/** Maan sarja havaintoina; puuttuvat vuodet jäävät pois. */
export function sarja(maa: Maa, id: string): Piste[] {
  const arvot = DATA.sarjat[maa]?.[id] ?? [];
  const out: Piste[] = [];
  arvot.forEach((arvo, i) => {
    if (arvo !== null) out.push({ vuosi: ENSIMMAINEN + i, arvo });
  });
  return out;
}

export function arvo(maa: Maa, id: string, vuosi: number): number | null {
  return DATA.sarjat[maa]?.[id]?.[vuosi - ENSIMMAINEN] ?? null;
}

/** Ensimmäinen ja viimeinen havaintovuosi sekä havaintojen määrä. */
export function kattavuus(maa: Maa, id: string): { alku: number; loppu: number; n: number } | null {
  const s = sarja(maa, id);
  const eka = s[0];
  const vika = s[s.length - 1];
  return eka && vika ? { alku: eka.vuosi, loppu: vika.vuosi, n: s.length } : null;
}

/** Vuodet, joilta kaikilla annetuilla mailla on havainto. */
export function yhteisetVuodet(id: string, maat: Maa[] = MAAT.map((m) => m.id)): number[] {
  const out: number[] = [];
  for (let v = ENSIMMAINEN; v <= VIIMEINEN; v++) {
    if (maat.every((m) => arvo(m, id, v) !== null)) out.push(v);
  }
  return out;
}

/**
 * Sarja indeksinä (perusvuosi = 100). Tarkoitettu "oma"-muuttujille (kansallinen valuutta,
 * maakohtaiset indeksit), joiden tasoja ei voi verrata maiden välillä. Palauttaa tyhjän,
 * jos perusvuodelta ei ole havaintoa tai se on nolla.
 */
export function indeksi(maa: Maa, id: string, perusvuosi: number): Piste[] {
  const perus = arvo(maa, id, perusvuosi);
  if (perus === null || perus === 0) return [];
  return sarja(maa, id).map((p) => ({ vuosi: p.vuosi, arvo: (p.arvo / perus) * 100 }));
}

/**
 * Suomi miinus verrokkimaiden (Ruotsi, Norja, Tanska) keskiarvo niiltä vuosilta, joilta kaikilla
 * neljällä on havainto. Vain "taso"-muuttujille; muille palauttaa tyhjän.
 */
export function eroVerrokkeihin(id: string): Piste[] {
  if (muuttuja(id)?.vertailu !== "taso") return [];
  return yhteisetVuodet(id).map((vuosi) => {
    const muut = VERROKIT.map((m) => arvo(m, id, vuosi) ?? 0);
    const ka = muut.reduce((a, b) => a + b, 0) / muut.length;
    return { vuosi, arvo: (arvo("FIN", id, vuosi) ?? 0) - ka };
  });
}

/** Vuodet, joille aineisto merkitsee kriisin (BankingCrisis, CurrencyCrisis, SovDebtCrisis). */
export function kriisivuodet(maa: Maa, id: string): number[] {
  if (muuttuja(id)?.vertailu !== "kriisi") return [];
  return sarja(maa, id)
    .filter((p) => p.arvo === 1)
    .map((p) => p.vuosi);
}
