// Velan kuntotesti: säännöt docs/velan-kuntotesti.md (kirjattu 1.12.2026), data scripts/kuntotesti/velka.py.
import raw from "@/data/velan-kuntotesti.json";

export type Score = 0 | 1 | 2;
export type Indicator = { score: Score; level: number; trend: number | null; nordicMedian: number | null; euMedian: number | null; worsened: boolean | null; nEU: number } | null;
export type Dimension = { name: string; question: string; score: Score | null; indicators: Record<string, Indicator> };
export type Meta = { dim: number; better: "low" | "high"; name: string; trend: string | null; unit: string };
export type Data = {
  generated: string;
  rules: string;
  meta: Record<string, Meta>;
  dims: Record<string, { name: string; question: string }>;
  countries: string[];
  results: Record<string, Record<string, Dimension>>;
  euValues: Record<string, Record<string, number | null>>;
};

export const VK = raw as unknown as Data;

export const SCORE_LABEL: Record<Score, string> = { 2: "Kunnossa", 1: "Huomio", 0: "Heikko" };
export const COUNTRY: Record<string, string> = { FI: "Suomi", SE: "Ruotsi", DK: "Tanska", NO: "Norja" };

/** Kohdan tulos: mittarien pisteiden keskiarvo pyöristettynä alaspäin; ilman mittareita null. */
export function dimensionScore(ind: Record<string, Indicator>): Score | null {
  const got: number[] = [];
  for (const v of Object.values(ind)) if (v !== null) got.push(v.score);
  if (got.length === 0) return null;
  return Math.floor(got.reduce((a, b) => a + b, 0) / got.length) as Score;
}
