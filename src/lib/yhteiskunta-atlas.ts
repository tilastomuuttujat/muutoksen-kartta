// Yhteiskunta-atlas (/atlas): yksi lähennettävä kartta, jossa tasot vaihtuvat mittakaavan mukaan
// (aikakaudet → elämänalueet → ilmiöt → todisteet). Puhtaat apufunktiot; tummuus ja samanaikaisuus
// eivät ole syitä.
import { EPOCHS, ATLAS_START, ATLAS_END, HISTORY_END, isScenario } from "./history-atlas";
import { LANES, laneOf, type MapNode } from "./system-map";
import { MIN_N, Y0, Y1, cellOf, uniqueOnly, weight } from "./microscope";
import type { ScanSeries } from "./reflections";

/** Tilastoaineiston 10 nimettyä aluetta kartan kaistoille (karkea, toimituksellinen rinnastus). */
export const SCAN_LANE: Record<string, number> = {
  "Talous ja rahoitus": 0,
  "Julkinen talous": 0,
  "Ympäristö ja resurssit": 0,
  "Työ ja tuotanto": 1,
  "Toimeentulo ja eriarvoisuus": 1,
  "Asuminen ja alueet": 1,
  "Väestö ja perhe": 2,
  "Terveys ja hoiva": 2,
  "Koulutus ja kulttuuri": 2,
  "Rikollisuus ja kontrolli": 3,
};
/** Luokittelemattomat sarjat ("Muut") eivät kuulu millekään kaistalle (-1). */
export const scanLane = (s: ScanSeries) => SCAN_LANE[s.lane] ?? -1;

export type Level = "aikakaudet" | "elamanalueet" | "ilmiot";
export const LEVELS: { key: Level; label: string; hint: string }[] = [
  { key: "aikakaudet", label: "Aikakaudet", hint: "20 vuoden kasautumat" },
  { key: "elamanalueet", label: "Elämänalueet", hint: "5 vuoden kasautumat" },
  { key: "ilmiot", label: "Ilmiöt ja päätökset", hint: "yksittäiset pisteet" },
];
/** Samat rajat kuin kasautumissa (history-atlas.ts): taso vaihtuu samalla hetkellä kuin pisteet. */
export const levelOf = (k: number): Level =>
  k < 1.8 ? "aikakaudet" : k < 3.5 ? "elamanalueet" : "ilmiot";

const SHORT = ["Juuret", "Oma valtio", "Jälleenrakennus", "Uudet turvat", "Avautuminen", "Nykyisyys"];
export const CONTINENTS = [
  ...EPOCHS.map((e, i) => ({ id: e.id as string, start: e.start as number, end: e.end as number, short: SHORT[i] ?? e.title, future: false })),
  { id: "tulevaisuus", start: HISTORY_END + 1, end: ATLAS_END, short: "Skenaariot", future: true },
];

/** Tilastojen järistykset: kaistan poikkeamien ja käänteiden painotettu osuus vuosittain (0–1). */
export function quakeRows(series: ScanSeries[], y0 = Y0, y1 = Y1) {
  const own = uniqueOnly(series);
  return LANES.map((_, lane) => {
    const ls = own.filter((s) => scanLane(s) === lane);
    const years: { year: number; n: number; density: number }[] = [];
    for (let year = y0; year <= y1; year++) {
      let n = 0, w = 0;
      for (const s of ls) {
        const c = cellOf(s, year);
        if (c === null) continue;
        n++;
        w += weight(c);
      }
      years.push({ year, n, density: n >= MIN_N ? w / (2 * n) : 0 });
    }
    return years;
  });
}

/** Esimerkkisyntymävuodet ovat lukemisen apu, eivät sukupolvien virallisia rajoja. */
export const COHORTS = [
  { key: "1920", label: "Sotien sukupolvi", born: 1920 },
  { key: "1947", label: "Suuret ikäluokat", born: 1947 },
  { key: "1970", label: "Laman nuoret", born: 1970 },
  { key: "1988", label: "Milleniaalit", born: 1988 },
  { key: "2003", label: "2000-luvun lapset", born: 2003 },
] as const;
export const STAGES = [
  { label: "Lapsuus", from: 0, to: 6 },
  { label: "Koulu ja nuoruus", from: 7, to: 19 },
  { label: "Nuori aikuisuus", from: 20, to: 34 },
  { label: "Työikä", from: 35, to: 64 },
  { label: "Eläkeikä", from: 65, to: 89 },
] as const;
export function lifeStages(born: number) {
  return STAGES.map((s, i) => ({
    i,
    label: s.label,
    ages: `${s.from}–${s.to}`,
    start: Math.max(ATLAS_START, born + s.from),
    end: Math.min(ATLAS_END, born + s.to),
  })).filter((s) => s.start <= s.end);
}
export const ageAt = (born: number, year: number) => year - born;

/** Aikakaira: mitä yhden vuoden kohdalle on kirjattu ja mitkä tilastot poikkesivat. */
export function coreSample(nodes: MapNode[], series: ScanSeries[], year: number, span = 2) {
  const future = year > HISTORY_END;
  const own = uniqueOnly(series);
  return LANES.map((l, lane) => ({
    lane,
    label: l.label as string,
    key: l.key as string,
    nodes: nodes
      .filter((n) => laneOf(n.domains) === lane && Math.abs(n.year - year) <= span && isScenario(n) === future)
      .sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year) || b.importance - a.importance),
    measured: own.filter((s) => scanLane(s) === lane && cellOf(s, year) !== null).length,
    hits: own
      .filter((s) => scanLane(s) === lane)
      .map((s) => ({ s, c: cellOf(s, year) }))
      .filter((h) => h.c !== null && h.c > 0)
      .sort((a, b) => weight(b.c) - weight(a.c) || a.s.t.localeCompare(b.s.t, "fi")),
  }));
}
