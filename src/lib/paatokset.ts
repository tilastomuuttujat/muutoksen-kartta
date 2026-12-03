// "Päätöksen pitkä kaari": eight historical structural decisions and their long-term effects.
// Editorial interpretation built on the map's nodes (murros-data.json); not a tested result.
export type Kind = "paatos" | "seuraus" | "lukko";
export type Phase = { year: number; label: string; kind: Kind; node?: string };
export type Decision = {
  id: string; title: string; axis: string; short: string;
  why: string; achieved: string; unforeseen: string; nordic: string;
  phases: Phase[]; links: { to: string; label: string }[];
};

export const KIND_LABEL: Record<Kind, string> = { paatos: "päätös", seuraus: "seuraus", lukko: "nykyinen lukko" };
export const START = 1860, END = 2025;

export const DECISIONS: Decision[] = [
  {
    id: "maa", title: "Pientilallisuus ja asuttaminen", axis: "Maa ja asutus", short: "1918 / 1945",
    why: "Purkaa maattoman väestön jännite sisällissodan jälkeen ja asuttaa Karjalan siirtoväki sotien jälkeen.",
    achieved: "Maaseutu rauhoittui, ja yli kymmenesosa väestöstä sopeutui ilman sisäistä kriisiä.",
    unforeseen: "Kaupungistuminen viivästyi parikymmentä vuotta ja purkautui kerralla 1960-luvulla: lähiöt rakennettiin kiireellä ja suuri joukko muutti Ruotsiin.",
    nordic: "Ruotsi kaupungistui tasaisemmin ja teki kuntaliitokset jo 1950- ja 1970-luvuilla; Suomeen jäi harva ja kallis aluerakenne.",
    phases: [
      { year: 1918, label: "Torpparivapautus", kind: "paatos", node: "torpparivapautus-1918" },
      { year: 1945, label: "Maanhankintalaki", kind: "paatos", node: "maanhankintalaki-1945" },
      { year: 1959, label: "Maatalouden rakennemuutos", kind: "seuraus", node: "maatalouden-rakennemuutos-1959" },
      { year: 1965, label: "Suuri muutto Ruotsiin", kind: "seuraus", node: "ruotsiin_muutto" },
      { year: 1990, label: "Alueellinen eriytyminen", kind: "lukko", node: "alueellinen-eriytyminen-1990" },
    ],
    links: [{ to: "/vaeston-kuntotesti", label: "Väestön kuntotesti" }],
  },
  {
    id: "teollisuus", title: "Valtio teollisuuden veturina", axis: "Pääoma ja tuotanto", short: "1944–1970 / 1993",
    why: "Yksityistä pääomaa ei ollut, ja sotakorvaukset vaativat nopeaa metalliteollisuutta.",
    achieved: "Valtionyhtiöt rakensivat raskaan teollisuuden ja aluetyöpaikat nopeasti.",
    unforeseen: "Kotimainen yksityinen ankkuriomistus jäi ohueksi; yhtiöittämisen ja fuusioiden jälkeen päätösvaltaa siirtyi ulkomaille, ja valtio kantaa yhä teollisia riskejä.",
    nordic: "Ruotsissa teollisuutta ovat kantaneet omistajasuvut ja säätiöt, Suomessa valtio ja sittemmin pörssi.",
    phases: [
      { year: 1944, label: "Sotakorvausteollisuus", kind: "paatos", node: "sotakorvaukset_teollistuminen" },
      { year: 1950, label: "Valtionyhtiöt ja aluepolitiikka", kind: "paatos", node: "valtion-teollisuusyhtiot-ja-aluepolitiikka-1945" },
      { year: 1993, label: "Yhtiöittäminen ja listaukset", kind: "seuraus", node: "valtionyhtioiden_yhtioittaminen" },
      { year: 2003, label: "Omistajaohjaus", kind: "lukko", node: "omistajaohjaus" },
    ],
    links: [{ to: "/kasvun-kuntotesti", label: "Kasvun kuntotesti" }],
  },
  {
    id: "jarjestot", title: "Kansalaisyhteiskunta ja osuustoiminta", axis: "Pääoma ja tuotanto", short: "1860–1919 / 1899",
    why: "Autonomian aikana kansan sivistys ja vaikuttaminen kanavoituivat seuroihin; pientilalliset kokosivat pääomaa yhdessä.",
    achieved: "Laaja demokratiakoulu, korkea luottamus ja osuustoiminnan suuret toimijat.",
    unforeseen: "Järjestöt ammattimaistuivat ja nojasivat julkiseen ja pelituottorahoitukseen, joka on nyt murroksessa; talkoopohja ohenee.",
    nordic: "Järjestöperinne on yhteinen, mutta Suomessa osuustoiminta ja pelituottorahoitus ovat painottuneet poikkeuksellisen vahvasti.",
    phases: [
      { year: 1860, label: "Järjestäytyvä kansalaisyhteiskunta", kind: "paatos", node: "jarjestaytynyt-kansalaisyhteiskunta-1860" },
      { year: 1899, label: "Osuustoimintaliike", kind: "paatos", node: "osuustoimintaliike-1899" },
      { year: 1938, label: "Pelituotot järjestöille", kind: "seuraus" },
      { year: 2017, label: "Rahoituspohjan murros", kind: "lukko" },
    ],
    links: [],
  },
  {
    id: "elake", title: "Työeläkejärjestelmä", axis: "Työ ja toimeentulo", short: "1961–1962",
    why: "Turvata palkansaajien elintaso vanhuudessa ja rakentaa työmarkkinasopua.",
    achieved: "Kattava ansioeläke ja suuret eläkerahastot.",
    unforeseen: "Ikääntyminen nosti eläkemaksut alun muutamasta prosentista yli 20 prosenttiin palkoista ja synnytti kestävyyspaineen.",
    nordic: "Ruotsi siirtyi 1990-luvulla maksuperusteiseen malliin; Suomen rahastot luetaan julkiseen sektoriin, mikä vaikuttaa vertailuihin.",
    phases: [
      { year: 1937, label: "Kansaneläkelaki", kind: "paatos", node: "kansanelakelaki-1937" },
      { year: 1962, label: "TEL", kind: "paatos", node: "tel-1962" },
      { year: 1975, label: "Väestön ikääntyminen", kind: "seuraus", node: "vaeston-ikaantyminen-1975" },
      { year: 1990, label: "Kestävyyspaine", kind: "lukko", node: "elakejarjestelman-kestavyys-1990" },
    ],
    links: [{ to: "/velan-kuntotesti", label: "Velan kuntotesti" }, { to: "/uudistukset", label: "Uudistusten jälki" }],
  },
  {
    id: "terveys", title: "Terveydenhuollon kahtiajako", axis: "Työ ja toimeentulo", short: "1972 / 1978",
    why: "Terveyskeskukset koko väestölle ja nopea hoito työssäkäyville.",
    achieved: "Kattava perusterveydenhuolto ja toimiva työterveyshuolto.",
    unforeseen: "Kaksi rinnakkaista järjestelmää: työssäkäyvät pääsevät nopeasti hoitoon, muut jonottavat.",
    nordic: "Muissa Pohjoismaissa työterveys keskittyy ennaltaehkäisyyn eikä korvaa yleislääkäriä.",
    phases: [
      { year: 1972, label: "Kansanterveyslaki", kind: "paatos", node: "kansanterveyslaki-1972" },
      { year: 1978, label: "Työterveyshuoltolaki", kind: "paatos", node: "tyoterveyshuolto-1978" },
      { year: 1980, label: "Kaksijakoinen järjestelmä", kind: "lukko", node: "terveyspalvelujen-kaksijakoisuus-1980" },
    ],
    links: [{ to: "/selittamaton", label: "Selittämätön (hoitojonot)" }],
  },
  {
    id: "perhe", title: "Päivähoito vai kotihoidon tuki", axis: "Perhe ja arki", short: "1973 / 1985",
    why: "Poliittinen kompromissi: päivähoito-oikeus ja vastapainoksi tuki kotona hoitamiselle.",
    achieved: "Perheille valinnanvapaus ja kattava varhaiskasvatus.",
    unforeseen: "Pitkät hoitovapaat erityisesti naisille: urakatkoja, palkka- ja eläke-eroja, alle 3-vuotiaiden matala osallistuminen.",
    nordic: "Ruotsi ja Tanska painottivat varhaiskasvatusta ja nopeaa paluuta työhön.",
    phases: [
      { year: 1973, label: "Päivähoitolaki", kind: "paatos", node: "paivahoitolaki-1973" },
      { year: 1985, label: "Kotihoidon tuki", kind: "paatos", node: "lasten-kotihoidontuki-1985" },
      { year: 1995, label: "Äitien työmarkkina-asema eriytyy", kind: "lukko", node: "aitien-tyomarkkinaeriytyminen-1985" },
    ],
    links: [{ to: "/siirtyman-kuntotesti", label: "Siirtymän kuntotesti" }],
  },
  {
    id: "asuminen", title: "Arava ja omistusasuminen", axis: "Perhe ja arki", short: "1949 / 1965",
    why: "Ratkaista sodanjälkeinen asuntopula ja luoda kotitalouksille varallisuutta.",
    achieved: "Asuntopula ratkesi, ja omistusasumisesta tuli valtavirtaa.",
    unforeseen: "Varallisuus sitoutui asuntoihin; kasvukeskuksissa velka kasvaa, muuttotappioalueilla asuntojen arvo sulaa ja lähiöihin kertyy korjausvelkaa.",
    nordic: "Ruotsalaisilla ja tanskalaisilla kotitalouksilla on selvästi enemmän rahoitusvarallisuutta.",
    phases: [
      { year: 1949, label: "Arava", kind: "paatos", node: "aravalaki-1949" },
      { year: 1965, label: "Lähiörakentaminen", kind: "paatos", node: "lahiot" },
      { year: 1990, label: "Lähiöiden korjausvelka", kind: "seuraus", node: "lahioiden-korjausvelka-1990" },
      { year: 2005, label: "Asuntomarkkinat jakautuvat", kind: "lukko", node: "asuntomarkkinoiden-alueellinen-jakautuminen" },
    ],
    links: [{ to: "/kotitalouksien-kuntotesti", label: "Kotitalouksien kuntotesti" }],
  },
  {
    id: "koulutus", title: "Peruskoulu ja hajautettu korkeakouluverkko", axis: "Sivistys ja osaaminen", short: "1968 / 1960–1980",
    why: "Tasa-arvoinen pohjakoulutus ja korkeakoulu jokaiseen maakuntaan.",
    achieved: "Osaamispohja, joka kantoi tietoyhteiskunnan ja teknologiateollisuuden nousun.",
    unforeseen: "Pienenevien ikäluokkien aikana verkko hajottaa resursseja; nuorten koulutustason nousu pysähtyi.",
    nordic: "Naapureissa nuorten aikuisten korkeakoulutus jatkoi kasvuaan Suomen ohi.",
    phases: [
      { year: 1960, label: "Korkeakoulutus laajenee", kind: "paatos", node: "korkeakoulutuksen-massoittuminen-1960" },
      { year: 1968, label: "Peruskoulu-uudistus", kind: "paatos", node: "peruskoulu-1968" },
      { year: 1990, label: "Tietoyhteiskunnan nousu", kind: "seuraus", node: "tietoyhteiskunta-1980" },
      { year: 2010, label: "Koulutustaso pysähtyy", kind: "lukko" },
    ],
    links: [{ to: "/uudistuvuuden-kuntotesti", label: "Uudistuvuuden kuntotesti" }],
  },
];

/** Years from the first decision to the first "lock" phase. */
export function lag(d: Decision): number {
  const first = d.phases.find((p) => p.kind === "paatos");
  const lock = d.phases.find((p) => p.kind === "lukko");
  return first && lock ? lock.year - first.year : 0;
}

/** Horizontal position 0..1 on the shared timeline. */
export const pos = (year: number) => (Math.min(END, Math.max(START, year)) - START) / (END - START);
