// Aikamaasto: jokainen piste on yhden tilaston yhden vuoden muutos sarjan omaan tavalliseen vaihteluun nähden.
// Säännöt on lukittu tiedostossa docs/aikamaasto.md. Rivit ja luokittelu tulevat suoraan /maasto-sivulta (buildMaasto).
import type { MapNode } from "./system-map";
import { cellOf } from "./microscope";
import type { ScanSeries } from "./reflections";
import { SUBTHEMES, buildMaasto } from "./maasto";
import { isDecision, isScenario } from "./history-atlas";
import { LANES } from "./system-map";

export const START = 1850;
export const END = 2050;
export const HISTORY_END = 2026;
export const MIN_CHANGES = 15;
export const Z_CLAMP = 99;
export const FLAG = ["tavallinen vuosi", "suunta kääntyi", "poikkeava vuosi", "poikkeava vuosi ja käänne"] as const;

/** t = lähteen nimi, n = luettava nimi (displayTitle). */
export type AikaSeries = { t: string; n: string; u: string; a: number; s: string; sub: string };
/** s = sarjan indeksi, z = muutos sarjan tavallisina vaihteluina, f = skannerin merkintä (0–3), v = vuoden arvo. */
export type AikaPoint = { s: number; year: number; z: number; f: number; v: number | null };
export type AikaNode = { id: string; y: number; t: string; a: number; k: 0 | 1 | 2; i: number };
export type YearCell = { n: number; fl: number; dn: number };
export type Band = { label: string; area: number; y0: number; y1: number; series: number[]; years: Map<number, YearCell> };
export type Aikamaasto = {
  lanes: string[];
  series: AikaSeries[];
  points: AikaPoint[];
  nodes: AikaNode[];
  skipped: number;
  bySeries: Map<number, AikaPoint>[];
  perYear: Map<number, number>;
  flagged: Map<number, number>;
  rowU: number[];
  subBands: Band[];
  areaBands: Band[];
  totalU: number;
};

export function quantile(sorted: number[], p: number): number {
  const i = (sorted.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (i - lo);
}

/** Peräkkäisten vuosien muutokset: suhteellinen, jos kaikki arvot ovat positiivisia, muuten erotus. */
export function yearChanges(y0: number, v: (number | null)[]): { year: number; c: number }[] {
  const pos = v.every((x) => x == null || x > 0);
  const out: { year: number; c: number }[] = [];
  for (let i = 1; i < v.length; i++) {
    const a = v[i - 1], b = v[i];
    if (a == null || b == null) continue;
    out.push({ year: y0 + i, c: pos ? b / a - 1 : b - a });
  }
  return out;
}

/** Robusti mittakaava: mediaani ja kvartiiliväli/1,349, varalla keskihajonta. null = sarja ei kelpaa. */
export function robustScale(cs: number[]): { med: number; sc: number } | null {
  if (cs.length < MIN_CHANGES) return null;
  const s = [...cs].sort((a, b) => a - b);
  const med = quantile(s, 0.5);
  let sc = (quantile(s, 0.75) - quantile(s, 0.25)) / 1.349;
  if (!(sc > 0)) {
    const mean = cs.reduce((x, y) => x + y, 0) / cs.length;
    sc = Math.sqrt(cs.reduce((x, y) => x + (y - mean) ** 2, 0) / cs.length);
  }
  return sc > 0 ? { med, sc } : null;
}

export const clampZ = (z: number) => Math.max(-Z_CLAMP, Math.min(Z_CLAMP, z));
/** Rivin korkeus näytöllä → taso. */
export const levelOfRowPx = (px: number) => (px < 1.6 ? "alueet" : px < 7 ? "alateemat" : "tilastot") as "alueet" | "alateemat" | "tilastot";
/** Kaistan ruudun väri: tummuus 0–1 ja suunta. null = ei poikkeamia. */
export function bandShade(e: YearCell): { t: number; down: boolean } | null {
  if (!e.fl) return null;
  return { t: Math.sqrt(Math.min(1, e.fl / e.n / 0.5)), down: e.dn * 2 >= e.fl };
}

export function buildAikamaasto(nodes: MapNode[], all: ScanSeries[]): Aikamaasto {
  const m = buildMaasto(nodes, all);
  const series: AikaSeries[] = [];
  const points: AikaPoint[] = [];
  let skipped = 0;
  for (const r of m.rows) {
    const s = r.series;
    if (!s) continue;
    const ch = yearChanges(s.y0, s.v);
    const scale = robustScale(ch.map((d) => d.c));
    if (!scale) { skipped++; continue; }
    const idx = series.length;
    series.push({ t: s.t, n: displayTitle(s.t), u: (s as { u?: string }).u ?? "", a: r.area, sub: r.sub, s: SUBTHEMES.find((x) => x.id === r.sub)?.label ?? "" });
    for (const d of ch) {
      points.push({ s: idx, year: d.year, z: Math.round(clampZ((d.c - scale.med) / scale.sc) * 100) / 100, f: cellOf(s, d.year) ?? 0, v: s.v[d.year - s.y0] ?? null });
    }
  }
  const aikaNodes: AikaNode[] = m.points.map((p) => ({
    id: p.node.id, y: p.node.year, t: p.node.title, a: p.area,
    k: isScenario(p.node) ? 2 : isDecision(p.node) ? 1 : 0, i: p.node.importance,
  }));

  const perYear = new Map<number, number>(), flagged = new Map<number, number>();
  const bySeries: Map<number, AikaPoint>[] = series.map(() => new Map());
  for (const p of points) {
    perYear.set(p.year, (perYear.get(p.year) ?? 0) + 1);
    if (p.f >= 2) flagged.set(p.year, (flagged.get(p.year) ?? 0) + 1);
    bySeries[p.s]!.set(p.year, p);
  }

  // Pystysuunnan maailmayksiköt: 1 per tilasto, 0,8 alateemojen väliin, 2,5 alueiden väliin
  const rowU: number[] = [], subBands: Band[] = [], areaBands: Band[] = [];
  let u = 0, lastArea = -1, lastSub = "";
  series.forEach((s, i) => {
    if (s.a !== lastArea) {
      if (lastArea >= 0) u += 2.5;
      areaBands.push({ label: LANES[s.a]?.label ?? "", area: s.a, y0: u, y1: u, series: [], years: new Map() });
      lastArea = s.a; lastSub = "";
    }
    if (s.sub !== lastSub) {
      if (lastSub) u += 0.8;
      subBands.push({ label: s.s, area: s.a, y0: u, y1: u, series: [], years: new Map() });
      lastSub = s.sub;
    }
    rowU[i] = u + 0.5; u += 1;
    const sb = subBands.at(-1)!, ab = areaBands.at(-1)!;
    sb.series.push(i); sb.y1 = u; ab.series.push(i); ab.y1 = u;
  });
  for (const b of [...subBands, ...areaBands]) for (const si of b.series) for (const p of bySeries[si]!.values()) {
    const e = b.years.get(p.year) ?? { n: 0, fl: 0, dn: 0 };
    b.years.set(p.year, e);
    e.n++;
    if (p.f >= 2) { e.fl++; if (p.z < 0) e.dn++; }
  }
  return {
    lanes: LANES.map((l) => l.label), series, points, nodes: aikaNodes, skipped, bySeries, perYear, flagged,
    rowU, subBands, areaBands, totalU: rowU.length ? rowU.at(-1)! + 0.5 : 1,
  };
}

/** Vuodet, joina poikkeavien osuus kaikista havainnoista on vähintään `min` (vähintään 10 havaintoa). */
export function pillarYears(a: Aikamaasto, min = 0.25): number[] {
  return [...a.perYear].filter(([y, n]) => n >= 10 && (a.flagged.get(y) ?? 0) / n >= min).map(([y]) => y).sort((x, y) => x - y);
}

// ---- Luettavat nimet ----
const NAMA: Record<string, string> = {
  "nama_10r_3empers: Employed persons": "Työlliset (Eurostat, alueittain)",
  "nama_10r_3gva: Current prices, million euro": "Arvonlisäys käyvin hinnoin (Eurostat, alueittain)",
  "nama_10r_3gdp: Purchasing power standard (PPS, EU27 from 2020), per inhabitant in percentage of the EU27 (from 2020) average":
    "BKT asukasta kohti ostovoimakorjattuna, EU27 = 100 (Eurostat)",
};
const BASIS: [RegExp, string][] = [
  [/^Käyvin hinnoin, (\d{4})-(\d{4})?, milj\. (?:mk|euroa)(?: \(\w+\))?$/, "käyvin hinnoin $1–$2"],
  [/^Viitevuoden (\d{4}) hinnoin, milj\. euroa$/, "vuoden $1 hinnoin"],
  [/^(Volyymi-indeksi|Hintaindeksi|Työpanosindeksi|Indeksi) \((\d{4})=100\)$/, "$1, $2 = 100"],
  [/^(Tuhatta henkilöä|Miljoonaa tuntia|Tuhatta työvuotta) \((ESA2010)\)$/, "$1 (ESA2010)"],
];
/**
 * Lähteen tekninen nimi luettavaksi: kansantalouden tilinpidon koodit (B1GPH, P51K, E2, S13…), toimialaluokan
 * numerot ja ", menona/tulona" pois, hintaperuste lyhyeksi ja vuosiväli näkyviin. Alkuperäinen nimi säilyy
 * sarjassa (`t`) ja näytetään tilaston tiedoissa.
 */
export function displayTitle(t: string): string {
  for (const [k, v] of Object.entries(NAMA)) if (t.startsWith(k)) { t = v + t.slice(k.length); break; }
  const parts = t.split(" — ").map((p, i, all) => {
    p = p.replace(/^(?:[A-Z][A-Z0-9_+]*\d[A-Z0-9_+]*|EP)(?: S1\d)?\s+(?=\S)/, "")       // koodi alussa
      .replace(/^S1\d (\S)/, "$1")
      .replace(/\s*\((?:S1\d(?:\+S1\d)?|\d{2}(?:-\d{2})?|1 ?000(?: 000)? [^)]*)\)/g, "")      // (S13), (05-39), (1000 henkeä)
      .replace(/, (menona|tulona)\b/, "")
      .replace(/^Bruttoarvonlisäys perushintaan$/, "Arvonlisäys")
      .replace(/^(?:B-E )?Koko teollisuus$/, "Teollisuus")
      .replace(/^[A-Z](?:-[A-Z])? (?=[A-ZÄÖ][a-zäö])/, "");                         // toimialakirjain (A, G-T)
    if (i > 0) for (const [re, rep] of BASIS) if (re.test(p)) { p = p.replace(re, rep); break; }
    if (i > 0 && /^(Volyymi-indeksi|Hintaindeksi|Työpanosindeksi|Indeksi|Tuhatta|Miljoonaa)/.test(p)) p = p[0]!.toLowerCase() + p.slice(1);
    if (i === all.length - 1 && p === "osuus") p = "osuus neljän toimialan summasta";
    return p.trim();
  });
  return parts.filter((p) => p && p !== "Yhteensä").join(" — ");
}

// ---- Asettelu näkyvän aikavälin mukaan ----
export type Layout = { rowU: number[]; subBands: Band[]; areaBands: Band[]; totalU: number; shown: number };
/**
 * Pystysuunnan asettelu: vain tilastot, joilla on vähintään yksi havainto välillä [a, b] ja joiden alue ei ole
 * piilotettu, saavat rivin. Tyhjät alateemat ja alueet putoavat pois. rowU = NaN, jos rivi ei näy.
 */
export function layoutRows(A: Aikamaasto, a = START, b = END, hidden: ReadonlySet<number> = new Set()): Layout {
  const rowU = A.series.map(() => NaN);
  const subBands: Band[] = [], areaBands: Band[] = [];
  let u = 0, lastArea = -1, lastSub = "", shown = 0;
  A.series.forEach((s, i) => {
    if (hidden.has(s.a)) return;
    let has = false;
    for (const y of A.bySeries[i]!.keys()) if (y >= a && y <= b) { has = true; break; }
    if (!has) return;
    const src = (bands: Band[], pick: (x: Band) => boolean) => bands.find(pick)!;
    if (s.a !== lastArea) {
      if (lastArea >= 0) u += 2.5;
      areaBands.push({ ...src(A.areaBands, (x) => x.area === s.a), y0: u, y1: u });
      lastArea = s.a; lastSub = "";
    }
    if (s.sub !== lastSub) {
      if (lastSub) u += 0.8;
      subBands.push({ ...src(A.subBands, (x) => x.series.includes(i)), y0: u, y1: u });
      lastSub = s.sub;
    }
    rowU[i] = u + 0.5; u += 1; shown++;
    subBands.at(-1)!.y1 = u; areaBands.at(-1)!.y1 = u;
  });
  return { rowU, subBands, areaBands, totalU: Math.max(1, u), shown };
}
