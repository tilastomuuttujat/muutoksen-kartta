// Uudistusten jälki: H96b:n yhdeksän rakenneuudistusta luettavana näkymänä (docs/naytto-rekisteri.md H96 ja H96b).
// Luvut tulevat src/data/naytto.json-tiedostosta (scripts/naytto/build.py, h96b); tämä tiedosto vain järjestää ne.
import { NAYTTO } from "./naytto";

export type Reform = {
  id: string; name: string; year: number; measure: string; sign: 1 | -1;
  E: number | null; p90: number | null; nPlacebo: number; share: number | null;
  hit: boolean; wrong: boolean; gap: [number, number][]; placebo: number[];
};
type T = { result: string; summary: string; detail: Record<string, unknown> };
const tests = (NAYTTO.hypotheses as unknown as Record<string, { tests: T[] }>)["h96b"]!.tests;

export const REFORMS = (tests[0]!.detail["reforms"] as Reform[]);
export const COLOUR = tests[1]!.detail as { shifts: number[]; colour: { year: number; measure: string; hit: boolean }[]; shareReforms: number; shareColour: number };

/** Uudistuksen tulos sanallisesti. */
export function verdict(r: Reform): "vaikutti" | "väärä suunta" | "ei erotu" {
  return r.hit ? "vaikutti" : r.wrong ? "väärä suunta" : "ei erotu";
}

/** Kohdistus: suoraan rahaan tai ikärajoihin vs. palveluihin ja käyttäytymiseen (jälkikäteinen luokitus, ei testattu). */
export const TARGET: Record<string, "raha ja ikärajat" | "palvelut ja käyttäytyminen" | "palkat"> = {
  R1: "raha ja ikärajat", R2: "raha ja ikärajat", R3: "raha ja ikärajat", R7: "raha ja ikärajat",
  R4: "palkat", R5: "palvelut ja käyttäytyminen", R6: "palvelut ja käyttäytyminen", R8: "palvelut ja käyttäytyminen", R9: "palvelut ja käyttäytyminen",
};

/** Lyhyt kuvaus jokaisesta uudistuksesta. */
export const ABOUT: Record<string, string> = {
  R1: "Joustava eläkeikä 63–68 vuotta, kannustinkarttuma ikääntyneille ja työttömyysputken ikärajan nosto.",
  R2: "Alimman eläkeiän asteittainen nosto 63:sta kohti 65:tä ja työttömyysputken asteittainen poisto.",
  R3: "Yhteisöveron alennus 24,5 prosentista 20 prosenttiin.",
  R4: "Työajan pidennys 24 tunnilla vuodessa ja työnantajamaksujen siirto palkansaajille.",
  R5: "Oikeus kokoaikaiseen varhaiskasvatukseen rajattiin 20 tuntiin viikossa, jos vanhempi on kotona.",
  R6: "Oikeus kokoaikaiseen varhaiskasvatukseen palautettiin kaikille.",
  R7: "Eläke korotettiin vähimmäistasolle niille, joiden muut eläkkeet jäivät sen alle.",
  R8: "Jokaiselle alle 25-vuotiaalle tarjotaan työtä, koulutusta tai kuntoutusta kolmen kuukauden kuluessa.",
  R9: "Oppivelvollisuus laajennettiin 18 ikävuoteen ja toinen aste maksuttomaksi.",
};

export const count = (v: ReturnType<typeof verdict>) => REFORMS.filter((r) => verdict(r) === v).length;
