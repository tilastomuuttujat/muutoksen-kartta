// "Kenellä on varaa lähteä työn perässä?" Artikkeli lähtemisen ja jäämisen hinnasta.
// Luvut luetaan sivuston aineistoista: muuttoliike (src/data/varaa-lahtea.json, StatFin 11ad),
// kaupungistuminen Pohjoismaiden käytävässä (src/data/lukot.json) ja asuntojen neliöhinnat
// (StatFin 13mx murros-data.json:ssa). Tekstissä lainatut luvut tarkistetaan varaa-lahtea.test.ts:ssä.
import migration from "@/data/varaa-lahtea.json";
import raw from "@/data/murros-data.json";
import { LOCKS, lockChart } from "./paatokset";

export type MigRow = { year: number; in: number; out: number; internal: number; pop: number };
export const MIGRATION = (migration as { rows: MigRow[] }).rows;
export const MIGRATION_SOURCE = (migration as { source: string }).source;

const sum = (a: number, b: number, k: "in" | "out") => MIGRATION.filter((r) => r.year >= a && r.year <= b).reduce((s, r) => s + r[k], 0);

/** Muutto ulkomaille 1960–1979 kaikkiin maihin; artikkelin Ruotsi-luvut (320 000 ja lähes 180 000) ovat näiden osa. */
export const ABROAD_1960_79 = (() => {
  const out = sum(1960, 1979, "out"), inn = sum(1960, 1979, "in");
  return { out, in: inn, net: out - inn };
})();

/** Kuntien välinen muutto tuhatta asukasta kohden ja sen huippuvuosi 1945–. */
export const internalRate = (r: MigRow) => (r.internal / r.pop) * 1000;
export const INTERNAL_PEAK = MIGRATION.reduce((a, b) => (internalRate(b) > internalRate(a) ? b : a));
/** Vuosi, jolloin maastamuutto oli suurimmillaan. */
export const OUT_PEAK = MIGRATION.reduce((a, b) => (b.out > a.out ? b : a));

/** Kaupungistuminen: Suomi ja Ruotsin, Tanskan ja Norjan vaihteluväli (docs/lukot.md). */
export const URBAN = (() => {
  const l = LOCKS["maa"]!, c = lockChart("maa")!;
  const first = c.rows[0]!, last = c.rows.at(-1)!;
  return { lockStart: l.lockStart!, years: l.runLength!, placeboMax: l.placeboMax!, first, last, rows: c.rows };
})();

/** Vanhojen osakeasuntojen neliöhinnat (StatFin 13mx) viidellä paikkakunnalla. */
type Series = { key: string; title: string; values: [number, number][] };
export const CITIES = ["Helsinki", "Tampere", "Kuopio", "Kiuruvesi", "Kemijärvi"] as const;
export type City = (typeof CITIES)[number];
export const PRICES: Record<City, [number, number][]> = Object.fromEntries(CITIES.map((c) => {
  const s = (raw as unknown as { series: Series[] }).series.find((x) => x.key.includes(".13mx.") && x.title.includes(`— ${c} —`) && x.title.includes("Neliöhinta"))!;
  return [c, s.values];
})) as Record<City, [number, number][]>;
export const price = (c: City, y: number) => PRICES[c].find(([yy]) => yy === y)?.[1];
export const PRICE_YEARS = [PRICES.Helsinki[0]![0], PRICES.Helsinki.at(-1)![0]] as const;
/** Helsingin ja Kemijärven neliöhintojen suhde ensimmäisenä ja viimeisenä vuonna. */
export const RATIO = (() => {
  const [a, b] = PRICE_YEARS;
  return { from: a, to: b, first: price("Helsinki", a)! / price("Kemijärvi", a)!, last: price("Helsinki", b)! / price("Kemijärvi", b)! };
})();

/** Montako neliötä kohdepaikkakunnalta saa myymällä asunnon lähtöpaikkakunnalla (keskimääräisillä neliöhinnoilla). */
export function swap(from: City, to: City, m2: number, year: number = PRICE_YEARS[1]) {
  const a = price(from, year), b = price(to, year);
  if (a == null || b == null) return null;
  return { value: m2 * a, m2: (m2 * a) / b };
}

/** Siirtymän kulut: kaikki luvut ovat lukijan omia, laskuri ei arvioi tukia tai veroja. */
export type Transition = { savings: number; moving: number; newRent: number; deposit: number; overlap: number; oldRent: number; living: number; waitMonths: number };
export function transition(t: Transition) {
  const parts = [
    { label: "Muuttokulut", value: t.moving },
    { label: "Vuokravakuus", value: t.newRent * t.deposit },
    { label: "Vanhan asunnon vuokra irtisanomisajalta", value: t.oldRent * t.overlap },
    { label: "Uuden asunnon vuokra ennen ensimmäistä palkkaa", value: t.newRent * t.waitMonths },
    { label: "Muut elinkulut ennen ensimmäistä palkkaa", value: t.living * t.waitMonths },
  ];
  const cost = parts.reduce((s, p) => s + p.value, 0);
  return { parts, cost, gap: t.savings - cost };
}
export const EXAMPLE: Transition = { savings: 1500, moving: 600, newRent: 800, deposit: 2, overlap: 1, oldRent: 600, living: 500, waitMonths: 1 };

/** Aikajanan asemat (artikkelin kaavio): vuosi, otsikko, lyhyt sisältö ja kartan ilmiöt. */
export type Station = { id: string; when: string; title: string; text: string; side: "lähteä" | "jäädä" | "molemmat"; nodes: string[] };
export const STATIONS: Station[] = [
  { id: "vapaus", when: "1800-luku", title: "Vapaus lähteä kasvoi", side: "lähteä", text: "Työnteon ja muuton rajoituksia purettiin vaiheittain; palveluspakko ja muuttoluvat purkautuivat 1880-luvun alkuun mennessä.", nodes: ["muuttorajoitukset-1817", "palkollisasetus-1865", "tyovoiman-liikkumisvapaus-1879"] },
  { id: "torpat", when: "1918", title: "Oikeus jäädä vahvistui", side: "jäädä", text: "Vuokraviljelijä sai oikeuden lunastaa tilansa maanomistajan suostumuksesta riippumatta.", nodes: ["torpparijarjestelman-jannite-1800", "torpparivapautus-1918"] },
  { id: "asutus", when: "1945", title: "Oma tila antoi uuden alun", side: "jäädä", text: "Asutus toi monelle siirtoväen ja rintamamiesten perheelle kodin ja elinkeinon.", nodes: ["karjalan_evakot", "maanhankintalaki-1945"] },
  { id: "muutto", when: "1960–1970-luvut", title: "Työ veti muuttamaan", side: "lähteä", text: "Palkkatyötä etsittiin kaupungeista ja Ruotsista; osa palasi.", nodes: ["maatalouden-rakennemuutos-1959", "kaupungistuminen", "ruotsiin_muutto", "paluumuutto-ruotsista-1970"] },
  { id: "nyt", when: "Nyt", title: "Asuminen rajaa työmahdollisuuksia", side: "molemmat", text: "Kodin hinta ja siirtymän kulut vaikuttavat siihen, mihin työhön voi tarttua.", nodes: ["asuntomarkkinoiden-alueellinen-jakautuminen"] },
];
const NODES = new Map((raw as unknown as { nodes: { id: string; title: string; year: string }[] }).nodes.map((n) => [n.id, n]));
export const nodeTitle = (id: string) => NODES.get(id)?.title;
export const nodeYear = (id: string) => NODES.get(id)?.year;

/** Väitteet ja niiden pohja: tarkistettu sivuston datasta, lähteen varassa vai tulkinta. */
export type ClaimStatus = "data" | "lähde" | "tulkinta";
export const CLAIM_LABEL: Record<ClaimStatus, string> = { data: "tarkistettu datasta", "lähde": "lähteen varassa", tulkinta: "tulkinta" };

export const fmt = (v: number, d = 0) => v.toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d });
export const thousands = (v: number) => `${fmt(Math.round(v / 1000))} 000`;
