// /veropohja: artikkelin luvut ja sisältötaulut. Luvut ovat julkisista tilastoista kirjoittajan kokoamina,
// eivät sivuston aineistosta laskettuja. `checked: true` = luku tarkistettu alkuperäislähteestä tätä sivua varten.

export const SOURCES = {
  wealth: { name: "Tilastokeskus, kotitalouksien varallisuus 2023", url: "https://stat.fi/fi/julkaisu/cm7z43lxi2mg907w2g2ks1399" },
  deciles: { name: "Tilastokeskus, taulukko 152a", url: "https://pxdata.stat.fi/PxWeb/pxweb/fi/StatFin/StatFin__vtutk/statfin_vtutk_pxt_152a.px/" },
  tilasto: { name: "tilasto.net, laskelma Verohallinnon tilastoista (verovuosi 2024)", url: "https://tilasto.net/uutiset/tasavero-25-prosenttia/" },
  vero: { name: "Verohallinto, henkilöasiakkaiden tulot ja verot verovuonna 2024", url: "https://www.vero.fi/tietoa-verohallinnosta/tilastot/henkiloasiakkaiden_tuloverotilastoj/verovuosi-2024/henkiloasiakkaiden-tulot-vahennykset-ja-verot-verovuonna-2024/" },
  eu: { name: "Euroopan komissio, Data on Taxation Trends (31.3.2026)", url: "https://taxation-customs.ec.europa.eu/taxation/economic-analysis/data-taxation-trends_en" },
  oecd: { name: "OECD Revenue Statistics", url: "https://www.oecd.org/en/publications/serials/revenue-statistics_g1gha7ff.html" },
} as const;

/** Vero-osuuden suhde toiseen osuuteen (varallisuus tai tulot). 1 = yhtä keskittyneitä. */
export const ratio = (taxShare: number, otherShare: number) => Math.round((taxShare / otherShare) * 100) / 100;

/** Ylimmän kymmenyksen osuus eri kokonaisuuksista. `group` kertoo, minkä mukaan kymmenys on muodostettu. */
export type Group = "varakkain" | "suurituloisin";
export const TOP10: { what: string; share: number; year: number; group: Group; unit: string }[] = [
  { what: "Rahoitusvarallisuus", share: 62, year: 2023, group: "varakkain", unit: "kotitaloudet" },
  { what: "Nettovarallisuus", share: 51.8, year: 2023, group: "varakkain", unit: "kotitaloudet" },
  { what: "Käytettävissä olevat tulot", share: 20.5, year: 2023, group: "varakkain", unit: "kotitaloudet" },
  { what: "Pääomatulot", share: 69, year: 2024, group: "suurituloisin", unit: "henkilöt" },
  { what: "Tuloverot", share: 44.4, year: 2024, group: "suurituloisin", unit: "henkilöt" },
  { what: "Nettovarallisuus", share: 37, year: 2023, group: "suurituloisin", unit: "kotitaloudet" },
  { what: "Veronalaiset tulot", share: 31, year: 2024, group: "suurituloisin", unit: "henkilöt" },
];
export const top10 = (what: string, group: Group) => TOP10.find((t) => t.what === what && t.group === group)!.share;

/** Varallisuuskymmenysten osuus kotitalouksien nettovarallisuudesta, % (I = vähävaraisin). */
export const DECILE_YEARS = [1987, 2023] as const;
export const DECILES: { name: string; y1987: number; y2023: number }[] = [
  { name: "I", y1987: -1.2, y2023: -0.9 }, { name: "II", y1987: 0.1, y2023: 0.0 }, { name: "III", y1987: 1.1, y2023: 0.4 },
  { name: "IV", y1987: 3.4, y2023: 1.5 }, { name: "V", y1987: 6.2, y2023: 3.2 }, { name: "VI", y1987: 8.6, y2023: 5.3 },
  { name: "VII", y1987: 11.4, y2023: 8.1 }, { name: "VIII", y1987: 14.5, y2023: 11.9 }, { name: "IX", y1987: 19.3, y2023: 18.6 },
  { name: "X", y1987: 36.7, y2023: 51.8 },
];
const r1 = (v: number) => Math.round(v * 10) / 10;
export const change = (d: { y1987: number; y2023: number }) => r1(d.y2023 - d.y1987);
export const bottomHalf = (k: "y1987" | "y2023") => r1(DECILES.slice(0, 5).reduce((s, d) => s + d[k], 0));

/** Henkilöiden veronalaiset tulot ja tuloverot tuloryhmittäin, verovuosi 2024, %. */
export const INCOME_TAX = [
  { name: "Pienituloisin 50 %", income: 20.6, tax: 10.0 },
  { name: "Seuraavat 40 %", income: 48.4, tax: 45.6 },
  { name: "Suurituloisin 10 %", income: 31.0, tax: 44.4 },
] as const;
/** Henkilöasiakkaiden tuloverot verovuonna 2024, mrd. euroa. */
export const TAX_2024 = { total: 38.1, earned: 34.5, capital: 3.6, top10: 16.9, topRange: [43, 46], rangeYears: [2014, 2024] } as const;

/** Kuvitteellinen esimerkki: sama varallisuusosuus, kolme eri vero-osuutta. */
export const HYPOTHETICAL = { wealth: 52, taxes: [26, 52, 65] } as const;

/** Verolajien osuus Suomen kokonaisverokertymästä, % (OECD). */
export const TAX_TYPES = ["Henkilöiden tuloverot", "Yritysten tuloverot", "Sosiaaliturvamaksut", "Tavara- ja palveluverot", "Omaisuusverot"] as const;
export const STRUCTURE: { year: number; shares: readonly [number, number, number, number, number] }[] = [
  { year: 1965, shares: [33.3, 8.1, 6.8, 42.4, 4.0] },
  { year: 1990, shares: [34.7, 4.5, 25.6, 32.5, 2.4] },
  { year: 2024, shares: [30.9, 6.1, 27.9, 31.5, 3.5] },
];
export const others = (s: readonly number[]) => r1(100 - s.reduce((a, b) => a + b, 0));

/** Verot taloudellisen kohteen mukaan 2024, % kokonaisverokertymästä (Euroopan komissio). */
export const FUNCTIONS = [
  { name: "Työ", fi: 51.0, eu: 51.5 },
  { name: "Kulutus", fi: 31.2, eu: 26.8 },
  { name: "Pääoma", fi: 17.8, eu: 21.6 },
] as const;
export const workAndConsumption = (k: "fi" | "eu") => r1(FUNCTIONS[0][k] + FUNCTIONS[1][k]);

export const TURNS = [
  { year: 1993, what: "Ansio- ja pääomatulojen verotus eriytetään", meaning: "Tulon saamistapa alkaa vaikuttaa verokohteluun." },
  { year: 1994, what: "Arvonlisävero otetaan käyttöön", meaning: "Kulutusverotus uudistuu ja laajenee palveluihin." },
  { year: 2005, what: "Yritys- ja osinkoverouudistus", meaning: "Yritysten ja omistajien verotussuhde muuttuu." },
  { year: 2006, what: "Varallisuusvero poistuu", meaning: "Nettovarallisuuden vuosittainen verottaminen päättyy." },
  { year: 2024, what: "Yleinen arvonlisävero nousee 25,5 prosenttiin", meaning: "Kulutusverotuksen painoarvo kasvaa." },
] as const;

export const ERA_START = 1850, ERA_END = 2050;
export const ERAS = [
  { from: 1850, to: 1900, form: "Maatalouden, maanomistuksen ja kaupan verottaminen; tullit", future: false },
  { from: 1900, to: 1945, form: "Tulo- ja omaisuusverotuksen kehittyminen", future: false },
  { from: 1945, to: 1990, form: "Työhön ja kulutukseen nojaavan hyvinvointivaltion rahoituspohjan rakentaminen", future: false },
  { from: 1990, to: 2008, form: "Tuloverotuksen eriyttäminen ja kansainvälisen kilpailukyvyn korostuminen", future: false },
  { from: 2008, to: 2026, form: "Hidas kasvu, ikääntyminen, varallisuuden keskittyminen ja kasvavat rahoituspaineet", future: false },
  { from: 2026, to: 2050, form: "Veropohjan sopeuttaminen teknologian ja tulonmuodostuksen muutokseen", future: true },
] as const;
/** Kartan ilmiöt, joilla verotuksen kaari on jo aineistossa. */
export const ERA_NODES = ["progressiivinen-verotus-1920", "julkisen-talouden-rakennemuutos-1960", "tulopolitiikka-1968", "kannustinloukut-sosiaaliturvan-pirstaleisuus-1990", "arvonlisavero-1994"];

export const NOT_SAME = [
  { who: "Suurituloinen lääkäri", has: "Paljon ansiotuloja", lacks: "mutta ehkä vähän nettovarallisuutta." },
  { who: "Eläkeläinen velattomassa, arvokkaassa asunnossa", has: "Paljon nettovarallisuutta", lacks: "mutta pienet vuositulot." },
  { who: "Yrityksen omistaja", has: "Huomattava varallisuus", lacks: "joka ei muutu joka vuosi verotettavaksi henkilökohtaiseksi tuloksi." },
] as const;

export const IDLE = [
  { situation: "Ihminen on työttömänä", question: "Kannattaako pienenkin työtehtävän vastaanottaminen?" },
  { situation: "Toimitila on tyhjillään", question: "Kannattaako tilan tarjoaminen muiden käyttöön?" },
  { situation: "Tuotantolaite on vajaakäytössä", question: "Kannattaako kapasiteetin jakaminen muiden yritysten kanssa?" },
  { situation: "Varallisuutta on kertynyt", question: "Kannustaako järjestelmä sijoittamaan uuteen tuotannolliseen toimintaan?" },
] as const;

/** Samat kyvyt ja tunnisteet kuin /voimavarat-sivulla. */
export const ABILITY_QUESTIONS = [
  { id: "suojaava", name: "Suojaava", question: "Kuinka paljon ihmiselle jää taloudellista toimintavaraa, ja riittävätkö verot palveluihin ja toimeentuloturvaan?" },
  { id: "palauttava", name: "Palauttava", question: "Kannustaako järjestelmä palaamaan työhön ja ottamaan vastaan osittaistakin työtä?" },
  { id: "uudistava", name: "Uudistava", question: "Tukeeko verotus investointeja, yrittäjyyttä ja uuden tuotannon syntymistä?" },
  { id: "rahoittava", name: "Rahoittava", question: "Onko veropohja riittävän laaja ja kestävä?" },
] as const;
export const ORGANISING_QUESTION = "Mahdollistaako järjestelmä olemassa olevien voimavarojen yhteiskäytön?";

export const FINDINGS = [
  { finding: "Varallisuus keskittyy", meaning: "Omistamisen tuoma taloudellinen toimintavara jakautuu epätasaisesti." },
  { finding: "Tuloverojen maksu keskittyy", meaning: "Henkilöverotuksen rahoituspohja on vahvasti riippuvainen suurituloisista." },
  { finding: "Pääomatulot keskittyvät", meaning: "Omistamisesta syntyvät tulovirrat kohdistuvat ylimpiin tuloryhmiin." },
  { finding: "Työn ja kulutuksen verotus korostuu", meaning: "Työllisyys ja ostovoima ratkaisevat hyvinvointivaltion rahoituksen." },
  { finding: "Varakkaimmat ja suurituloisimmat ovat eri ryhmät", meaning: "Verotusta ja varallisuutta ei voi arvioida pelkkien tuloluokkien perusteella." },
] as const;

export const MISSING = ["Tuloverot", "Kulutusverot", "Omaisuuteen kohdistuvat verot", "Saadut tulonsiirrot"] as const;
export const WEALTH_GROUPS = [
  { name: "Varakkain 10 %", share: 51.8 }, { name: "Seuraavat 40 %", share: 44.0 }, { name: "Vähävaraisin 50 %", share: 4.2 },
] as const;

export const SCENARIO = {
  start: "Tekoäly ja automaatio: tuotanto kasvaa pienemmällä työpanoksella",
  branches: ["Palkkatulojen suhteellinen osuus pienenee", "Yritystulojen ja pääoman tuottojen merkitys kasvaa"],
  question: "Seuraako veropohja tulonmuodostuksen muutosta?",
} as const;
