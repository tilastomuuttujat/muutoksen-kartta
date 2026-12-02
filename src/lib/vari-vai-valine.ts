// Väri vai väline? Artikkeli hallituksen poliittisen suunnan ja rakenteellisten päätösten vaikutuksista.
// Kaikki luvut tulevat src/data/naytto.json-tiedostosta (H77–H79, H93–H99); tämä tiedosto vain poimii ne.
// Tekstissä lainatut luvut tarkistetaan src/lib/vari-vai-valine.test.ts:ssä.
import { NAYTTO, hypothesis, statusOfHypothesis, type Status } from "./naytto";
import { REFORMS, COLOUR, verdict } from "./uudistukset";

type T = { id: string; design: string; result: string; summary: string; detail?: Record<string, unknown> };
const H = NAYTTO.hypotheses as unknown as Record<string, { tests: T[] }>;
const test = (h: string, id: string) => H[h]!.tests.find((t) => t.id === id)!;

export type Outcome = { var: string; label: string; thr: number; effect: number; ci: [number, number]; q: number; countries: number; n: number };

/** H94 T1: hallituksen sijainti (ParlGov), vasemmisto (3,5) miinus oikeisto (6,5), neljän vuoden jaksot. */
export const FOREST = test("h94", "sijainti").detail!["results"] as Outcome[];
/** H94 T2: tiukat vaalit. */
export const CLOSE = (() => {
  const d = test("h94", "tiukat").detail as { nClose: number; firstStage: number; firstStageCi: [number, number]; results: Outcome[] };
  const by = (v: string) => d.results.find((r) => r.var === v)!;
  return { n: d.nClose, firstStage: d.firstStage, firstStageCi: d.firstStageCi, unemp: by("unemp"), emp: by("empratio") };
})();
/** H93: maiden määrä. */
export const H93_COUNTRIES = Number(/^(\d+) maata/.exec(test("h93", "kaikki").summary)![1]);
/** H99: CHES-talousakseli. */
export const H99 = (() => {
  const t1 = test("h99", "talous").detail!["results"] as Outcome[];
  const t3 = test("h99", "peittaako").detail as { clearEcon: number; clearGeneral: number };
  return { countries: t1[0]!.countries, anyCiExcl0: t1.some((r) => r.ci[0] > 0 || r.ci[1] < 0), clearEcon: t3.clearEcon, clearGeneral: t3.clearGeneral };
})();
/** H95: lainsäädännön vilkkaus. */
export const H95 = (() => {
  const s = test("h95", "uudistukset").summary;
  return { rho: Number(/ρ = ([−+-]?\d+,\d+)/.exec(s)![1]!.replace("−", "-").replace(",", ".")), series: Number(/^(\d+) sarjaa/.exec(s)![1]) };
})();
/** H96b: yhdeksän uudistusta ja hallituksen värin vaihdokset. */
export const REFORM_SHARE = { reforms: COLOUR.shareReforms, colour: COLOUR.shareColour, shifts: COLOUR.shifts };
export const REFORM_HITS = REFORMS.filter((r) => verdict(r) === "vaikutti");
export const REFORM_WRONG = REFORMS.filter((r) => verdict(r) === "väärä suunta");
/** H97: raha ja ikärajat vai palvelut. */
export const H97 = test("h97", "luokat").detail as { hitsMoney: number; hitsServices: number; computableServices: number; hitsServicesSensitivity: number };
/** H98: TaxBEN-annos. */
export const H98 = {
  nrr: test("h98", "nrr-ltu").detail as { beta10: number; p: number; n: number },
  ptr: test("h98", "ptr-flow").detail as { beta10: number; p: number; n: number },
};
/** H77–H78: vanhuusmenot ja tasotekijän osuus Suomen ylimääräisestä kasvusta. */
export const PENSIONS = (() => {
  const s = test("h77", "suomi").summary, e = test("h77", "ero").summary;
  const num = (x: string) => Number(x.replace("−", "-").replace(",", "."));
  const m = /vanhuusmenot (\d+,\d) → (\d+,\d)/.exec(s)!;
  return { from: num(m[1]!), to: num(m[2]!), levelShare: num(/tasotekijä \+(\d+) %/.exec(e)![1]!) };
})();

/** Testien tulostaulu: ryhmä, hypoteesi, testin kuvaus, asetelma ja tulos. */
export type Row = { group: "vari" | "valine"; h: string; label: string; tests: { id: string; design: string; result: string }[]; status: Status };
const row = (group: Row["group"], h: string, label: string): Row => ({
  group, h, label, tests: H[h]!.tests.map((t) => ({ id: t.id, design: t.design, result: t.result })), status: statusOfHypothesis(hypothesis(h)!),
});
export const ROWS: Row[] = [
  row("vari", "h93", "Puolueryhmät (CPDS), 36 maata"),
  row("vari", "h94", "Hallituksen sijainti, tiukat vaalit, pitkä aikaväli (ParlGov)"),
  row("vari", "h99", "Talous- ja arvoakseli erikseen (CHES)"),
  row("vari", "h95", "Lainsäädännön vilkkaus vai värin vaihdos (Finlex)"),
  row("valine", "h96", "Neljä suurta rakenneuudistusta"),
  row("valine", "h96b", "Yhdeksän rakenneuudistusta"),
  row("valine", "h97", "Raha ja ikärajat vai palvelut"),
  row("valine", "h98", "Välineen annos: korvausaste ja veroaste (TaxBEN)"),
];

/** Suomalainen luku: desimaalipilkku ja oikea miinusmerkki. */
export function nf(v: number, d = 1, sign = false): string {
  const t = Math.abs(v).toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d });
  return v < 0 ? `−${t}` : sign && v > 0 ? `+${t}` : t;
}
export const pct = (v: number) => `${Math.round(v * 100)} %`;
