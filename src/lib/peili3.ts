// Pohjoismainen peili 3: peilien 1 ja 2 käyrät, tapahtumat ja tulkinta yhdellä näytöllä.
// Säännöt: docs/pohjoismainen-peili-3.md; muu laskenta docs/pohjoismainen-peili-2.md.
import type { Maa } from "./pohjoismaat-macro";
import {
  ALKU,
  LOPPU,
  MERKKIPAALUT,
  MIN1,
  VUODET,
  kayra,
  rivi,
  teemaKayrat,
  viimeisin,
  type Erokayra,
  type Merkkipaalu,
} from "./peili2";
import {
  IKKUNA,
  kaikkiMuutokset,
  lahella,
  perustaso,
  TAPAHTUMAT,
  type Tapahtuma,
} from "./peili2-tapahtumat";
import { T_KRIISIT } from "./pohjoismaat-taydennys";

export const PEILI3_DOC = "docs/pohjoismainen-peili-3.md";
export const POIKKEAMA_KYNNYS = 0.9;

export type Poikkeama = {
  alku: number;
  loppu: number;
  suunta: 1 | -1;
  huippu: { vuosi: number; d: number };
  /** osuus käyrän vuosista, joilla |Δ| on pienempi kuin huipun */
  harvinaisuus: number;
};

/** Peili 1:n poikkeamasääntö peili 2:n muutokselle: |Δ| yli 90. persentiilin, peräkkäiset vuodet jaksoksi. */
export function poikkeamat(arvot: (number | null)[], eka = ALKU): Poikkeama[] {
  const ms = kaikkiMuutokset(arvot, eka);
  if (!ms.length) return [];
  const abs = ms.map((m) => Math.abs(m.d)).sort((a, b) => a - b);
  const q = abs[Math.min(abs.length - 1, Math.floor(POIKKEAMA_KYNNYS * abs.length))]!;
  const harv = (d: number) => ms.filter((m) => Math.abs(m.d) < Math.abs(d)).length / ms.length;
  const out: Poikkeama[] = [];
  let cur: Poikkeama | null = null;
  for (const m of ms) {
    if (Math.abs(m.d) <= q) {
      cur = null;
      continue;
    }
    const suunta = m.d > 0 ? 1 : -1;
    if (cur && cur.suunta === suunta && m.vuosi === cur.loppu + 1) {
      cur.loppu = m.vuosi;
      if (Math.abs(m.d) > Math.abs(cur.huippu.d)) cur.huippu = m;
    } else {
      cur = { alku: m.vuosi, loppu: m.vuosi, suunta, huippu: m, harvinaisuus: 0 };
      out.push(cur);
    }
  }
  for (const p of out) p.harvinaisuus = harv(p.huippu.d);
  return out;
}

export const VERROKKI_NIMI: Record<Maa, string> = {
  FIN: "Suomi",
  SWE: "Ruotsi",
  DNK: "Tanska",
  NOR: "Norja",
};
export const VERROKKI_VIIVA: Record<Maa, string | undefined> = {
  FIN: undefined,
  SWE: undefined,
  DNK: "7 4",
  NOR: "2 3",
};

/** Kuhunkin erikseen: teemakäyrät Suomi–verrokki-pareille. */
export function erikseen(verrokit: Maa[]): { maa: Maa; kayrat: Erokayra[] }[] {
  return verrokit.map((maa) => ({ maa, kayrat: teemaKayrat(["FIN", maa]) }));
}

export type Tapahtuma3 = Omit<Tapahtuma, "lahde"> & {
  lahde: Tapahtuma["lahde"] | "jst";
  maa?: Maa;
};

/** JST:n pankkikriisien alkuvuodet tapahtumina (kriisit ja sokit -joukko, oma kaista). */
export const PANKKIKRIISIT: Tapahtuma3[] = (Object.entries(T_KRIISIT) as [Maa, number[]][])
  .flatMap(([maa, vs]) =>
    vs.map((v): Tapahtuma3 => ({
      avain: `jst:${maa}:${v}`,
      kaista: "kriisi",
      vuosi: v,
      loppu: v,
      nimi: `Pankkikriisi alkaa: ${VERROKKI_NIMI[maa]}`,
      laji: "pankkikriisi (JST)",
      teksti: "",
      seuraus: "",
      paino: maa === "FIN" ? 4 : 3,
      teemat: ["Rahoitus"],
      lahde: "jst",
      maa,
    })),
  )
  .filter((t) => t.vuosi >= ALKU && t.vuosi <= LOPPU)
  .sort((a, b) => a.vuosi - b.vuosi);

export const KAIKKI_TAPAHTUMAT: Tapahtuma3[] = [...TAPAHTUMAT, ...PANKKIKRIISIT].sort(
  (a, b) => a.vuosi - b.vuosi || b.paino - a.paino,
);

export const lahella3 = (t: Tapahtuma3, vuosi: number) => lahella(t as Tapahtuma, vuosi);
export const perustaso3 = (alku: number) =>
  perustaso(alku, LOPPU, KAIKKI_TAPAHTUMAT as Tapahtuma[]);

/** Teemaselitteet: mitä "ylempänä" tarkoittaa ja mitkä sarjat vetävät eri suuntiin. Eivät arvota.
 *  Säännöt: docs/pohjoismainen-peili-3.md (lisäys 18.12.2026) ja docs/ohjeet/julkinen-talous-merkki-ja-teemajako.md. */
export const SELITTEET: Readonly<Record<string, string>> = {
  Talous:
    "Ylempänä: Suomen BKT asukasta kohden ja työn tuottavuus ovat korkeammalla tasolla tai kasvavat nopeammin kuin verrokeilla (osa sarjoista vertaa tasoa, osa 10 vuoden kasvua). Kiinnikurominen näkyy kasvusarjoissa ylempänä, vaikka taso olisi alempana.",
  Tuotanto:
    "Ylempänä: suurempi osuus työllisistä tai arvonlisästä kyseisellä toimialalla. Osuudet summautuvat sataan, joten yhden alan suurempi osuus on toisen pienempi: käyrä lähellä nollaa voi kätkeä selvän rakenne-eron. Mukana myös investoinnit ja suorat sijoitukset suhteessa BKT:hen.",
  Työ:
    "Ylempänä: Suomessa suurempi työttömyys, työllisyys, työvoimaosuus, työtunnit, järjestäytymisaste tai nopeampi reaalipalkkojen kasvu. Työttömyys- ja työllisyyssarjat vetävät vastakkaisiin suuntiin, joten teeman sarjat on luettava erikseen.",
  "Kysyntä ja ulkomaankauppa":
    "Ylempänä: suurempi kulutuksen, investointien, viennin tai tuonnin osuus BKT:stä, suurempi vaihtotaseen ylijäämä tai nopeampi valuutan heikkeneminen dollariin ja nopeampi reaalisen valuuttakurssin vahvistuminen (10 vuoden muutos). Vienti ja tuonti liikkuvat usein yhdessä, vaihtotase niiden erotuksena.",
  "Hinnat ja korot":
    "Ylempänä: Suomessa nopeampi inflaatio, korkeammat korot tai nopeampi asuntojen reaalihintojen nousu (10 vuoden muutos). Yhteisen valuutan ja kiinteiden kurssien aikana korkoerot ovat pieniä.",
  Rahoitus:
    "Ylempänä: suurempi yksityinen ja kotitalouksien velka suhteessa BKT:hen tai suurempi lainojen suhde talletuksiin. Kertoo rahoituksen syvyydestä ja velkaantumisesta, ei sen hyvyydestä.",
  "Julkisen sektorin koko":
    "Ylempänä: Suomessa suuremmat julkiset menot, tulot ja verotulot suhteessa BKT:hen. Suurempi ei tarkoita parempaa eikä huonompaa.",
  "Julkisen talouden tasapaino":
    "Ylempänä: Suomessa enemmän alijäämää ja velkaa suhteessa BKT:hen kuin verrokeilla. Alijäämä on esitetty positiivisena (lähteen ylijäämäsarja käännetty). Velka on bruttovelkaa: julkisia varoja ei ole vähennetty.",
  "Julkiset menot tehtävittäin":
    "Ylempänä: Suomi käyttää tehtäviin (hallinto, puolustus, terveys, koulutus, sosiaaliturva ym.) suuremman osuuden BKT:stä. Menoluokat voivat poiketa eri suuntiin ja kumota toisiaan; suuret menot voivat kertoa laajoista palveluista, suuremmasta tarpeesta tai pienemmästä BKT:stä.",
  Verotus:
    "Ylempänä: suurempi kyseisen veron osuus julkisista tuloista tai BKT:stä. Teema kuvaa verorakennetta: jos yhtä veroa kerätään enemmän, toista kerätään usein vähemmän, joten sarjat kumoavat toisiaan.",
  Tulonjako:
    "Ylempänä: suurempi työn tulo-osuus, suuremmat ylimpien tulo- ja varallisuusosuudet, suurempi Gini-indeksi tai suurempi alimman puoliskon tulo-osuus. Alimman 50 %:n osuus ja työn tulo-osuus vetävät eri suuntaan kuin ylimpien osuudet ja Gini, joten käyrä ei kerro suoraan tasaisuudesta.",
  Hyvinvointi:
    "Ylempänä: Suomessa suuremmat sosiaali- ja terveysmenot suhteessa BKT:hen tai enemmän sairaalapaikkoja ja lääkäreitä asukasta kohden. Suuret menot voivat kertoa laajoista palveluista, suuremmasta tarpeesta (esim. ikärakenne, työttömyys) tai pienemmästä BKT:stä.",
  Koulutus:
    "Ylempänä: Suomessa enemmän koulutusvuosia, suurempi osallistumisaste eri koulutusasteilla tai suuremmat julkiset koulutusmenot suhteessa BKT:hen. Brutto-osallistumisaste voi ylittää 100 % (myös muun ikäiset opiskelijat).",
  Osaaminen:
    "Ylempänä: suuremmat T&K-menot suhteessa BKT:hen tai nopeampi patenttihakemusten kasvu (10 vuoden kasvu, ei määrä).",
  Teknologia:
    "Ylempänä: enemmän matkapuhelinliittymiä tai internetin käyttäjiä väestöön suhteutettuna. Ero näkyy lähinnä käyttöönoton aikana; kun käyttö yleistyy kaikkialla, erot kapenevat.",
  Väestö:
    "Ylempänä: Suomessa suurempi kyseisen ikäryhmän osuus, mediaani-ikä tai huoltosuhde, suurempi väkiluvun kasvu, syntyvyys, kuolleisuus, nettomuutto tai kaupunkiväestön osuus, pidempi elinajanodote tai suurempi lapsikuolleisuus. Sarjat kuvaavat eri ilmiöitä ja vetävät eri suuntiin, joten teeman sarjat on luettava erikseen.",
  Energia:
    "Ylempänä: suuremmat päästöt ja energiankulutus asukasta kohden, suurempi energiaintensiteetti tai suurempi fossiilisten, uusiutuvien, vesi- tai ydinvoiman osuus. Fossiilisten ja uusiutuvien osuudet vetävät vastakkaisiin suuntiin; kylmä ilmasto ja energiavaltainen teollisuus nostavat kulutusta.",
  Instituutiot:
    "Ylempänä: suuremmat V-Demin demokratia-, kansalaisyhteiskunta- ja vapausindeksit tai suurempi korruptioindeksi. Korruptioindeksissä suurempi luku tarkoittaa enemmän korruptiota, joten se vetää eri suuntaan kuin muut sarjat.",
  Turvallisuus:
    "Ylempänä: Suomessa enemmän henkirikoksia, vankeja tai poliisin tietoon tulleita pahoinpitelyjä asukasta kohden. Vankiluku kertoo myös rangaistuskäytännöistä ja tietoon tulleet rikokset ilmoitusalttiudesta.",
  Kulttuuri:
    "Ylempänä: enemmän kirjastoja, elokuvasaleja, museoita ja julkaisuja asukasta kohden, enemmän käyntejä, suurempi kotimaisten elokuvien tai julkisen radion osuus tai suuremmat julkiset kulttuurimenot. Määritelmät vaihtelevat maittain; ero voi kertoa myös tilastoinnista.",
  "Kansalaisyhteiskunta (V-Dem)":
    "Ylempänä: V-Demin asiantuntija-arvioissa Suomessa enemmän järjestö-, ilmaisu-, uskonnon- ja lehdistönvapautta ja vähemmän repressiota kuin verrokeilla. Kaikki maat ovat asteikon yläpäässä, joten pienetkin erot näkyvät käyrässä suurina.",
  Väestönkehitys:
    "Ylempänä: nopeampi väkiluvun kasvu, suurempi syntyvyys, kuolleisuus tai hedelmällisyys, pidempi elinajanodote tai suurempi 75 vuotta täyttäneiden osuus. Sarjat vetävät eri suuntiin (esim. kuolleisuus ja elinajanodote), joten ne on luettava erikseen.",
  Muuttoliike:
    "Ylempänä: suurempi nettomuutto (maahan muuttaneet miinus maasta muuttaneet) suhteessa väkilukuun. Alempana Suomesta muutettiin suhteessa enemmän pois tai sinne muutettiin vähemmän kuin verrokkeihin.",
  Kaupungistuminen:
    "Ylempänä: suurempi kaupunkiväestön osuus (HYDE) tai kaupungeissa asuvien osuus (DEGURBA). Määritelmät eroavat; ero kertoo asutusrakenteesta, ei paremmuudesta.",
  Vientisuunnat:
    "Ylempänä: suurempi tavaravienti Länsi- tai Itä-Eurooppaan suhteessa BKT:hen. Kertoo kauppasuhteiden suuntautumisesta; Suomen Itä-Euroopan sarja alkaa 1918, joten autonomian ajan Venäjän-kauppa ei näy.",
  Palvelukauppa:
    "Ylempänä: palveluiden osuus Suomen viennistä tai tuonnista on suurempi kuin verrokeilla, eli tavaroiden osuus on pienempi.",
  "Viennin volyymi ja vaihtosuhde":
    "Ylempänä: viennin tai tuonnin volyymi kasvoi kymmenen edellisen vuoden aikana nopeammin tai vaihtosuhde (vienti- ja tuontihintojen suhde) parani enemmän kuin verrokeilla. Kyse on muutoksesta, ei tasosta.",
  "Tuottavuuden kasvu toimialoittain":
    "Ylempänä: työn tuottavuus (arvonlisä tehtyä työtuntia kohden) kasvoi toimialalla kymmenen edellisen vuoden aikana nopeammin kuin verrokeilla. Kyse on kasvusta, ei tasosta; julkisten palvelujen tuottavuus mitataan pitkälti panosten kautta.",
  "Työtuntien kasvu toimialoittain":
    "Ylempänä: toimialalla tehdyt työtunnit kasvoivat kymmenen edellisen vuoden aikana nopeammin (tai vähenivät hitaammin) kuin verrokeilla. Kertoo rakennemuutoksen suunnasta, ei paremmuudesta.",
  "Vapaa-aika":
    "Ylempänä: enemmän vuosityötunteja työllistä kohden, pidempi odotettu aika eläkkeellä tai suurempi vapaa-ajan kulutuksen osuus. Työtunnit vetävät vastakkaiseen suuntaan kuin muut (enemmän työtä tarkoittaa vähemmän vapaa-aikaa), joten käyrä voi jäädä lähelle nollaa.",
};
/** Norjan varoitukset teemoihin, joissa öljytalous vääristää vertailua. */
export const NORJA: Readonly<Record<string, string>> = {
  "Julkisen talouden tasapaino":
    "Norjan julkinen talous on öljytulojen ja valtion rahaston takia poikkeuksellinen: suuri ylijäämä ja bruttovelka, jota vastaavat moninkertaiset varat. Vertailu Norjaan liioittelee Suomen eroa.",
  "Viennin volyymi ja vaihtosuhde":
    "Norja verrokkina: öljyn ja kaasun hinnat heiluttavat Norjan vaihtosuhdetta poikkeuksellisen paljon, mikä siirtää verrokkitasoa öljyn hinnan mukana. Vertaa Ruotsi + Tanska -asetukseen.",
  "Tuottavuuden kasvu toimialoittain":
    "Norja verrokkina: teollisuus (B–E) sisältää öljyn ja kaasun tuotannon, jonka arvonlisä työtuntia kohden vaihtelee tuotantomäärien mukaan. Vertaa Ruotsi + Tanska -asetukseen.",
};
export const NORJA_VAROITUS = NORJA["Julkisen talouden tasapaino"]!;
/** Selitteet käyrälle; Norjan varoitus, kun Norja on verrokkina ja teemassa on sellainen. */
export function selitteet(id: string, maat: Maa[]): string[] {
  const out = SELITTEET[id] ? [SELITTEET[id]!] : [];
  if (maat.includes("NOR") && NORJA[id]) out.push(NORJA[id]!);
  return out;
}

/** Kulttuurin ja urheilun merkkipaalut (TTT): taustamerkintöjä, eivät perustasossa. */
export const MERKIT: Merkkipaalu[] = MERKKIPAALUT;
export const merkkiLahella = (t: Merkkipaalu, vuosi: number, ikkuna = IKKUNA) => Math.abs(t.v - vuosi) <= ikkuna;

/** Alkaen-painikkeet. */
export const JAKSOT = [1850, 1900, 1950, 1990];
/** Käyrän ensimmäinen havaittu vuosi. */
export const alkuvuosi = (a: (number | null)[]) => {
  const i = a.findIndex((v) => v != null);
  return i < 0 ? null : ALKU + i;
};
/** Vasemman luettelon käyrät: alkavat ennen seuraavan Alkaen-painikkeen vuotta (viimeisellä kaikki). */
export function jaksonKayrat<K extends Pick<Erokayra, "arvot">>(ks: K[], alku: number): K[] {
  const raja = JAKSOT.find((v) => v > alku) ?? Infinity;
  return ks.filter((k) => {
    const a = alkuvuosi(k.arvot);
    return a !== null && a < raja;
  });
}

/** Kaistan nimilappu: "Ahon hallitus" → "Ahon", "Paasion II hallitus" → "Paasion II" (genetiivi säilyy). */
export const lyhytHallitus = (nimi: string) => nimi.replace(/ hallitus$/, "");

/** Otsikko: käyrä, jonka viimeisin arvo on itseisarvoltaan suurin. */
export function karki(ks: Erokayra[]): { k: Erokayra; vuosi: number; v: number } | null {
  let best: { k: Erokayra; vuosi: number; v: number } | null = null;
  for (const k of ks) {
    const p = viimeisin(k.arvot);
    if (p && (!best || Math.abs(p.v) > Math.abs(best.v))) best = { k, ...p };
  }
  return best;
}

// --- Lähentyminen ja erkaantuminen (docs/pohjoismainen-peili-3.md, lisäys 18.12.2026)
export const LAHENTYMINEN = { jakso: 5, vali: 20, minJakso: 3, raja: 0.15, puoli: 0.1 } as const;

const etaisyysMuisti = new Map<string, (number | null)[]>();
/** Etäisyys: sarjojen |k|-arvojen keskiarvo vuosittain, kun vähintään puolet (ja 2, min1-teemoissa 1) on havaittu. */
export function etaisyys(k: Pick<Erokayra, "id" | "sarjat">, maat: Maa[]): (number | null)[] {
  const key = `${k.id}|${k.sarjat.map((s) => s.id).join()}|${maat.join()}`;
  const old = etaisyysMuisti.get(key);
  if (old) return old;
  const pienin = MIN1.has(k.id) ? 1 : 2;
  const min = Math.max(pienin, Math.ceil(k.sarjat.length / 2));
  const ks = k.sarjat.map((s) => kayra(rivi(s, maat)));
  const out = VUODET.map((_, t) => {
    const ok = ks.map((r) => r[t]).filter((v): v is number => v != null);
    return ok.length >= min ? ok.reduce((a, b) => a + Math.abs(b), 0) / ok.length : null;
  });
  etaisyysMuisti.set(key, out);
  return out;
}

/** Jakson keskiarvo vuosilta loppu−4…loppu; null, jos havaintoja on alle kolme. */
export function jaksoKa(a: (number | null)[], loppu: number, eka = ALKU): number | null {
  const xs: number[] = [];
  for (let v = loppu - LAHENTYMINEN.jakso + 1; v <= loppu; v++) {
    const x = a[v - eka];
    if (x != null) xs.push(x);
  }
  return xs.length >= LAHENTYMINEN.minJakso ? xs.reduce((p, q) => p + q, 0) / xs.length : null;
}

export type Suunta = "erkaantunut" | "ennallaan" | "lahentynyt";
export type Lahentyminen = {
  k: Erokayra;
  ennen: number;
  nyt: number;
  d: number;
  suunta: Suunta;
  /** Suomi siirtyi verrokkien toiselle puolelle (käyrän jaksokeskiarvot eri puolilla, |x| ≥ 0,1). */
  puoliVaihtui: boolean;
};
/** Etäisyyden muutos 20 vuodessa (viiden vuoden jaksot); null, jos ei laskettavissa. */
export function lahentyminen(k: Erokayra, maat: Maa[], vuosi: number): Lahentyminen | null {
  const e = etaisyys(k, maat);
  const nyt = jaksoKa(e, vuosi);
  const ennen = jaksoKa(e, vuosi - LAHENTYMINEN.vali);
  if (nyt === null || ennen === null) return null;
  const d = nyt - ennen;
  const suunta: Suunta = d <= -LAHENTYMINEN.raja ? "lahentynyt" : d >= LAHENTYMINEN.raja ? "erkaantunut" : "ennallaan";
  const a = jaksoKa(k.arvot, vuosi - LAHENTYMINEN.vali);
  const b = jaksoKa(k.arvot, vuosi);
  const puoliVaihtui =
    a !== null && b !== null && Math.sign(a) !== Math.sign(b) && Math.min(Math.abs(a), Math.abs(b)) >= LAHENTYMINEN.puoli;
  return { k, ennen, nyt, d, suunta, puoliVaihtui };
}
