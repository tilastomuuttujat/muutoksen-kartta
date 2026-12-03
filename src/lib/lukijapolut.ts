// Lukijapolkujen julkaisut: peruskoulu, kaupungistuminen ja 1990-luvun lama.
// Kaikki tekstissä lainatut luvut lasketaan täällä sivuston aineistoista ja tarkistetaan lukijapolut.test.ts:ssä.
// Lähteet: src/data/indicators.json, murros-data.json (StatFin-sarjat), lukijapolut.json (StatFin 115d, 11ra, 115x),
// varaa-lahtea.json (StatFin 11ad) ja lukot.json (docs/lukot.md).
import indicators from "@/data/indicators.json";
import raw from "@/data/murros-data.json";
import lp from "@/data/lukijapolut.json";
import { LOCKS, lockChart } from "./paatokset";
import { MIGRATION, internalRate } from "./varaa-lahtea";

export type Pt = [number, number];
const IND = new Map((indicators as unknown as { indicators: { key: string; values: Pt[] }[] }).indicators.map((x) => [x.key, x.values]));
const SER = new Map((raw as unknown as { series: { key: string; values: Pt[] }[] }).series.map((x) => [x.key, x.values]));
export const ind = (k: string) => IND.get(k)!;
export const ser = (k: string) => SER.get(k)!;
export const at = (s: Pt[], y: number) => s.find(([a]) => a === y)?.[1];
const range = (s: Pt[], a: number, b: number) => s.filter(([y]) => y >= a && y <= b);

type LP = { regions: Record<string, string>; tertiary: Record<string, Pt[]>; population: Record<string, Pt[]>; employment: Record<string, Pt[]>; unemployment: Record<string, Pt[]>; source: string };
const D = lp as unknown as LP;
export const REGION_SOURCE = D.source;
export const REGIONS = Object.keys(D.regions).filter((k) => k !== "SSS");
export const regionName = (k: string) => D.regions[k]!;

/** Spearmanin järjestyskorrelaatio (tasatulokset keskiarvosijoin). */
export function spearman(a: number[], b: number[]): number {
  const rank = (v: number[]) => {
    const o = v.map((x, i) => [x, i] as const).sort((p, q) => p[0] - q[0]);
    const r = new Array<number>(v.length);
    for (let i = 0; i < o.length;) {
      let j = i; while (j + 1 < o.length && o[j + 1]![0] === o[i]![0]) j++;
      for (let k = i; k <= j; k++) r[o[k]![1]] = (i + j) / 2 + 1;
      i = j + 1;
    }
    return r;
  };
  const ra = rank(a), rb = rank(b), n = a.length, ma = ra.reduce((s, x) => s + x, 0) / n, mb = rb.reduce((s, x) => s + x, 0) / n;
  let c = 0, va = 0, vb = 0;
  for (let i = 0; i < n; i++) { c += (ra[i]! - ma) * (rb[i]! - mb); va += (ra[i]! - ma) ** 2; vb += (rb[i]! - mb) ** 2; }
  return c / Math.sqrt(va * vb);
}

// ---------------- Peruskoulu ----------------
export const TERTIARY = D.tertiary;
export const TERT_YEARS = [TERTIARY["SSS"]![0]![0], TERTIARY["SSS"]!.at(-1)![0]] as const;
/** Maakuntien korkeakoulutettujen osuuden (18–64) vaihteluväli yhtenä vuonna. */
export function spread(year: number) {
  const v = REGIONS.map((k) => ({ k, v: at(TERTIARY[k]!, year)! })).sort((a, b) => a.v - b.v);
  const lo = v[0]!, hi = v.at(-1)!;
  return { lo: lo.v, hi: hi.v, loName: regionName(lo.k), hiName: regionName(hi.k), diff: hi.v - lo.v, ratio: hi.v / lo.v, country: at(TERTIARY["SSS"]!, year)! };
}
export const WOMEN = ind("statfin.vkour.tertiary_30_34_women");
export const MEN = ind("statfin.vkour.tertiary_30_34_men");
export const GENDER = (() => {
  const cross = WOMEN.find(([y, v]) => v > (at(MEN, y) ?? Infinity))![0];
  const first = WOMEN[0]![0], last = WOMEN.at(-1)![0];
  return { first, last, cross, firstW: WOMEN[0]![1], firstM: at(MEN, first)!, lastW: WOMEN.at(-1)![1], lastM: at(MEN, last)! };
})();
export const NORDIC_TERT = (() => {
  const l = LOCKS["koulutus"]!, c = lockChart("koulutus")!;
  return { lockStart: l.lockStart!, rows: c.rows, last: c.rows.at(-1)!, placeboMax: l.placeboMax! };
})();

// ---------------- Kaupungistuminen ----------------
export const INTERNAL: Pt[] = MIGRATION.map((r) => [r.year, internalRate(r)]);
export const INTERNAL_PEAK = INTERNAL.reduce((a, b) => (b[1] > a[1] ? b : a));
export const INTERNAL_LAST = INTERNAL.at(-1)!;
export const URBAN_ROWS = lockChart("maa")!.rows;
const pop = (k: string, y: number) => at(D.population[k]!, y)!;
export const POP_YEARS = [D.population["SSS"]![0]![0], D.population["SSS"]!.at(-1)![0]] as const;
export const popChange = (k: string) => (pop(k, POP_YEARS[1]) / pop(k, POP_YEARS[0]) - 1) * 100;
export type Predictor = { id: string; label: string; unit: string; value: (k: string) => number };
export const PREDICTORS: Predictor[] = [
  { id: "tert1990", label: "Korkeakoulutettujen osuus 1990", unit: "% 18–64-vuotiaista", value: (k) => at(TERTIARY[k]!, 1990)! },
  { id: "emp1990", label: "Työllisyysaste 1990", unit: "% 18–64-vuotiaista", value: (k) => at(D.employment[k]!, 1990)! },
  { id: "unemp1990", label: "Työttömyysaste 1990", unit: "%", value: (k) => at(D.unemployment[k]!, 1990)! },
  { id: "emp2024", label: "Työllisyysaste 2024", unit: "% 18–64-vuotiaista", value: (k) => at(D.employment[k]!, 2024)! },
];
export const rho = (p: Predictor) => spearman(REGIONS.map(p.value), REGIONS.map(popChange));
export const POP_SORTED = REGIONS.map((k) => ({ k, name: regionName(k), change: popChange(k) })).sort((a, b) => b.change - a.change);

// ---------------- Lama ----------------
export const LAMA_FROM = 1985, LAMA_TO = 2005;
const gdp = ind("fi.statfin15ai.total.b1gmh.b60cef008d");
const g90 = at(gdp, 1990)!;
export const LAMA = {
  gdp: range(gdp, LAMA_FROM, LAMA_TO).map(([y, v]) => [y, (v / g90) * 100] as Pt),
  unemp: range(ind("fi.histlabour.lfs2019.unemployment_rate"), LAMA_FROM, LAMA_TO),
  credit: range(ind("fi.historical20261026.jst.credit_gdp"), LAMA_FROM, LAMA_TO),
  debt: range(ser("broad.statfin.jali.122g.2e76437d2eb5"), LAMA_FROM, LAMA_TO),
  balance: range(ser("broad.statfin.jali.122g.fcc04ee88cbb"), LAMA_FROM, LAMA_TO),
  spending: range(ser("broad.statfin.ntp.15ah.fb68b0ad9c51"), LAMA_FROM, LAMA_TO),
  interest: range(ser("broad.statfin.ntp.15ah.a17212e83461"), LAMA_FROM, LAMA_TO),
};
const peak = (s: Pt[], f: (a: number, b: number) => boolean) => s.reduce((a, b) => (f(b[1], a[1]) ? b : a));
export const LAMA_FACTS = (() => {
  const trough = peak(range(LAMA.gdp, 1990, 1995), (a, b) => a < b);
  const recovered = LAMA.gdp.find(([y, v]) => y > trough[0] && v >= 100)!;
  return {
    gdpDrop: 100 - trough[1], trough: trough[0], recovered: recovered[0],
    unemp: { from: at(LAMA.unemp, 1990)!, peak: peak(LAMA.unemp, (a, b) => a > b) },
    credit: { peak: peak(LAMA.credit, (a, b) => a > b), low: peak(range(LAMA.credit, 1991, 2000), (a, b) => a < b) },
    debt: { from: at(LAMA.debt, 1990)!, peak: peak(range(LAMA.debt, 1990, 2000), (a, b) => a > b) },
    deficit: peak(LAMA.balance, (a, b) => a < b),
    spending: { from: at(LAMA.spending, 1990)!, peak: peak(LAMA.spending, (a, b) => a > b), y2000: at(LAMA.spending, 2000)! },
    interest: { from: at(LAMA.interest, 1990)!, peak: peak(LAMA.interest, (a, b) => a > b) },
  };
})();
/** Lamakoneen näyttämät arvot valittuna vuonna. */
export function lamaYear(y: number) {
  return {
    gdp: at(LAMA.gdp, y), unemp: at(LAMA.unemp, y), credit: at(LAMA.credit, y), debt: at(LAMA.debt, y),
    balance: at(LAMA.balance, y), spending: at(LAMA.spending, y), interest: at(LAMA.interest, y),
  };
}
