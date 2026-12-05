// /liikkumavara: mitä tuloista jää asumisen jälkeen ja miksi pienestä summasta ei rakennu siltaa elämänmuutokseen.
// Luvut: src/data/liikkumavara.json (scripts/liikkumavara/build.py, Tilastokeskus 2024). Kaikki euroa kuukaudessa kulutusyksikköä kohden.
import raw from "@/data/liikkumavara.json";

type Row = { income: number; after: number };
type Quintile = Row & { id: string; persons: number; over40: number };
type Measured = Row & { id: string; label: string; src: string; persons: number };
type Basic = { year: number; persons: number; income: number };
const D = raw as unknown as {
  year: number; source: string; quintiles: Quintile[]; measured: Measured[];
  socio: { label: string; households: number; income: number }[];
  basic: { full: Basic[]; long: Basic[] }; cpi2010: Record<string, number>;
};

export const YEAR = D.year;
export const SOURCE = D.source;
/** Vuosieuro kuukausieuroksi. */
export const month = (v: number) => Math.round(v / 12);

/** Toimeentulotuen perusosa yksin asuvalle, €/kk (Kela; lähteen varassa, ei sivuston datasta). */
export const PERUSOSA = 579;

export const QUINTILES = D.quintiles.filter((q) => q.id !== "kaikki").map((q) => ({
  id: q.id, persons: q.persons, over40: q.over40,
  income: month(q.income), after: month(q.after), housing: month(q.income) - month(q.after),
}));
export const ALL = (() => { const a = D.quintiles.find((q) => q.id === "kaikki")!; return { income: month(a.income), after: month(a.after), over40: a.over40 }; })();
export const Q1 = QUINTILES[0]!, Q3 = QUINTILES[2]!, Q5 = QUINTILES[4]!;

export const MEASURED = D.measured.map((m) => ({ ...m, income: month(m.income), after: month(m.after), housing: month(m.income) - month(m.after) }));
export const RENTERS = MEASURED.find((m) => m.id === "pienituloiset-vuokra")!;
export const OWNERS = MEASURED.find((m) => m.id === "pienituloiset-oma")!;
/** Vuokralla asuvien pienituloisten keskimääräinen liikkumavara perusosan yli. */
export const OVER_BASE = RENTERS.after - PERUSOSA;

export const SOCIO = D.socio.map((s) => ({ ...s, income: month(s.income) }));

/** Kuinka monta prosenttia lisämeno vie asumisen jälkeen jäävästä. */
export const shockShare = (cost: number, left: number) => (cost / left) * 100;

/** Liikkumavaran käyrä: tuloviidennesten pisteiden kautta, alapäässä I–II-välin kulmakertoimella. */
export function curve(income: number) {
  const pts = QUINTILES.map((q) => [q.income, q.after] as const);
  let i = 0;
  while (i < pts.length - 2 && income > pts[i + 1]![0]) i++;
  const [x0, y0] = pts[i]!, [x1, y1] = pts[i + 1]!;
  return y0 + ((income - x0) * (y1 - y0)) / (x1 - x0);
}

const cpi = (y: number) => D.cpi2010[String(y)]!;
/** Perusturvan varassa olevat: määrä ja kuukausitulot nimellisinä ja vuoden YEAR hinnoin. */
export const BASIC = (Object.keys(D.basic) as ("full" | "long")[]).reduce((acc, k) => {
  acc[k] = D.basic[k].map((b) => ({ year: b.year, persons: b.persons, income: month(b.income), real: Math.round((b.income * cpi(YEAR)) / cpi(b.year) / 12) }));
  return acc;
}, {} as Record<"full" | "long", { year: number; persons: number; income: number; real: number }[]>);
export const FULL_LAST = BASIC.full.at(-1)!;
export const FULL_FIRST = BASIC.full[0]!;
/** Reaalimuutos ensimmäisestä tilastovuodesta viimeiseen, %. Ryhmän keskiarvo, ei samojen ihmisten tulo. */
export const FULL_REAL_CHANGE = (FULL_LAST.real / FULL_FIRST.real - 1) * 100;

export const fmt = (v: number, d = 0) => {
  const t = Math.abs(v).toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d });
  return v < 0 && t !== "0" ? `−${t}` : t;
};
export const thousands = (v: number) => `${fmt(Math.round(v / 1000))} 000`;
