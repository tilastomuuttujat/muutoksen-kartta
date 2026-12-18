// Suuntalinssi (docs/pohjoismainen-peili-3.md, lisäys 18.12.2026; luokitus docs/ohjeet/suuntalinssi-ehdotus.md).
// Linssi ei muuta laskentaa, käyriä, ryhmiä eikä osuuksia: se vain merkitsee yksittäiset sarjat, joiden
// suunnasta on laaja yksimielisyys. Mitään yhteenlaskua tai kokonaisarvosanaa ei tehdä.
import type { Maa } from "@/lib/pohjoismaat-macro";
import { arvo, rivi, sarja, type Sarja } from "@/lib/peili2";

export const SUUNTA_LAUSE = "Suunta perustuu kansainvälisiin mittaristoihin; se ei kerro syistä.";
/** |k| tätä pienempi = verrokkien tasolla. */
export const TASOLLA = 0.05;

type Luokka = { s: 1 | -1; peruste: string };
const plus = (peruste: string): Luokka => ({ s: 1, peruste });
const miinus = (peruste: string): Luokka => ({ s: -1, peruste });
const VDEM16 = [
  "v2cseeorgs",
  "v2csreprss",
  "v2cscnsult",
  "v2csprtcpt",
  "v2csgender",
  "v2clacfree",
  "v2clrelig",
  "v2meharjrn",
  "v2mecenefm",
];

/** Hyväksytyt 31 arvotettua sarjaa: s = +1 suurempi on edullisempi, −1 pienempi on edullisempi. */
export const SUUNTA: Readonly<Record<string, Luokka>> = {
  rGDP_pc: plus("Peili 1: BKT asukasta kohden, suurempi kasvu on edullisempi"),
  rGDP_pc_USD: plus("Peili 1: BKT asukasta kohden, suurempi on edullisempi"),
  mpd_gdppc: plus("Sama ilmiö kuin BKT asukasta kohden (peili 1)"),
  ltp_lp: plus("Peili 1: suurempi työn tuottavuus on edullisempi"),
  ltp_tfp: plus("Peili 1: suurempi kokonaistuottavuus on edullisempi"),
  pwt_emp_pop: plus("Peili 1: suurempi työllisten osuus on edullisempi"),
  wdi_emp_15: plus("Sama ilmiö kuin työllisten osuus väestöstä (peili 1)"),
  estat_emp2064: plus("EU:n 2030-työllisyystavoite: suurempi on edullisempi"),
  jst_rpalkka: plus("Peili 1: nopeampi reaalipalkan kasvu on edullisempi"),
  unemp: miinus("Peili 1; YK, EU: pienempi työttömyys on edullisempi"),
  estat_longunemp: miinus("EU:n sosiaalinen tulostaulu: pienempi osuus on edullisempi"),
  pwt_hc: plus("Peili 1: suurempi inhimillinen pääoma on edullisempi"),
  undp_school: plus("YK:n inhimillisen kehityksen indeksi: pidempi koulutus on edullisempi"),
  gm_elinaika: plus("Peili 1; YK: pidempi elinajanodote on edullisempi"),
  gm_lapsikuol: miinus("Peili 1; YK: pienempi lapsikuolleisuus on edullisempi"),
  wdi_infant: miinus("YK: pienempi imeväiskuolleisuus on edullisempi"),
  vae_life_expectancy_historical: plus("Sama ilmiö kuin elinajanodote (peili 1; YK)"),
  vdem_elect: plus("V-Dem; YK: vahvempi demokratia on edullisempi"),
  vdem_lib: plus("V-Dem; YK: vahvempi demokratia on edullisempi"),
  vdem_rights: plus("V-Dem; YK: vahvemmat oikeudet on edullisempi"),
  vdem_corr: miinus("V-Dem; YK: vähäisempi korruptio on edullisempi"),
  unodc_homicide: miinus("YK: vähemmän henkirikoksia on edullisempi"),
  ...Object.fromEntries(
    VDEM16.map((v) => [
      `kult_vdem16_${v}`,
      plus("V-Dem: mitattu suuntaan enemmän vapautta tai vähemmän repressiota"),
    ]),
  ),
};

/** EU:n viitearvot (% BKT:sta); näytetään ilman arvotusta. Alijäämäsarja on käännetty: positiivinen = alijäämä. */
export const VIITE: Readonly<Record<string, { arvo: number; nimi: string }>> = {
  govdebt_GDP: { arvo: 60, nimi: "velka" },
  govdef_GDP: { arvo: 3, nimi: "alijäämä" },
};

const RAKENNE = "rakenne: suurempi osuus ei ole sinänsä parempi tai huonompi";
const HINNAT = "hinnat ja rahoitus heijastavat myös rahapolitiikkaa ja suhdannetta";
/** Miksi teeman sarjoja ei arvoteta (näytetään, kun käyrässä ei ole arvotettuja sarjoja). */
export const EI_ARVOTETA: Readonly<Record<string, string>> = {
  Tuotanto: RAKENNE,
  "Kysyntä ja ulkomaankauppa": RAKENNE,
  "Hinnat ja korot": HINNAT,
  Rahoitus: HINNAT,
  "Julkisen sektorin koko": RAKENNE,
  "Julkisen talouden tasapaino":
    "velan sopiva taso riippuu korosta, kasvusta ja varoista; EU:n viitearvot näytetään vertailukohdaksi",
  "Julkiset menot tehtävittäin": RAKENNE,
  Verotus: RAKENNE,
  Tulonjako: "arvokysymys (peili 1:n linjaus)",
  Hyvinvointi: "panos: menot ja resurssit eivät kerro tuloksesta",
  Osaaminen: "panos: menot eivät kerro tuloksesta",
  Teknologia: "erot ovat käyttöönoton ajoituksia, ja ne katoavat",
  Energia: "suunta ei päde koko jaksolla (peili 1 jätti päästöt arvottamatta)",
  Kulttuuri: "panos ja mittaustapa",
  Muuttoliike: RAKENNE,
  Kaupungistuminen: RAKENNE,
  Vientisuunnat: RAKENNE,
  Palvelukauppa: RAKENNE,
  "Viennin volyymi ja vaihtosuhde": RAKENNE,
  "Tuottavuuden kasvu toimialoittain":
    "toimialatason kasvu heijastaa rakennemuutosta ja mittaustapaa",
  "Työtuntien kasvu toimialoittain": RAKENNE,
  "Vapaa-aika": "arvokysymys",
};
export const EI_ARVOTETA_MUU = "sarjoja, joiden suunnasta on laaja yksimielisyys, ei ole";

export type Tulos = "edullisempi" | "epaedullisempi" | "tasolla" | "ei havaintoa";
export type Merkinta = {
  s: Sarja;
  suunta: 1 | -1;
  peruste: string;
  k: number | null;
  tulos: Tulos;
};

export const TULOS_TEKSTI: Readonly<Record<Tulos, string>> = {
  edullisempi: "▲ Suomi edullisemmin",
  epaedullisempi: "▼ Suomi epäedullisemmin",
  tasolla: "● verrokkien tasolla",
  "ei havaintoa": "ei havaintoa",
};

export function tulos(k: number | null, s: 1 | -1): Tulos {
  if (k == null) return "ei havaintoa";
  if (Math.abs(k) < TASOLLA) return "tasolla";
  return k * s > 0 ? "edullisempi" : "epaedullisempi";
}

/** Arvotettujen sarjojen merkinnät valittuna vuonna (skaalattu ero k verrokkien keskiarvoon). */
export function linssi(sarjat: Sarja[], maat: Maa[], vuosi: number): Merkinta[] {
  return sarjat.flatMap((s) => {
    const l = SUUNTA[s.id];
    if (!l) return [];
    const k = rivi(s, maat).solut.find((c) => c.vuosi === vuosi)?.k ?? null;
    return [{ s, suunta: l.s, peruste: l.peruste, k, tulos: tulos(k, l.s) }];
  });
}

export type Viiterivi = {
  id: string;
  nimi: string;
  viite: number;
  arvot: { maa: Maa; arvo: number | null }[];
};

/** EU:n viitearvot ja maiden arvot (% BKT:sta) valittuna vuonna; ei arvotusta. */
export function viitteet(sarjat: Sarja[], maat: Maa[], vuosi: number): Viiterivi[] {
  return sarjat.flatMap((s) => {
    const v = VIITE[s.id];
    if (!v) return [];
    return [
      {
        id: s.id,
        nimi: v.nimi,
        viite: v.arvo,
        arvot: maat.map((maa) => ({ maa, arvo: arvo(s, maa, vuosi) })),
      },
    ];
  });
}

export const onArvotettu = (id: string) => id in SUUNTA;
export const arvotetut = () =>
  Object.keys(SUUNTA)
    .map((id) => sarja(id))
    .filter((s): s is Sarja => !!s);
