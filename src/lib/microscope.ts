// Mikroskooppi (/mikroskooppi): koko skanneriaineiston (src/data/scanner.json) poikkeamat ja käänteet
// vuosittain kahtena tummuuskarttana. Kaksoiskappaleet (dup) ohitetaan. Tummuus = häiriöiden tiheys,
// ei syy-yhteyksiä.
import { SERIES, type ScanSeries } from "@/lib/reflections";

export const Y0 = 1870;
export const Y1 = 2025;
export const MIN_N = 3;

/** Solun tila: null = ei havaintoa, 0 = tavallinen, 1 = käänne, 2 = poikkeama, 3 = molemmat. */
export type Cell = null | 0 | 1 | 2 | 3;
const CODE: Record<string, Cell> = { "0": 0, t: 1, a: 2, b: 3 };

export function cellOf(s: ScanSeries, year: number): Cell {
  const c = s.f[year - s.y0];
  return c === undefined || c === "." ? null : (CODE[c] ?? null);
}

/** Painoarvo tummuudelle: käänne 1, poikkeama 1, molemmat 2. */
export const weight = (c: Cell) => (c === 3 ? 2 : c === 1 || c === 2 ? 1 : 0);

export const LANE_ORDER = [
  "Talous ja rahoitus", "Julkinen talous", "Työ ja tuotanto", "Toimeentulo ja eriarvoisuus",
  "Asuminen ja alueet", "Väestö ja perhe", "Terveys ja hoiva", "Koulutus ja kulttuuri",
  "Rikollisuus ja kontrolli", "Ympäristö ja resurssit", "Muut",
];

export function uniqueOnly(series: ScanSeries[]): ScanSeries[] {
  return series.filter((s) => !s.dup);
}

export type LaneYear = { year: number; n: number; hits: number; density: number };
export type LaneRow = { lane: string; series: number; years: LaneYear[] };

/** Malli A: elämänalueen häiriötiheys vuosittain (painotettu osumasumma / 2·sarjat), jos ≥ MIN_N sarjaa. */
export function laneDensity(series: ScanSeries[], y0 = Y0, y1 = Y1): LaneRow[] {
  const own = uniqueOnly(series);
  return LANE_ORDER.map((lane) => {
    const ls = own.filter((s) => s.lane === lane);
    const years: LaneYear[] = [];
    for (let year = y0; year <= y1; year++) {
      let n = 0, hits = 0, w = 0;
      for (const s of ls) {
        const c = cellOf(s, year);
        if (c === null) continue;
        n++; if (c > 0) hits++; w += weight(c);
      }
      years.push({ year, n, hits, density: n >= MIN_N ? w / (2 * n) : 0 });
    }
    return { lane, series: ls.length, years };
  }).filter((r) => r.series > 0);
}

/** Malli B: kaikki ainutkertaiset sarjat elämänalueittain, alueen sisällä alkuvuoden mukaan. */
export function matrixRows(series: ScanSeries[]): ScanSeries[] {
  const rank = (l: string) => { const i = LANE_ORDER.indexOf(l); return i < 0 ? LANE_ORDER.length : i; };
  return uniqueOnly(series).slice().sort((a, b) => rank(a.lane) - rank(b.lane) || a.y0 - b.y0 || a.t.localeCompare(b.t, "fi"));
}

/** Linssin sisältö: sarjat, joilla on vuonna poikkeama tai käänne (valinnaisesti yhdellä alueella). */
export function hitsAt(series: ScanSeries[], year: number, lane?: string) {
  return uniqueOnly(series)
    .filter((s) => (!lane || s.lane === lane))
    .map((s) => ({ s, c: cellOf(s, year) }))
    .filter((h) => h.c !== null && h.c > 0)
    .sort((a, b) => weight(b.c) - weight(a.c) || a.s.lane.localeCompare(b.s.lane, "fi"));
}

/** Koko aineiston tummimmat vuodet (osuus sarjoista, joilla häiriö), vähintään 20 sarjaa. */
export function darkestYears(series: ScanSeries[], k = 6, y0 = Y0, y1 = Y1) {
  const own = uniqueOnly(series);
  const out: { year: number; n: number; share: number }[] = [];
  for (let year = y0; year <= y1; year++) {
    let n = 0, h = 0;
    for (const s of own) { const c = cellOf(s, year); if (c === null) continue; n++; if (c > 0) h++; }
    if (n >= 20) out.push({ year, n, share: h / n });
  }
  return out.sort((a, b) => b.share - a.share).slice(0, k).sort((a, b) => a.year - b.year);
}

export const ALL = SERIES;
