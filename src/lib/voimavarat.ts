// /voimavarat: artikkelin sisältötaulut ja saatavien kuittauksen laskusääntö.
// Sisältö on kirjoittajan omaa pohdintaa (tulkintaa); ainoa ulkoinen tutkimustulos on SARDEX.

export type Ability = { id: string; name: string; question: string; task: string; pool: string };
export const ABILITIES: Ability[] = [
  { id: "suojaava", name: "Suojaava", question: "Kuinka hyvin yhteiskunta turvaa toimeentulon ja terveyden kriisin aikana?",
    task: "Ehkäisee voimavarojen menettämistä.", pool: "Vähentää kotitalouksien elinkustannuksia ja haavoittuvuutta." },
  { id: "palauttava", name: "Palauttava", question: "Kuinka hyvin menetetty työ- ja toimintakyky saadaan takaisin käyttöön?",
    task: "Palauttaa menetettyjä voimavaroja.", pool: "Auttaa löytämään käyttämättömälle osaamiselle käyttöä." },
  { id: "uudistava", name: "Uudistava", question: "Kuinka nopeasti syntyy uusia investointeja, yrityksiä, työpaikkoja ja tuotantoa?",
    task: "Synnyttää uusia voimavaroja ja käyttömahdollisuuksia.", pool: "Mahdollistaa uutta toimintaa pienemmällä pääomantarpeella." },
  { id: "rahoittava", name: "Rahoittava", question: "Kuinka kestävällä pohjalla hyvinvoinnin rahoitus on?",
    task: "Mahdollistaa toiminnan jatkuvuuden.", pool: "Vähentää päällekkäisiä kustannuksia ja voi vahvistaa veropohjaa." },
];
export const ORGANISING = "Saattaa voimavarat ja tarpeet kohtaamaan.";

export const MECHANISMS = [
  { name: "Investoiminen", what: "Hankitaan uusia voimavaroja." },
  { name: "Tuottavuuden kasvattaminen", what: "Samoilla voimavaroilla tuotetaan enemmän." },
  { name: "Käyttöasteen nostaminen", what: "Käyttämättömille voimavaroille löydetään käyttöä." },
] as const;

export const ROUTES = {
  investment: ["Tarve", "Rahoituksen hankkiminen", "Uuden resurssin hankinta", "Tarpeen täyttäminen"],
  pool: ["Tarve", "Vapaan kapasiteetin tunnistaminen", "Resurssien yhteensovittaminen", "Tarpeen täyttäminen"],
} as const;

export const POOLS = [
  { name: "Energiapooli", how: "Paikallisesti tuotetun energian yhteiskäyttö", gain: "Pienemmät energiakustannukset" },
  { name: "Tilapooli", how: "Tyhjien ja vajaakäytössä olevien tilojen jakaminen", gain: "Vähäisempi rakentamistarve" },
  { name: "Osaamispooli", how: "Yritysten, järjestöjen ja yksilöiden osaamisen yhteiskäyttö", gain: "Käyttämättömän työpanoksen hyödyntäminen" },
  { name: "Kone- ja laitepooli", how: "Työvälineiden ja tuotantolaitteiden yhteiskäyttö", gain: "Pienempi investointitarve" },
  { name: "Hoiva- ja arkiapupooli", how: "Vapaaehtoinen vastavuoroinen arjen apu", gain: "Yksinäisyyden ja avuntarpeen vähentäminen" },
  { name: "Yritysten vaihtopooli", how: "Tavaroiden ja palvelujen monenkeskinen vaihto", gain: "Pienempi käyttöpääoman tarve" },
  { name: "Materiaalipooli", how: "Ylijäämämateriaalien hyödyntäminen", gain: "Pienemmät hankintakustannukset" },
  { name: "Digitaalinen resurssipooli", how: "Ohjelmistojen, laskentakapasiteetin ja tiedon yhteiskäyttö", gain: "Päällekkäisten investointien vähentäminen" },
] as const;

export const ERA_START = 1850, ERA_END = 2050;
export const ERAS = [
  { from: 1850, to: 1900, form: "Talkoot, naapuriapu ja yhteiset työvälineet", future: false },
  { from: 1900, to: 1945, form: "Osuustoiminta, osuuskassat ja yhteishankinnat", future: false },
  { from: 1945, to: 1990, form: "Julkiset palvelut ja yhteisesti rahoitettu infrastruktuuri", future: false },
  { from: 1990, to: 2026, form: "Ulkoistaminen, markkinaehtoisuus ja digitaalinen alustatalous", future: false },
  { from: 2026, to: 2050, form: "Digitaalisesti organisoitu resurssien yhteiskäyttö", future: true },
] as const;
/** Kartan ilmiöt, joilla artikkelin historiakaari on jo aineistossa. */
export const ERA_NODES = ["jarjestaytynyt-kansalaisyhteiskunta-1860", "hyvinvointivaltion-rakentuminen-1880", "osuustoimintaliike-1899", "talkoohenki-ja-yhteistoiminta", "alustatalous"];

export const BLOCK = ["Energia · yhteinen tuotanto ja varastointi", "Tilat · yhteiset työ-, harrastus- ja ruokailutilat", "Osaaminen · asukkaiden ja paikallisten yritysten verkosto",
  "Arkiapu · vapaaehtoinen sukupolvien välinen vastavuoroisuus", "Välineet · yhteiskäyttöiset koneet, työkalut ja kulkuneuvot", "Digitaalinen alusta · tarpeiden ja resurssien yhteensovittaminen"];

export const AI_MATCHES = ["työtä tarvitsevat ja tekemättömät työtehtävät", "tyhjät tilat ja tilantarvitsijat", "yritysten ylijäämämateriaalit ja niitä hyödyntävät yritykset",
  "paikallisen energiantuotannon ja kulutuksen", "eri toimijoiden vapaan tuotantokapasiteetin"];

export const PROGRAMME_YEARS = [2027, 2035] as const;
export const PROGRAMMES = [
  { name: "Toimintakykyohjelma", task: "Ehkäistään työ- ja toimintakyvyn menetyksiä.", ability: "suojaava" },
  { name: "Uuden työn ohjelma", task: "Muodostetaan työpaikkoja myös perinteisten työmarkkinoiden ulkopuolelle jääville.", ability: "palauttava" },
  { name: "Tuotannon uudistamisohjelma", task: "Käynnistetään uusia teollisia ja teknologisia investointeja.", ability: "uudistava" },
  { name: "Sukupolvien toimintavaraohjelma", task: "Vahvistetaan nuorten aikuisten tulevaisuuden edellytyksiä.", ability: "suojaava" },
  { name: "Julkisen talouden vaikuttavuusohjelma", task: "Arvioidaan päätösten kokonaisvaikutuksia yli hallinnonalojen ja vaalikausien.", ability: "rahoittava" },
] as const;

export const SECTORS = [
  { name: "Puukerrostalot ja yhteisökorttelit", gain: "Rakentaminen, vienti ja hoivatarpeen ehkäiseminen" },
  { name: "Tekoäly ja teollinen automaatio", gain: "Tuottavuus ja uusi liiketoiminta" },
  { name: "Metsäraaka-aineiden korkeamman jalostusarvon tuotteet", gain: "Kotimainen arvonlisä ja vienti" },
  { name: "Puhdas energia ja sen jatkojalostaminen", gain: "Uudet teolliset investoinnit" },
  { name: "Hyvinvointi- ja terveysteknologia", gain: "Palvelujen tehokkuus ja vientimahdollisuudet" },
  { name: "Palvelusopimuksiin perustuvat työpaikat", gain: "Käyttämättömän työpanoksen hyödyntäminen" },
] as const;

/** Saatava: `from` on velkaa `to`:lle summan `amount`. */
export type Obligation = { from: string; to: string; amount: number };
/** Havainnollistava esimerkki: kolme yritystä, joista kukin ostaa seuraavalta 3 000 eurolla. */
export const EXAMPLE: Obligation[] = [
  { from: "A", to: "B", amount: 3000 },
  { from: "B", to: "C", amount: 3000 },
  { from: "C", to: "A", amount: 3000 },
];

/** Monenkeskinen kuittaus: jokaisen osapuolen saatavat ja velat lasketaan yhteen, ja ulkoista rahaa tarvitaan vain nettovelkojen verran. */
export function settle(obligations: Obligation[]) {
  const net = new Map<string, number>();
  for (const o of obligations) {
    net.set(o.from, (net.get(o.from) ?? 0) - o.amount);
    net.set(o.to, (net.get(o.to) ?? 0) + o.amount);
  }
  const positions = [...net].map(([party, balance]) => ({ party, balance })).sort((a, b) => a.party.localeCompare(b.party));
  return {
    gross: obligations.reduce((s, o) => s + o.amount, 0),
    external: positions.reduce((s, p) => s + Math.max(0, -p.balance), 0),
    positions,
  };
}

/** Fleischman, Dini & Littera 2020 (J. Risk Financ. Manag. 13(12), 295): Sardex-verkoston sisäisten velvoitteiden nettomäärän pieneneminen. */
export const SARDEX = { firms: 3199, clearing: 25, withCredit: 50, url: "https://www.mdpi.com/1911-8074/13/12/295" } as const;
