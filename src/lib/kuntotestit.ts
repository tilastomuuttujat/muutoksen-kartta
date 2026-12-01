// Kuntotestien yhteenveto: kuusi testiä rinnakkain. Ei kokonaispistettä: testit eivät laske yhteen.
import { KK } from "./kasvun-kuntotesti";
import { UK } from "./uudistuvuuden-kuntotesti";
import { SK } from "./siirtyman-kuntotesti";
import { PK } from "./vaeston-kuntotesti";
import { HK } from "./kotitalouksien-kuntotesti";
import { VK } from "./velan-kuntotesti";
import type { KuntotestiData, Score } from "./kuntotesti";

export type TestRoute = "/kasvun-kuntotesti" | "/uudistuvuuden-kuntotesti" | "/siirtyman-kuntotesti" | "/vaeston-kuntotesti" | "/kotitalouksien-kuntotesti" | "/velan-kuntotesti";
export type Test = { key: string; to: TestRoute; name: string; question: string; data: KuntotestiData };

export const TESTS: Test[] = [
  { key: "kasvu", to: "/kasvun-kuntotesti", name: "Kasvu", question: "Hyödyttääkö kasvu yhteiskuntaa?", data: KK },
  { key: "uudistuvuus", to: "/uudistuvuuden-kuntotesti", name: "Uudistuvuus", question: "Pysyykö osaaminen ajan tasalla?", data: UK },
  { key: "siirtyma", to: "/siirtyman-kuntotesti", name: "Siirtymä", question: "Pääsevätkö ihmiset takaisin töihin?", data: SK },
  { key: "vaesto", to: "/vaeston-kuntotesti", name: "Väestö", question: "Riittääkö tekijöitä ja kantajia?", data: PK },
  { key: "kotitaloudet", to: "/kotitalouksien-kuntotesti", name: "Kotitaloudet", question: "Kestävätkö kotitaloudet ja kantavatko ne kysyntää?", data: HK },
  { key: "velka", to: "/velan-kuntotesti", name: "Julkinen velka", question: "Onko velka hallinnassa ja hyvin käytetty?", data: VK },
];

export const COUNTRIES = ["FI", "SE", "DK", "NO"] as const;

/** Kohtien tulokset järjestyksessä 1–6. */
export function strip(t: Test, country: string): (Score | null)[] {
  return Object.keys(t.data.dims).map((d) => t.data.results[country]?.[d]?.score ?? null);
}

/** Montako kohtaa on kunnossa / huomio / heikko / ilman tietoa. Vain testin sisällä, ei yli testien. */
export function counts(t: Test, country: string) {
  const s = strip(t, country);
  return { kunnossa: s.filter((x) => x === 2).length, huomio: s.filter((x) => x === 1).length, heikko: s.filter((x) => x === 0).length, puuttuu: s.filter((x) => x === null).length };
}

/** Maan kohdat, joiden tulos on annettu (esim. kaikki heikot), testijärjestyksessä. */
export function dimsWith(country: string, score: Score) {
  const out: { test: Test; dim: string; name: string; question: string }[] = [];
  for (const t of TESTS) for (const [d, m] of Object.entries(t.data.dims)) if (t.data.results[country]?.[d]?.score === score) out.push({ test: t, dim: d, name: m.name, question: m.question });
  return out;
}

/** Mittarit, jotka esiintyvät kahdessa testissä (sama tai lähes sama aineisto). */
export const OVERLAPS: string[] = [
  "Siirtymä 1a ja 6a ovat samat kuin kasvun 1a ja 4b (työttömien virtaukset).",
  "Väestö 2a ja 2b käyttävät samaa väestöennustetta kuin velka 6c ja 5b.",
  "Kotitalouksien 3a on sama mittari kuin väestön 5b, mutta koko väestölle eikä vain 25–29-vuotiaille.",
];
