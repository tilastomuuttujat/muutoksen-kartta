import { arvo, muuttuja, type Maa } from "./pohjoismaat-macro";

export const PEILI_MUUTTUJAT = [
  "rGDP_pc",
  "unemp",
  "inv_GDP",
  "exports_GDP",
  "gen_govdebt_GDP",
  "gen_govdef_GDP",
];
export type Keski = "keskiarvo" | "mediaani";
export type PeiliRivi = {
  vuosi: number;
  suomi: number;
  ruotsi: number;
  tanska: number;
  norja: number | null;
  ala: number;
  yla: number;
  keski: number;
  ero: number;
};
export function keskiluku(values: number[], method: Keski): number {
  if (!values.length) return NaN;
  if (method === "keskiarvo") return values.reduce((a, b) => a + b, 0) / values.length;
  const s = [...values].sort((a, b) => a - b);
  const i = Math.floor(s.length / 2);
  return s.length % 2 ? s[i]! : (s[i - 1]! + s[i]!) / 2;
}
/** Only complete comparator years; own-currency series are changes from a shared positive base. */
export function peili(id: string, alku: number, loppu: number, norja: boolean, method: Keski) {
  const m = muuttuja(id);
  const maat: Maa[] = norja ? ["FIN", "SWE", "DNK", "NOR"] : ["FIN", "SWE", "DNK"];
  const years: number[] = [];
  for (let y = alku; y <= loppu; y++) if (maat.every((c) => arvo(c, id, y) !== null)) years.push(y);
  const base = years.find((y) => maat.every((c) => (arvo(c, id, y) ?? 0) > 0));
  if (!m || m.vertailu === "kriisi" || (m.vertailu === "oma" && base === undefined))
    return { rows: [] as PeiliRivi[], base: undefined };
  const value = (c: Maa, y: number): number | null => {
    const v = arvo(c, id, y);
    if (v === null) return null;
    if (m.vertailu !== "oma") return v;
    const b = arvo(c, id, base!);
    return b !== null && b > 0 ? 100 * (v / b - 1) : null;
  };
  const rows = years
    .filter((y) => m.vertailu !== "oma" || y >= base!)
    .map((vuosi) => {
      const suomi = value("FIN", vuosi)!;
      const ruotsi = value("SWE", vuosi)!;
      const tanska = value("DNK", vuosi)!;
      const no = value("NOR", vuosi);
      const comps = norja ? [ruotsi, tanska, no!] : [ruotsi, tanska];
      const keski = keskiluku(comps, method);
      // Kasvusarjoissa (oma) ero on suhteellinen: Suomen indeksi suhteessa vertailuviivan indeksiin, %.
      // Prosenttiyksikköero kasvaisi kumuloituessa, vaikka suhteellinen ero pysyisi samana.
      const ero = m.vertailu === "oma" ? 100 * ((100 + suomi) / (100 + keski) - 1) : suomi - keski;
      return {
        vuosi,
        suomi,
        ruotsi,
        tanska,
        norja: no,
        ala: Math.min(...comps),
        yla: Math.max(...comps),
        keski,
        ero,
      };
    });
  return { rows, base: m.vertailu === "oma" ? base : undefined };
}
/** Descriptive runs, not significance tests. Missing calendar years always interrupt a run. */
export function ulkojaksot(rows: PeiliRivi[], min = 10) {
  const out: { alku: number; loppu: number; suunta: "yläpuolella" | "alapuolella"; n: number }[] =
    [];
  for (const r of rows) {
    const suunta = r.suomi > r.yla ? "yläpuolella" : r.suomi < r.ala ? "alapuolella" : null;
    if (!suunta) continue;
    const prev = out[out.length - 1];
    if (prev && prev.suunta === suunta && prev.loppu === r.vuosi - 1) {
      prev.loppu = r.vuosi;
      prev.n++;
    } else out.push({ alku: r.vuosi, loppu: r.vuosi, suunta, n: 1 });
  }
  return out.filter((r) => r.n >= min);
}

/** Pyöreät akselimerkinnät (1, 2, 2,5 tai 5 × 10^k). */
export function ticks(min: number, max: number, n = 5): number[] {
  if (!(max > min)) return [min];
  const raw = (max - min) / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((st) => st >= raw) ?? 10 * p;
  const out: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + step * 1e-9; t += step)
    out.push(Math.round(t / step) * step);
  return out.map((t) => (Object.is(t, -0) ? 0 : t));
}
