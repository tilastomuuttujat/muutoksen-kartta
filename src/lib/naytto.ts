// Näyttöverkko: hypoteesit, testit ja näytön kertymä. Rekisteri: docs/naytto-rekisteri.md (kirjattu
// ennen testejä), tulokset: src/data/naytto.json (scripts/naytto/build.py). Tilan säännöt ovat
// puhtaita funktioita, jotta ne voidaan testata ja ne ovat näkyvillä, eivät mustassa laatikossa.
import raw from "@/data/naytto.json";

export type Design = "annos" | "luonnollinen" | "toisto" | "ajoitus" | "tasmallisyys";
export type Result = "tukee" | "kumoaa" | "ei-ratkea" | "ei-testattu";
export type Status = "oletus" | "ristiriita" | "ehdokas" | "tuettu" | "vahvasti-tuettu" | "kumottu";

export const DESIGNS: Record<Design, { label: string; strength: "vahva" | "keski" | "heikko"; question: string }> = {
  annos: { label: "Annos–vaste", strength: "vahva", question: "Muuttuvatko enemmän altistuneet alueet tai ryhmät enemmän?" },
  luonnollinen: { label: "Luonnollinen koe", strength: "vahva", question: "Poikkeaako Suomi verrokeistaan juuri tapahtuman jälkeen?" },
  toisto: { label: "Toisto", strength: "keski", question: "Toistuuko sama yhteys muissa maissa?" },
  ajoitus: { label: "Ajoitus", strength: "heikko", question: "Muuttuuko syy ennen seurausta?" },
  tasmallisyys: { label: "Täsmällisyys", strength: "heikko", question: "Osuuko vaikutus juuri siihen, mihin mekanismi ennustaa?" },
};
export const RESULTS: Record<Result, { label: string; symbol: string }> = {
  tukee: { label: "Tukee", symbol: "✔" },
  kumoaa: { label: "Kumoaa", symbol: "✖" },
  "ei-ratkea": { label: "Ei ratkea", symbol: "◐" },
  "ei-testattu": { label: "Ei testattu", symbol: "?" },
};
export const STATUSES: Record<Status, { label: string; info: string; step: number }> = {
  oletus: { label: "Oletus", info: "ei vielä testattu, tai testit eivät ratkaisseet", step: 0 },
  ristiriita: { label: "Ristiriitainen", info: "testejä puolesta ja vastaan, mutta kumoavat eivät riitä kumoamaan (sääntö lisätty 27.11.2026)", step: 0 },
  ehdokas: { label: "Ehdokas", info: "vähintään yksi testi tukee, mikään ei kumoa", step: 1 },
  tuettu: { label: "Tuettu", info: "kaksi eri asetelmaa tukee, niistä yksi vahva, mikään ei kumoa", step: 2 },
  "vahvasti-tuettu": { label: "Vahvasti tuettu", info: "lisäksi vähintään yksi ennuste on osunut", step: 3 },
  kumottu: { label: "Kumottu", info: "vahva asetelma tai kaksi testiä kumoaa", step: -1 },
};

export type Test = { id: string; design: Design; result: Result; summary: string; date?: string; detail?: unknown };
export type Prediction = {
  id: string; target: string; year: number; point: number; lo: number; hi: number;
  registered: string; basis: string; actual: number | null;
};

/** Ennusteen tila: odottaa, osui (toteutunut 80 %:n välillä) tai meni ohi. */
export const predictionState = (p: Prediction): "odottaa" | "osui" | "ohi" =>
  p.actual == null ? "odottaa" : p.actual >= p.lo && p.actual <= p.hi ? "osui" : "ohi";

/** Tilan säännöt (docs/naytto-rekisteri.md). */
export function statusOf(tests: Pick<Test, "design" | "result">[], predictions: Prediction[] = []): Status {
  const done = tests.filter((t) => t.result !== "ei-testattu");
  const against = done.filter((t) => t.result === "kumoaa");
  if (against.some((t) => DESIGNS[t.design].strength === "vahva") || against.length >= 2) return "kumottu";
  const support = done.filter((t) => t.result === "tukee");
  if (support.length === 0) return "oletus";
  // Tukevia testejä ja yksi heikko kumoava: ristiriitainen (sääntölisäys 27.11.2026).
  if (against.length > 0) return "ristiriita";
  const designs = new Set(support.map((t) => t.design));
  const strong = support.some((t) => DESIGNS[t.design].strength === "vahva");
  if (designs.size >= 2 && strong) {
    return predictions.some((p) => predictionState(p) === "osui") ? "vahvasti-tuettu" : "tuettu";
  }
  return "ehdokas";
}

type H1Data = {
  tests: Test[];
  expectations: Test;
  temporary: Test;
  firstborn: Test;
  firstbornCohorts: Test;
  predictions: Prediction[];
  model: { a: number; b: number; sd: number; n: number };
  fiTfrLast: [number, number];
  nordic: { tfr: Record<string, [number, number][]>; uw: Record<string, [number, number][]> };
};
export type Describe = {
  income2008: Record<string, [number, number][]>;
  dti: Record<string, [number, number][]>;
  moneyGrowth: [number, number][];
  creditGrowth: [number, number][];
  recovery: Record<string, { g2008_2015: number; g2015_2019: number; peak2008_2014: [number, number]; dipFrom: number | null; regained: number | null }>;
};
type Data = {
  built: string;
  hypotheses: { h1: H1Data; h1g: { tests: Test[]; predictions: Prediction[]; describe: Describe }; h1f: { tests: Test[]; predictions: Prediction[] }; h1e: { tests: Test[]; predictions: Prediction[]; model: { a: number; b: number; sd: number; n: number } }; h2: { tests: Test[]; predictions: Prediction[] }; h3: { tests: Test[]; predictions: Prediction[] }; h4: { tests: Test[]; predictions: Prediction[] }; h5: { tests: Test[]; predictions: Prediction[] }; h7: { tests: Test[]; predictions: Prediction[] }; h8: { tests: Test[]; predictions: Prediction[] }; h9: { tests: Test[]; predictions: Prediction[] }; h10: { tests: Test[]; predictions: Prediction[]; extra: Record<string, unknown> }; h11: { tests: Test[]; predictions: Prediction[] }; h12: { tests: Test[]; predictions: Prediction[] }; h13: { tests: Test[]; predictions: Prediction[] }; h15: { tests: Test[]; predictions: Prediction[] }; h16: { tests: Test[]; predictions: Prediction[] }; h17: { tests: Test[]; predictions: Prediction[] }; h18: { tests: Test[]; predictions: Prediction[] }; h19: { tests: Test[]; predictions: Prediction[] }; h20: { tests: Test[]; predictions: Prediction[] }; h21: { tests: Test[]; predictions: Prediction[] }; h22: { tests: Test[]; predictions: Prediction[] }; h23: { tests: Test[]; predictions: Prediction[] }; h24: { tests: Test[]; predictions: Prediction[] }; h24b: { tests: Test[]; predictions: Prediction[] }; h24c: { tests: Test[]; predictions: Prediction[] }; h24d: { tests: Test[]; predictions: Prediction[] }; h24e: { tests: Test[]; predictions: Prediction[] }; h24f: { tests: Test[]; predictions: Prediction[] }; h25: { tests: Test[]; predictions: Prediction[] }; h25b: { tests: Test[]; predictions: Prediction[] }; h25c: { tests: Test[]; predictions: Prediction[] }; h25d: { tests: Test[]; predictions: Prediction[] }; h26: { tests: Test[]; predictions: Prediction[] }; h26b: { tests: Test[]; predictions: Prediction[] }; h26c: { tests: Test[]; predictions: Prediction[] }; h26d: { tests: Test[]; predictions: Prediction[] }; h26e: { tests: Test[]; predictions: Prediction[] }; h27: { tests: Test[]; predictions: Prediction[] }; h27b: { tests: Test[]; predictions: Prediction[] }; h28: { tests: Test[]; predictions: Prediction[] }; h28b: { tests: Test[]; predictions: Prediction[] }; h29: { tests: Test[]; predictions: Prediction[] }; h29b: { tests: Test[]; predictions: Prediction[] }; h29c: { tests: Test[]; predictions: Prediction[] }; h30: { tests: Test[]; predictions: Prediction[] }; h30b: { tests: Test[]; predictions: Prediction[] }; h30c: { tests: Test[]; predictions: Prediction[] }; h31: { tests: Test[]; predictions: Prediction[] }; h31b: { tests: Test[]; predictions: Prediction[] }; h31c: { tests: Test[]; predictions: Prediction[] }; h32: { tests: Test[]; predictions: Prediction[] }; h33: { tests: Test[]; predictions: Prediction[] }; h33b: { tests: Test[]; predictions: Prediction[] }; h34: { tests: Test[]; predictions: Prediction[] }; h35: { tests: Test[]; predictions: Prediction[] }; h36: { tests: Test[]; predictions: Prediction[] }; h36b: { tests: Test[]; predictions: Prediction[] }; h36c: { tests: Test[]; predictions: Prediction[] }; h37: { tests: Test[]; predictions: Prediction[] }; h37b: { tests: Test[]; predictions: Prediction[] }; h38: { tests: Test[]; predictions: Prediction[] }; h38b: { tests: Test[]; predictions: Prediction[] }; h38c: { tests: Test[]; predictions: Prediction[] }; h39: { tests: Test[]; predictions: Prediction[] }; h39b: { tests: Test[]; predictions: Prediction[] }; h39c: { tests: Test[]; predictions: Prediction[] }; h40: { tests: Test[]; predictions: Prediction[] }; h41: { tests: Test[]; predictions: Prediction[] }; h42: { tests: Test[]; predictions: Prediction[] }; h42b: { tests: Test[]; predictions: Prediction[] }; h42c: { tests: Test[]; predictions: Prediction[] }; h43: { tests: Test[]; predictions: Prediction[] }; h43b: { tests: Test[]; predictions: Prediction[] }; h43c: { tests: Test[]; predictions: Prediction[] }; h44: { tests: Test[]; predictions: Prediction[] }; h44b: { tests: Test[]; predictions: Prediction[] }; h45: { tests: Test[]; predictions: Prediction[] }; h45b: { tests: Test[]; predictions: Prediction[] }; h46: { tests: Test[]; predictions: Prediction[] }; h47: { tests: Test[]; predictions: Prediction[] }; h47b: { tests: Test[]; predictions: Prediction[] }; h48: { tests: Test[]; predictions: Prediction[] }; h49: { tests: Test[]; predictions: Prediction[] }; h50: { tests: Test[]; predictions: Prediction[] }; h51: { tests: Test[]; predictions: Prediction[] }; h52: { tests: Test[]; predictions: Prediction[] }; h53: { tests: Test[]; predictions: Prediction[] }; h54: { tests: Test[]; predictions: Prediction[] }; h55: { tests: Test[]; predictions: Prediction[] }; h56: { tests: Test[]; predictions: Prediction[] }; h57: { tests: Test[]; predictions: Prediction[] }; h58: { tests: Test[]; predictions: Prediction[] }; h59: { tests: Test[]; predictions: Prediction[] }; h60: { tests: Test[]; predictions: Prediction[] }; h61: { tests: Test[]; predictions: Prediction[] }; h62: { tests: Test[]; predictions: Prediction[] }; h62b: { tests: Test[]; predictions: Prediction[] }; h63: { tests: Test[]; predictions: Prediction[] }; h63b: { tests: Test[]; predictions: Prediction[] }; h64: { tests: Test[]; predictions: Prediction[] }; h65: { tests: Test[]; predictions: Prediction[] }; h66: { tests: Test[]; predictions: Prediction[] }; h67: { tests: Test[]; predictions: Prediction[] }; h68: { tests: Test[]; predictions: Prediction[] }; h68b: { tests: Test[]; predictions: Prediction[] }; h69: { tests: Test[]; predictions: Prediction[] }; h14: { tests: Test[]; predictions: Prediction[]; extra: { dev1992_1999pct: number } }; h6: { tests: Test[]; predictions: Prediction[]; extra: Record<string, { dev: number; pct: number; percentile: number }> } };
};
export const NAYTTO = raw as unknown as Data;

export type Hypothesis = {
  id: string;
  title: string;
  claim: string;
  registered: string;
  preregistered: string; // mihin nähden ennalta kirjattu
  map: { edge: string; confidence: "vahva" | "kohtalainen" | "heikko" | null };
  tests: Test[];
  predictions: Prediction[];
  reading: string;
  next: string;
};

const h1 = NAYTTO.hypotheses.h1;
const t = (id: string, list: Test[]) => list.find((x) => x.id === id)!;

export const HYPOTHESES: Hypothesis[] = [
  {
    id: "h1",
    title: "Nuorten naisten työttömyys → syntyvyys",
    claim: "25–34-vuotiaiden naisten työttömyyden nousu laskee syntyvyyttä noin kahden vuoden viiveellä.",
    registered: "2026-11-27",
    preregistered: "Testit kirjattiin ennen ajoa. Lähtöhavainto (skanneri, r = −0,66) ei ollut ennalta kirjattu.",
    map: { edge: "Globaali finanssikriisi → Historiallisen matalan syntyvyyden aika", confidence: "heikko" },
    tests: h1.tests,
    predictions: [],
    reading:
      "Yhteys toistuu Pohjoismaissa, myös ilman Suomea. Maakuntien välillä sitä ei kuitenkaan ole: alueilla, joissa nuorten naisten työttömyys nousi muita enemmän, syntyvyys ei laskenut muita enemmän. Väite oman tai lähialueen työttömyyden vaikutuksesta kumoutuu. Jäljelle jää koko maan tilanteeseen liittyvä yhteys (H1b).",
    next: "Tarkennus kirjattiin uudeksi hypoteesiksi H1b.",
  },
  {
    id: "h1b",
    title: "Kansallinen talousepävarmuus → syntyvyys",
    claim: "Syntyvyys reagoi koko maan talousnäkymiin, joita nuorten aikuisten työttömyys mittaa, noin kahden vuoden viiveellä. Alue-eroja se ei selitä.",
    registered: "2026-11-27",
    preregistered: "Kirjattu H1:n testien jälkeen, joten H1:n tulokset eivät ole sille ennalta kirjattuja. Ennusteet ja tulevat testit ovat.",
    map: { edge: "Globaali finanssikriisi → Historiallisen matalan syntyvyyden aika", confidence: "heikko" },
    tests: [
      { ...t("toisto", h1.tests), summary: `${t("toisto", h1.tests).summary}. Testi tehtiin H1:lle ennen tätä merkintää.` },
      h1.expectations,
    ],
    predictions: h1.predictions,
    reading:
      "Odotustesti kumosi mielialaan perustuvan selityksen: kuluttajien luottamuksen nousua ei seurannut syntyvyyden nousu, vaikka nuorten naisten työttömyys samoissa maissa ja samoina vuosina ennusti syntyvyyttä selvästi. Syntyvyys näyttää seuraavan koko maan työmarkkinatilannetta, ei yleistä talousmielialaa eikä oman alueen työttömyyttä. Ennusteet vuosille 2026 ja 2027 ratkeavat, kun Tilastokeskus julkaisee syntyvyysluvut.",
    next: "Tarkennus kirjattiin uudeksi hypoteesiksi H1c (työn epävarmuus).",
  },
  {
    id: "h1c",
    title: "Nuorten aikuisten työn epävarmuus → syntyvyys",
    claim: "Syntyvyys seuraa nuorten aikuisten työn epävarmuutta koko maassa. Määräaikaisuus mittaa epävarmuutta työttömyyttä suoremmin, koska se koskee myös niitä, joilla on työ.",
    registered: "2026-11-27",
    preregistered: "Kirjattu H1:n ja H1b:n testien jälkeen ja ennen määräaikaisuustestin laskentaa.",
    map: { edge: "Globaali finanssikriisi → Historiallisen matalan syntyvyyden aika", confidence: "heikko" },
    tests: [h1.temporary],
    predictions: [],
    reading:
      "Määräaikaisuus ei ennustanut syntyvyyttä missään neljästä maasta, eikä se lisännyt mitään työttömyyden lisäksi. Työttömyys ennusti samoissa maissa ja samoina vuosina selvästi. Kolmen tarkennuksen jälkeen jäljelle jää kapea havainto: syntyvyys seuraa koko maan nuorten naisten työttömyyttä kahden vuoden viiveellä, mutta ei alueen omaa työttömyyttä, ei mielialaa eikä määräaikaisuutta. Mekanismi on vielä auki.",
    next: "Perheen perustamisen lykkääntyminen kirjattiin uudeksi hypoteesiksi H1d. Politiikkareitti (perhepolitiikka ja julkinen talous reagoivat työttömyyteen) on vielä testaamatta.",
  },
  {
    id: "h1d",
    title: "Perheen perustamisen lykkääntyminen → syntyvyys",
    claim: "Koko maan nuorten naisten työttömyys kuvaa sitä, kuinka vaikeaa on vakiinnuttaa työura. Se siirtää perheen perustamista, joten vaikutus näkyy ennen kaikkea esikoisissa.",
    registered: "2026-11-27",
    preregistered: "Kirjattu H1:n, H1b:n ja H1c:n testien jälkeen ja ennen esikoistestin laskentaa.",
    map: { edge: "Globaali finanssikriisi → Historiallisen matalan syntyvyyden aika", confidence: "heikko" },
    tests: [h1.firstborn, h1.firstbornCohorts],
    predictions: [],
    reading:
      "Esikoisten syntyvyys seurasi koko maan työttömyyttä selvästi, myöhempien lasten heikommin, kuten lykkääntyminen ennustaa. Ikäluokkatestissä huonona aikana työmarkkinoille tulleilla oli 30 ikävuoteen mennessä trendiin nähden vähemmän esikoisia (r = −0,88), mutta yhteys ei erottunut sattumasta, koska molemmat käyrät muuttuvat hitaasti. Raakaluvuissa laman ikäluokilla ei näy notkahdusta: ikäluokkien pitkä lasku on paljon suurempi kuin mahdollinen laman vaikutus. Hypoteesi on ehdokas, ei vielä tuettu.",
    next: "Lyhyiden, äkillisten muutosten testi: alueittainen tai vuosittainen vertailu, jossa hidas ikäluokkatrendi ei sotke. Toinen vaihtoehto on toistaa ikäluokkatesti Ruotsin aineistolla, jossa 1990-luvun lama osui eri ikäluokkiin.",
  },
  {
    id: "h1e",
    title: "Nuorten aikuisten työllisyys → syntyvyys",
    claim: "Kun 30–34-vuotiaiden työllisyys paranee, syntyvyys nousee noin kahden vuoden päästä.",
    registered: "2026-11-27",
    preregistered: "Seulan jyvä. Seulan vahvistus tehtiin ennen tätä merkintää. Annos–vaste ja ennusteet kirjattiin ennen laskentaa.",
    map: { edge: "Globaali finanssikriisi → Historiallisen matalan syntyvyyden aika", confidence: "heikko" },
    tests: NAYTTO.hypotheses.h1e.tests,
    predictions: NAYTTO.hypotheses.h1e.predictions,
    reading:
      "Seula löysi yhteyden Suomesta, ja se vahvistui Ruotsissa, Norjassa ja Tanskassa. Maakuntien välillä se ei kuitenkaan näy: alueilla, joissa nuorten aikuisten työllisyys parani muita enemmän, syntyvyys ei noussut muita enemmän. Sama kuvio toistui työttömyydellä (H1). Työmarkkinat ja syntyvyys liikkuvat yhdessä koko maan tasolla, mutta oman alueen työtilanne ei näytä olevan reitti.",
    next: "Asuntomarkkinareitti testattiin (H1f). Muuttoliikkeen vaikutuksen voi tarkistaa vertaamalla maakuntia, joista muutetaan vähän.",
  },
  {
    id: "h1f",
    title: "Asuntomarkkinat → syntyvyys",
    claim: "Perheasunnon hinta ratkaisee: kun asuntojen reaalihinnat tai korot nousevat, syntyvyys laskee noin 1–2 vuoden päästä. Yhteys on vähintään yhtä vahva kuin työllisyyden.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa H1:n ja H1e:n tulosten jälkeen.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h1f.tests,
    predictions: [],
    reading:
      "Asuntojen hinnat ja korot liikkuivat odotettuun suuntaan, mutta yhteys syntyvyyteen oli heikko ja selvästi heikompi kuin työllisyyden samoilla vuosilla ja samoissa maissa. Asuntomarkkinat eivät näillä mittareilla selitä, miksi syntyvyys seuraa koko maan työmarkkinoita. Hintatesti kattaa vain vuodet 2005–, joten pieni vaikutus voi jäädä näkymättä.",
    next: "Seuraava kansallinen reitti: perhepolitiikka. Jos etuuksien ja päivähoidon muutokset reagoivat työttömyyteen ja syntyvyys niihin, päätösten ajoitus kertoo sen.",
  },
  {
    id: "h1g",
    title: "Rahan riittävyys → syntyvyys",
    claim: "Kun kotitalouksien käytettävissä olevat reaalitulot tai luotonsaanti kasvavat, syntyvyys nousee noin 1–2 vuoden päästä. Yhteys on vähintään yhtä vahva kuin työllisyyden.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa käyttäjän kysymyksestä: vähensikö finanssikriisi kotitalouksien rahaa, ja näkyykö se syntyvyydessä?",
    map: { edge: "Globaali finanssikriisi → Historiallisen matalan syntyvyyden aika", confidence: "heikko" },
    tests: NAYTTO.hypotheses.h1g.tests,
    predictions: [],
    reading:
      "Kotitalouksien reaalitulot ennustavat syntyvyyttä selvästi koko maan tasolla, erityisesti Suomessa, mutta heikommin kuin työllisyys. Maakuntien välillä yhteys on väärän suuntainen: alueilla, joiden tulot nousivat muita enemmän, syntyvyys ei noussut muita enemmän. Kolmas kerta sama kuvio: työttömyys, työllisyys ja tulot ennustavat syntyvyyttä maiden tasolla mutta eivät maakuntien välillä.",
    next: "Toistuva kuvio on nyt oma kysymyksensä: miksi syntyvyys seuraa koko maan tilannetta mutta ei oman alueen? Testattavia selityksiä ovat muuttoliike (perheet muuttavat), kansalliset päätökset ja yhteinen ilmapiiri. Muuttoliikkeen voi testata vertaamalla maakuntia, joihin ja joista muutetaan vähän.",
  },
  {
    id: "h3",
    title: "Kansanterveystyö 1972 → elinajanodote",
    claim: "Kansanterveyslaki ja Pohjois-Karjala-projekti (1972) nopeuttivat elinajanodotteen kasvua ennen kaikkea sydän- ja verisuonikuolleisuuden kautta.",
    registered: "2026-11-27",
    preregistered: "Alue- ja kuolinsyytestit kirjattiin ennen ajoa. Luonnollinen koe tehtiin päivää aiemmin Mitä jos? -näkymässä.",
    map: { edge: "Kansanterveyslaki (solmu, ei yhteyttä terveysvaikutuksiin)", confidence: null },
    tests: NAYTTO.hypotheses.h3.tests,
    predictions: [],
    reading:
      "Suomi erkani verrokeistaan juuri 1972 jälkeen, ja Pohjois-Karjalassa verenkiertoelinten kuolleisuuden osuus laski toiseksi eniten 23 alueesta. Projektin vertailualue Pohjois-Savo oli neljäs, mikä sopii siihen, että kansanterveystyö levisi nopeasti muuallekin. Koko maan kuolinsyytesti jäi rajan alle.",
    next: "Kartan aineistoon voisi lisätä yhteyden Kansanterveyslaki → elinajanodotteen nousu (ehdotus Lovableen).",
  },
  {
    id: "h4",
    title: "Työttömyys → julkisten palvelujen kasvu hidastuu",
    claim: "Kun työttömyys nousee, julkisten palvelujen (terveys, koulutus, hoiva) reaalikasvu hidastuu 1–2 vuoden päästä, kun taas rahaetuudet kasvavat automaattisesti.",
    registered: "2026-11-27",
    preregistered: "Seulan jyvä (aikajako). Toisto muissa maissa ja täsmällisyystesti kirjattiin ennen laskentaa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h4.tests,
    predictions: [],
    reading:
      "Suomessa julkisten palvelujen kasvu on hidastunut työttömyyden noustessa, ja yhteys kesti seulan aikajaon. Ruotsissa ja Tanskassa sama yhteys on heikko. Lisäksi rahaetuuksien kasvu hidastui vähintään yhtä paljon kuin palvelujen, joten kyse näyttää olevan julkisten menojen yleisestä sopeuttamisesta, ei palveluihin kohdistuvasta leikkauksesta.",
    next: "Suomen erityispiirteen testi: kuntien palvelumenot ja valtionosuudet. Jos sopeutus kulki valtionosuuksien kautta, kuntien palvelujen kasvun pitäisi hidastua eniten niissä kunnissa, joiden tuloista valtionosuudet ovat suurin osa (annos–vaste).",
  },
  {
    id: "h5",
    title: "Nuorten aikuisten työttömyys pitkittyy",
    claim: "Työttömyysaalto jättää jäljen: pitkäaikaistyöttömien osuus nousee ja pysyy koholla, ja huonona aikana työmarkkinoille tulleet ikäluokat ovat vielä 33–37-vuotiaina muita harvemmin töissä.",
    registered: "2026-11-27",
    preregistered: "Seulan jyvä (maajako). Pysyvyys- ja ikäluokkatesti kirjattiin ennen laskentaa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h5.tests,
    predictions: [],
    reading:
      "Työttömyyden nousua seuraa pitkäaikaistyöttömyyden kasvu, joka on vielä kolmen vuoden päästä koholla kaikissa neljässä Pohjoismaassa. Pitkän aikavälin jälki ei kuitenkaan näy: 1990-luvun laman aikana työmarkkinoille tulleet ikäluokat olivat 33–37-vuotiaina työllisyydeltään muiden tasolla. Työllisyydellä mitattuna jälki haalistuu noin kymmenessä vuodessa. Tulot, terveys ja perheen perustaminen ovat eri kysymyksiä, joita tämä testi ei mittaa.",
    next: "Tarkennus: jälki voi näkyä muualla kuin työllisyydessä. Seuraavaksi kannattaisi testata laman ikäluokkien tulot ja esikoisen saamisen ikä samalla ikäluokka-asetelmalla (aineisto: StatFin tulonjako ja 12dm).",
  },
  {
    id: "h6",
    title: "Alkoholiveron alennus 2004 → alkoholikuolleisuus",
    claim: "Alkoholiveron alennus maaliskuussa 2004 (noin kolmannes, samaan aikaan kun Viro liittyi EU:hun) nosti alkoholiperäistä kuolleisuutta. Muihin kuolinsyihin se ei vaikuttanut.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema, ei seulasta.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h6.tests,
    predictions: [],
    reading:
      "Alkoholikuolleisuus nousi vuodesta 2003 vuoteen 2007 noin kolmanneksella, kun alkoholin reaalihinta laski noin 15 %, ja kääntyi laskuun, kun hinta nousi veronkorotusten myötä vuosina 2008–2014. Järjestys sopii väitteeseen, ja myynnin ja kuolleisuuden yhteys vuositasolla tukee mekanismia. Kirjatut katkos- ja annostestit jäivät kuitenkin rajan alle: kuolleisuus nousi jo ennen alennusta, ja vuositason aineisto (alle 30 vuotta) on liian lyhyt erottamaan vaikutusta muusta vaihtelusta. Miehillä katkos oli selvempi kuin naisilla; henkirikoksissa sitä ei näy.",
    next: "Vahvempi asetelma vaatii tarkemman aineiston: kuukausittainen kuolleisuus (StatFin 11bf, 1969–) veronmuutosten ympärillä tai alue-erot Viron tuonnin mukaan (Etelä-Suomi vs. muut). Kuukausiaineisto erottaisi maaliskuun 2004 katkoksen vuoden sisäisestä vaihtelusta.",
  },
  {
    id: "h7",
    title: "Työttömyys → itsemurhat",
    claim: "Työttömyyden nousu lisää itsemurhia.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema, ei seulasta.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h7.tests,
    predictions: [],
    reading:
      "Maakunnissa, joissa työttömyys oli muita korkeampi, itsemurhia ei ollut seuraavana vuonna enempää, ja koko maan tasollakin yhteys on heikko. Työikäisten itsemurhat alkoivat nousta jo 1980-luvun lopulla ennen lamaa, olivat korkeimmillaan 1990–1993 ja kääntyivät pitkään laskuun 1990-luvun puolivälissä, vaikka työttömyys oli yhä korkea. Itsemurhakuolleisuuden pitkä lasku sopii paremmin muihin selityksiin, kuten mielenterveyspalvelujen ja -lääkityksen muutoksiin ja itsemurhien ehkäisyprojektiin (1986–1996), joita tämä testi ei mittaa.",
    next: "Muut selitykset testattiin: alkoholi (H8, ristiriitainen) ja masennuslääkkeet (H9, ehdokas).",
  },
  {
    id: "h8",
    title: "Alkoholi → itsemurhat",
    claim: "Alkoholinkäytön kasvu lisää itsemurhia.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. H7:n testaamaton selitys.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h8.tests,
    predictions: [],
    reading:
      "Suomessa alkoholin myynti ja työikäisten itsemurhat ovat liikkuneet yhdessä 1960-luvulta asti. Ruotsissa, Norjassa ja Tanskassa yhteys on kuitenkin päinvastainen, eikä vuoden 2004 veronalennus näy itsemurhissa, vaikka se näkyi alkoholikuolleisuudessa. Yhteys näyttää suomalaiselta erityispiirteeltä, esimerkiksi humalahakuisen juomatavan takia, mutta tätä selitystä ei ole testattu.",
    next: "Suomen erityispiirteen testi: jos humalahakuisuus selittää, yhteyden pitäisi olla vahvempi alkoholimyrkytysten ja väkevien juomien kuin oluen ja viinin myynnin kanssa.",
  },
  {
    id: "h9",
    title: "Masennuslääkkeet → itsemurhat",
    claim: "Masennuslääkkeiden käytön kasvu vähentää itsemurhia.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. H7:n testaamaton selitys.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h9.tests,
    predictions: [],
    reading:
      "Neljässä Pohjoismaassa yhdessä masennuslääkkeiden käytön kasvu on kulkenut itsemurhien vähenemisen kanssa samana vuonna, selvimmin Norjassa. Suomessa yhteys on päinvastainen, ja Suomen itsemurhien suurin lasku 1990-luvulla tapahtui ennen kuin lääkeaineisto alkaa. Samanaikainen yhteys ei kerro, kumpi muuttui ensin.",
    next: "Pidempi lääkeaineisto (Kela, Suomi 1990–) ja ikäryhmittäinen vertailu: jos lääkkeet vaikuttavat, itsemurhien pitäisi laskea eniten niissä ikäryhmissä, joissa käyttö kasvoi eniten.",
  },
  {
    id: "h10",
    title: "Oppivelvollisuuden laajennus 2021 → nuorten syrjäytyminen",
    claim: "Oppivelvollisuuden laajennus 18 ikävuoteen (ikäluokasta 2005) vähensi niiden 18-vuotiaiden osuutta, jotka eivät opiskele eivätkä ole töissä.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h10.tests,
    predictions: [],
    reading:
      "Laajennuksen kaksi ensimmäistä ikäluokkaa eivät eronneet aiemmista: niiden 18-vuotiaiden osuus, jotka eivät opiskele eivätkä ole töissä, oli 2023–2024 noin 5 %, kuten aiemminkin, ja 21-vuotiailla muutos oli samaa luokkaa. Tulos koskee kuitenkin vain tilannetta vuoden lopussa, kun koko ikäluokka on jo täyttänyt 18 ja oppivelvollisuus on päättynyt. Sitä, pysyivätkö nuoret koulussa oppivelvollisuuden aikana, tästä aineistosta ei voi mitata, koska alle 18-vuotiaat on luokiteltu opiskelijoiksi.",
    next: "Oikea mittari olisi toisen asteen keskeyttäminen ja tutkinnon suorittaminen ikäluokittain (Tilastokeskus: koulutuksen keskeyttäminen ja sijoittuminen). Ensimmäiset luvut laajennuksen ikäluokista, jotka ovat suorittaneet tutkinnon tai eivät, valmistuvat vuosina 2025–2026.",
  },
  {
    id: "h11",
    title: "Ulkomaan kansalaisten osuus → Suomen kansalaisten työllisyys",
    claim: "Kun ulkomaan kansalaisten osuus työikäisistä kasvaa, Suomen kansalaisten työllisyys heikkenee.",
    registered: "2026-11-27",
    preregistered: "Päätestit kirjattiin ennen laskentaa. Tarkistukset ja niiden seuraukset kirjattiin päätestien jälkeen mutta ennen tarkistusten laskentaa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h11.tests,
    predictions: [],
    reading:
      "Päätestissä maakunnissa, joissa ulkomaan kansalaisten osuus kasvoi muita enemmän, Suomen kansalaisten työllisyys oli seuraavana vuonna heikompi. Tarkistukset osoittivat, että yhteys syntyy alueiden pitkistä kehityssuunnista: osuus kaksi vuotta myöhemmin ”ennustaa” nykyistä työllisyyttä yhtä vahvasti, ja kun kunkin maakunnan oma kehityssuunta otetaan huomioon, yhteys katoaa. Ulkomaan kansalaisten osuus on siis kasvanut eniten maakunnissa, joiden työllisyys on kehittynyt muita heikommin, mutta aineisto ei osoita, että kasvu olisi heikentänyt työllisyyttä. Kansalaisuuden saamisen vaikutusta ryhmien koostumukseen ei voitu testata.",
    next: "Tarkempi testi vaatisi syntyperän tai kielen mukaan jaotellun alueaineiston, jolloin kansalaisuuden saaminen ei sotke vertailua, sekä asetelman, jossa maahanmuuton alueellinen jakautuminen ei riipu työpaikoista (esim. pakolaisten kuntasijoitus).",
  },
  {
    id: "h12",
    title: "Taantuma → vähemmän liikennekuolemia",
    claim: "Kun työttömyys nousee, liikennekuolemat vähenevät, koska työmatkoja ja muuta ajoa on vähemmän.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema. Maakuntatestissä vakiotarkistukset.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h12.tests,
    predictions: [],
    reading:
      "Ruotsissa, Norjassa ja Tanskassa liikennekuolemat ovat vähentyneet työttömyyden noustessa, kuten taantumahypoteesi ennustaa. Suomessa yhteys on heikompi ja 2000-luvulla jopa päinvastainen. Maakuntien välinen yhteys näytti aluksi tukevan väitettä, mutta vakiotarkistus osoitti sen syntyvän alueiden pitkistä kehityssuunnista: liikennekuolemat ovat vähentyneet eniten maakunnissa, joissa työttömyys on kehittynyt muita heikommin.",
    next: "Mekanismin testi: jos taantuma vähentää ajamista, liikennesuoritteen (ajetut kilometrit) pitäisi laskea työttömyyden noustessa, ja liikennekuolemat ajettua kilometriä kohden eivät muuttuisi. Suomen poikkeavuutta voisi tutkia vertaamalla, miten ajosuorite on Suomessa reagoinut suhdanteisiin.",
  },
  {
    id: "h13",
    title: "Talouskasvun ja päästöjen irtikytkentä",
    claim: "Talouskasvu ja päästöt kulkivat ennen tiiviisti yhdessä, mutta vuodesta 2005 alkaen yhteys heikkeni: päästöjen jousto BKT:n suhteen on pienempi, ja päästöt laskevat vaikka talous kasvaa.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h13.tests,
    predictions: [],
    reading:
      "Tulos on kaksijakoinen. Päästöt laskivat vuodesta 2005 kaikissa neljässä Pohjoismaassa 18–46 %, vaikka talous kasvoi 14–39 %: pitkä kehityssuunta irtosi kasvusta. Vuodesta toiseen päästöt seuraavat taloutta kuitenkin edelleen, jopa tiiviimmin kuin ennen: taantumissa 2009 ja 2020 ne laskivat jyrkästi. Kirjattu mittari, vuosimuutosten jousto, mittasi suhdanneherkkyyttä eikä pitkää kehitystä, joten hypoteesi kumoutui sääntöjen mukaan, vaikka väitteen ydin näkyy aineistossa.",
    next: "Tarkennus oikealla mittarilla (H13b): päästöjen muutos nollakasvun vuonna (vakiotermi) ennen ja jälkeen 2005. Koska luvut on jo nähty, testi ei olisi ennalta kirjattu; uusi ennalta kirjattava testi olisi esimerkiksi ennuste vuoden 2025 päästöistä BKT-ennusteen perusteella.",
  },
  {
    id: "h14",
    title: "Avioerolain uudistus 1988 → avioerot",
    claim: "Avioliittolain uudistus 1.1.1988, joka poisti syyllisyysperusteet ja salli eron puolen vuoden harkinta-ajan jälkeen, lisäsi avioeroja.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h14.tests,
    predictions: [],
    reading:
      "Avioeroja oli 1988–1991 noin 39 % enemmän kuin aiempi kehitys ennusti, ja poikkeama oli suurempi kuin missään tavallisessa jaksossa 1960-luvulta alkaen. Solmittujen avioliittojen määrä pysyi ennallaan, joten muutos koski juuri eroja. Taso ei palannut: vielä 1990-luvun lopulla avioeroja oli noin puolet enemmän kuin vanha trendi ennusti. Uudistus ei siis vain purkanut kasautuneita eroja, vaan muutti avioerojen tason pysyvästi.",
    next: "Kartan aineistoon voisi lisätä yhteyden avioliittolain uudistuksesta (1988) avioerojen tasoon (ehdotus Lovableen). Jatkotesti: näkyykö muutos eniten pitkissä avioliitoissa, joissa syyllisyysperusteet olivat aiemmin suurin este?",
  },
  {
    id: "h15",
    title: "Euron käyttöönotto 2002 → hinnat",
    claim: "Euron käyttöönotto käteisenä tammikuussa 2002 nosti hintoja Suomessa, koska hintoja pyöristettiin ylöspäin. Vaikutus näkyy eniten pienissä ostoksissa, kuten ravintoloissa ja kahviloissa.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h15.tests,
    predictions: [],
    reading:
      "Euron käyttöönotto ei näy Suomen vuosi-inflaatiossa, kun sitä verrataan Ruotsiin, Tanskaan ja Norjaan, joissa euroa ei otettu käyttöön: ero vuonna 2002 oli +0,3 prosenttiyksikköä, mikä on tavallista vuosivaihtelua. Ravintoloiden ja kahviloiden hinnat, joissa pyöristyksen pitäisi näkyä selvimmin, nousivat Suomessa vähemmän kuin vertailumaissa. Testi mittaa tilastoitua hintatasoa, ei koettua inflaatiota; kokemus kalliimmasta arjesta voi johtua näkyvistä pienistä hinnoista, joita indeksi painottaa vähän.",
    next: "Tarkempi testi: kuukausi-indeksi (tammikuu 2002) ja yksittäiset pienet ostokset, kuten kahvikuppi ja parturi, joiden hinnoissa pyöristys näkyisi suoraan.",
  },
  {
    id: "h16",
    title: "Kieltolain kumoaminen 1932 → henkirikokset",
    claim: "Kieltolain kumoaminen 5.4.1932 vähensi henkirikoksia, koska laittomien alkoholimarkkinoiden väkivalta väheni.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h16.tests,
    predictions: [],
    reading:
      "Tappoja ja murhia oli kumoamisen jälkeisinä vuosina 1933–1937 kolmannes vähemmän kuin kieltolain viimeisinä vuosina, ja lasku oli jyrkempi kuin yhdessäkään tavallisessa viisivuotisjaksossa sotien jälkeen. Pahoinpitelyt eivät kuitenkaan vähentyneet. Tämä sopii ajatukseen, että kuolemaan johtanut väkivalta liittyi salakauppaan ja trokaukseen eikä alkoholinkäyttöön yleensä, mutta sitä ei ole testattu. Henkirikokset olivat huipussaan jo 1929, joten lama ja muut 1930-luvun muutokset voivat selittää osan laskusta.",
    next: "Mekanismin testi: jos laskun takana on laittomien markkinoiden väheneminen, henkirikosten pitäisi vähentyä eniten alueilla, joilla salakuljetus oli yleisintä (rannikko ja satamakaupungit), ja salakuljetusrikosten määrän pitäisi pudota kumoamisen jälkeen.",
  },
  {
    id: "h17",
    title: "Neuvolalaki 1944 → imeväis- ja äitiyskuolleisuus",
    claim: "Kunnallisten äitiys- ja lastenneuvoloiden perustaminen (1944) vähensi imeväis- ja äitiyskuolleisuutta enemmän kuin aiempi kehitys ja sodan jälkeinen yleinen terveyden paraneminen selittävät.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "Kunnallinen äitiys- ja lastenneuvola 1944 (solmu)", confidence: null },
    tests: NAYTTO.hypotheses.h17.tests,
    predictions: [],
    reading:
      "Imeväiskuolleisuus ei laskenut neuvolalain jälkeen sotaa edeltänyttä kehitystä nopeammin: vuosina 1946–1951 se oli suunnilleen siinä, mihin 1920–30-lukujen lasku olisi vienyt. Äitiyskuolleisuus sen sijaan romahti: 1946–1951 se oli keskimäärin 179 / 100 000 synnytystä, kun se 1927–1938 oli 340 (−47 %). Trendiin verrattu −68 % liioittelee, koska äitiyskuolleisuus oli 1930-luvulla nousussa. Muun väestön kuolleisuus pysyi ennallaan, joten parannus koski nimenomaan äitejä. Äitien kohdalla neuvolat, antibiootit lapsivuodekuumeeseen ja sairaalasynnytysten yleistyminen osuvat samaan aikaan, eikä tämä asetelma erota niitä.",
    next: "Erottava testi: jos neuvolat vaikuttivat, äitiyskuolleisuuden pitäisi laskea ensin niissä kunnissa, joihin neuvola perustettiin aikaisin (laki antoi siirtymäajan). Antibioottien vaikutus olisi ollut samanaikainen kaikkialla.",
  },
  {
    id: "h18",
    title: "Muutto Ruotsiin seurasi työmarkkinoita",
    claim: "Suuren Ruotsiin muuton vaihtelua 1960–1992 selittivät Suomen työttömyys (työntö) ja Ruotsin talouskasvu (veto); paluumuutto Suomeen reagoi päinvastoin.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h18.tests,
    predictions: [],
    reading:
      "Suomen työttömyyden nousu ei lisännyt muuttoa Ruotsiin, vaan muutto väheni samana vuonna. Ruotsin talouskasvun ja paluumuuton yhteydet olivat ennustetun suuntaisia mutta eivät merkitseviä. Todennäköinen syy on, että Suomen ja Ruotsin suhdanteet kulkevat yhdessä: kun Suomen työttömyys nousee, myös Ruotsin veto heikkenee samaan aikaan. Tätä selitystä ei ole testattu.",
    next: "Oikeampi mittari: maiden välinen ero (Ruotsin ja Suomen työttömyyden tai kasvun erotus). Jos muutto seurasi eroa, sen pitäisi ennustaa muuttoa vahvemmin kuin kumpikaan maa yksin.",
  },
  {
    id: "h19",
    title: "Nopeusrajoitukset käänsivät liikennekuolemat",
    claim: "Liikennekuolemat kääntyivät laskuun 1973, kun yleinen nopeusrajoitus vakinaistettiin (ja 1975 tuli turvavyöpakko). Öljykriisin vähentämä liikenne ei yksin selitä käännettä.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h19.tests,
    predictions: [],
    reading:
      "Kuolemat kääntyivät laskuun vuoden 1972 huipun jälkeen, ja 1973–1976 kuolleita oli neljännes trendiä vähemmän. Käänne ei kuitenkaan ollut poikkeuksellinen verrattuna myöhempiin tavallisiin jaksoihin. Vakavuuden ennustettua laskua ei näkynyt: loukkaantumiset vähenivät lähes samassa suhteessa kuin kuolemat. Se sopii yhtä hyvin öljykriisin vähentämään liikenteeseen kuin nopeuden laskuun.",
    next: "Erottelu vaatii mittarin, jota tämä sarja ei anna: kuolleet ajosuoritetta kohden (liikenteen määrä 1970-luvulla) tai tieluokittain, sillä rajoitus koski maanteitä mutta ei taajamia.",
  },
  {
    id: "h20",
    title: "Keskiolut ruokakauppoihin 1969",
    claim: "Vuoden 1969 alkoholilaki (keskiolut ruokakauppoihin ja kahviloihin, alkoholiliikkeitä maaseudulle) lisäsi alkoholin kulutusta ja alkoholiin liittyvää väkivaltaa.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h20.tests,
    predictions: [],
    reading:
      "Alkoholin myynti kasvoi Suomessa yhdessä vuodessa 46 %, kun muissa Pohjoismaissa kasvu oli 2–7 %. Erotus oli suurempi kuin yhtenäkään muuna vuonna 1961–2024. Poliisin tietoon tulleet pahoinpitelyt kasvoivat samana vuonna 38 %, enemmän kuin minään muuna vuonna 1950–2022, mutta petokset eivät poikenneet tavallisesta. Hyppy kohdistui siis siihen, mihin mekanismi ennustaa.",
    next: "Pahoinpitelyt kasvoivat myös 1970-luvulla; seuraava testi olisi annos: kasvoiko väkivalta enemmän alueilla, joille alkoholiliikkeet ja keskioluen myynti tulivat ensimmäistä kertaa (entiset kieltokunnat)?",
  },
  {
    id: "h21",
    title: "Vankiluvun lasku lisäsi rikollisuutta",
    claim: "Kun vankiluku laski 1970-luvulta 1990-luvulle, rikollisuus kasvoi, koska vankilassa olevat eivät voi tehdä rikoksia (eristysvaikutus).",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h21.tests,
    predictions: [],
    reading:
      "Vuosimuutosten yhteys oli väitteen suuntainen mutta heikko ja satunnaisvaihtelun rajoissa. Pitkä kuva on kaksijakoinen: vankiluku puolittui 1965–1995 ja väkivalta ja ryöstöt kasvoivat, mutta suuri osa kasvusta tapahtui jo ennen kuin vankiluku oli laskenut paljon, ja 2000-luvulla ryöstöt vähenivät vankiluvun pysyessä ennallaan.",
    next: "Vertailu muihin Pohjoismaihin, joissa vankiluku ei laskenut samalla tavalla (Lappi-Seppälän tunnettu asetelma), vaatii niiden rikossarjat; niitä ei ole aineistossa.",
  },
  {
    id: "h22",
    title: "EU-jäsenyys laski ruoan hintaa",
    claim: "EU-jäsenyys 1.1.1995 laski ruoan suhteellista hintaa Suomessa pysyvästi, kun maatalouden rajasuoja purkautui.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h22.tests,
    predictions: [],
    reading:
      "Ruoan suhteellinen hinta laski Suomessa 1995 lähes 10 %, kun Tanskassa ja Norjassa lasku oli noin 1,5 %. Ero oli suurempi kuin yhtenäkään muuna vuonna 1981–2021, eikä se palautunut: viidessä vuodessa ero kasvoi 12 prosenttiin. Molemmat testit ovat samaa asetelmaa, joten tila on ehdokas. Ruotsi liittyi samaan aikaan, mutta sen ruoka halpeni vasta 1996 ja vähemmän; se oli purkanut maatalouden sääntelyä jo 1990–1991 (ei testattu).",
    next: "Täsmällisyys: laskun pitäisi näkyä maataloustuotteissa (vilja, liha, maito) mutta ei tuontiruoassa (hedelmät, kahvi). Tarvitaan hyödykeryhmittäiset hinnat ennen vuotta 1995.",
  },
  {
    id: "h23",
    title: "Eläkeiän nosto piti 63–64-vuotiaat työssä",
    claim: "Vuoden 2017 eläkeuudistus nosti 63–65-vuotiaiden työllisyyttä juuri niissä ikä- ja vuosiryhmissä, joita alimman vanhuuseläkeiän nousu (3 kk syntymävuotta kohden, 63 v → 65 v) koski.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h23.tests,
    predictions: NAYTTO.hypotheses.h23.predictions,
    reading:
      "63-vuotiaiden työllisyys nousi 32 prosentista (2017) 61 prosenttiin (2024) sitä mukaa kuin alin eläkeikä nousi, ja 64-vuotiaiden nousu kiihtyi 2023, kun nousu ehti heidän ikäänsä (jo aiemmin 63-vuotiaina työssä pysyneet jatkoivat osin myös 64-vuotiaina). Ikä- ja vuosivaikutusten jälkeen täysi annos nosti työllisyyttä 19 ja laski eläkeläisten osuutta 32 prosenttiyksikköä. Ero tarkoittaa, että osa eläkkeeltä pois jääneistä ei ollut töissä vaan esimerkiksi työttömänä.",
    next: "Ennuste vuodelle 2025 on lukittu: 64-vuotiaiden annos nousee 0,50:stä 0,75:een. Jos toteutunut työllisyysaste osuu väliin, hypoteesi nousee vahvasti tuetuksi. 65-vuotiaiden annos nousee nollasta vasta 2030 (syntyneet 1965).",
  },
  {
    id: "h24",
    title: "Devalvaatiot lisäsivät vientiä",
    claim: "Markan devalvaatiot (1957, 1967, 1977–78, 1982, 1991–92) paransivat vientiteollisuuden kilpailukykyä: viennin osuus taloudesta kasvoi ja vienti suhteessa tuontiin kasvoi kahden vuoden kuluessa.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h24.tests,
    predictions: [],
    reading:
      "Jokaisen viiden devalvaation jälkeen viennin osuus BKT:sta kasvoi tavallista enemmän, keskimäärin 16 % kahdessa vuodessa, enemmän kuin yhdessäkään satunnaisessa vertailuvuosien joukossa. Myös määrät kertovat samaa: vienti kasvoi suhteessa tuontiin. Suurin vaikutus oli 1991–92, mutta tulos pysyy ilman sitäkin (jälkikäteinen tarkistus). Testi koskee kahta vuotta; se ei kerro, kuinka pitkään kilpailukykyetu säilyi palkkojen ja hintojen noustessa.",
    next: "Kesto: säilyikö viennin osuus koholla viiden vuoden päästä, vai söikö inflaatio edun (devalvaatiokierre)? Vertailu reaalisen valuuttakurssin kanssa vaatisi kauppapainotetun kurssin ennen vuotta 1970.",
  },
  {
    id: "h24b",
    title: "Devalvaatioiden vientietu säilyi viisi vuotta",
    claim: "Devalvaation jälkeen viennin BKT-osuus pysyi koholla vielä viiden vuoden päästä: kotimaiset palkat ja hinnat eivät syöneet etua (devalvaatiokierre).",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Jatkoa H24:lle; ei muuta H24:n tilaa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h24b.tests,
    predictions: [],
    reading:
      "Keskimäärin viennin osuus oli viiden vuoden päästä 15 % korkeampi kuin devalvaatiovuonna, mikä on harvinaista. Tapaukset kuitenkin eroavat: vuosien 1967 ja 1991 etu säilyi ja kasvoi, mutta vuosien 1957 ja 1982 etu hävisi viidessä vuodessa. Ilman vuotta 1991 keskiarvo on vain +4,6 % (jälkikäteinen tarkistus), joten kestotulos nojaa yhteen tapaukseen. Kahden vuoden vaikutus (H24) oli johdonmukainen, kesto ei.",
    next: "Mikä erotti säilyneet tapaukset kuluneista? Ehdokkaita: palkkaratkaisut devalvaation jälkeen, inflaatio ja idänkauppa. Vaatii palkka- ja hintasarjat tapahtumittain.",
  },
  {
    id: "h24c",
    title: "Inflaatio ja palkat söivät devalvaation edun",
    claim: "Devalvaation vientietu kului niissä tapauksissa, joissa hinnat ja palkat nousivat devalvaation jälkeen nopeimmin (devalvaatiokierre).",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Jatkoa H24b:lle; viisi tapausta, joten testi on hyvin heikko.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h24c.tests,
    predictions: [],
    reading:
      "Suunta oli ennustettu: mitä enemmän hinnat nousivat kolmessa vuodessa devalvaatiosta, sitä enemmän vientietu kului. Viidellä tapauksella yhteys ei kuitenkaan riitä. Ääripäät sopivat kierreselitykseen (1991 hinnat ja palkat nousivat vähiten ja etu kasvoi eniten; 1982 päinvastoin), mutta vuonna 1967 palkat nousivat 29 % ja etu silti säilyi.",
    next: "Suhteellinen mittari: Suomen hinnat ja palkat suhteessa kauppakumppaneihin (reaalinen valuuttakurssi). Vaatii kumppanimaiden sarjat 1957–1996.",
  },
  {
    id: "h24d",
    title: "Reaalisen kurssin vahvistuminen söi devalvaation edun",
    claim: "Devalvaation vientietu säilyi niin kauan kuin reaalinen valuuttakurssi pysyi heikentyneenä; kun Suomen hinnat kurottivat kauppakumppanien edelle (reaalinen vahvistuminen), etu kului.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Jatkoa H24c:lle; reaalinen efektiivinen valuuttakurssi Global Macro Databasesta.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h24d.tests,
    predictions: [],
    reading:
      "Väitteen mekanismi kumoutui: reaalisen kurssin vahvistuminen vuosina 2–5 ei liittynyt edun kulumiseen. Sen sijaan jäljelle jäänyt reaalinen heikkeneminen järjesti tapaukset täydellisesti: vienti kasvoi pysyvästi vuosien 1967, 1977 ja 1991 devalvaatioissa, jotka heikensivät reaalista kurssia 16–18 %, mutta ei vuosina 1957 ja 1982, jolloin reaalinen kurssi ei juuri heikentynyt lainkaan. Ratkaisevaa näyttää olleen se, muuttuiko nimellinen devalvaatio reaaliseksi. Tämä on aineistosta johdettu selitys, ei testattu.",
    next: "Uusi hypoteesi omalla kirjauksella: nimellinen devalvaatio lisää vientiä vain, jos se heikentää reaalista kurssia. Testattava muiden maiden devalvaatioilla (Global Macro Database sisältää REER:n ja viennin kymmenille maille), jotta sitä ei arvioida samalla aineistolla, josta se keksittiin.",
  },
  {
    id: "h24e",
    title: "Devalvaatio lisää vientiä vain, jos se heikentää reaalista kurssia",
    claim: "Nimellinen devalvaatio kasvattaa viennin osuutta taloudesta vain siinä määrin kuin se heikentää reaalista efektiivistä valuuttakurssia (muotoiltu H24d:n Suomen tuloksesta, testattu muiden maiden valuuttakriiseillä).",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Testattu muilla kuin Suomen tapauksilla, jotta väitettä ei arvioida samalla aineistolla, josta se keksittiin.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h24e.tests,
    predictions: [],
    reading:
      "78 valuuttakriisissä 60 maassa yhteys toistui: mitä enemmän reaalinen kurssi jäi heikommaksi, sitä enemmän viennin osuus kasvoi viidessä vuodessa. Väitteen jyrkkä \"vain jos\" -muoto ei saanut tukea: myös kriiseissä, joissa reaalinen kurssi ei juuri heikentynyt, viennin osuus kasvoi tyypillisesti lähes yhtä paljon. Osuus kasvaa kriisin jälkeen myös siksi, että kotimainen kysyntä ja BKT supistuvat (ei testattu).",
    next: "Erota osuuden kasvu viennin määrän kasvusta: kasvoiko vienti itse vai supistuiko BKT? GMD sisältää viennin ja BKT:n kiintein hinnoin vain osalle maista.",
  },
  {
    id: "h24f",
    title: "Kriisin jälkeen vienti kasvoi, eikä vain BKT supistunut",
    claim: "Valuuttakriisin jälkeinen viennin BKT-osuuden nousu johtui pääosin viennin kasvusta eikä BKT:n heikosta kehityksestä (78 kriisiä, ei Suomea).",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Jatkoa H24e:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h24f.tests,
    predictions: [],
    reading:
      "Kilpaileva selitys ei pitänyt: reaalinen BKT kasvoi kriisin jälkeisinä viitenä vuotena tyypillisesti aivan tavalliseen tapaan (mediaanipoikkeama −0,2 %), joten osuuden nousu ei johtunut BKT:n supistumisesta. Viennin arvo kasvoi tavallista enemmän 44 tapauksessa 74:stä (mediaani +6 %), mutta kirjattu merkitsevyysraja jäi niukasti saavuttamatta. Väite jää oletukseksi, vaikka suunta on sen mukainen.",
    next: "Viennin määrä kiintein hinnoin erottaisi määrän ja hinnan; se vaatii toisen lähteen (esimerkiksi Penn World Table tai Eurostat 1995–).",
  },
  {
    id: "h25",
    title: "Euro poisti Suomen korkopreemion",
    claim: "Euroon sitoutuminen (ERM 1996, EMU 1999) poisti Suomen pitkien korkojen preemion Saksaan nähden enemmän kuin omavaluuttaisten maiden yleinen korkojen lähentyminen.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema: mitä euro merkitsi Suomelle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h25.tests,
    predictions: [],
    reading:
      "Suomen korkoero Saksaan pieneni lähes kolme prosenttiyksikköä, enemmän kuin yhdenkään omavaluuttaisen vertailumaan, ja jäi euroaikana Ruotsia pienemmäksi. Väite on säännön mukaan tuettu, mutta vaikutus on pieni: Ruotsi, jolla oli samanlainen 1990-luvun kriisi, sai lähes saman lähentymisen ilman euroa. Suurin osa preemion poistumisesta oli kriisin riskilisän purkautumista; euron oma osuus Ruotsiin verrattuna on noin 0,1–0,3 prosenttiyksikköä.",
    next: "Lyhyet korot ja reaalikorot: euro toi Suomeen EKP:n yhteisen ohjauskoron, joka oli 2000-luvun alussa Suomen tilanteeseen nähden matala. Näkyikö se luotonannossa ja asuntohinnoissa?",
  },
  {
    id: "h25b",
    title: "Ilman omaa valuuttaa sopeutuminen finanssikriisiin oli raskaampaa",
    claim: "Finanssikriisissä omavaluuttaisten maiden reaaliset valuuttakurssit heikkenivät ja helpottivat sopeutumista; euromaissa näin ei käynyt, ja niiden kasvu jäi heikommaksi.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. 11 euromaata ja 10 omavaluuttaista maata; Suomi ja Tanska erikseen.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h25b.tests,
    predictions: [],
    reading:
      "Mekanismin ensimmäinen osa toteutui selvästi: omavaluuttaisten maiden reaalikurssit heikkenivät 2007–2009 (mediaani −6 %), euromaiden eivät (+2 %; Suomi +3 %). Kasvuero oli ennustetun suuntainen, noin 3 prosenttiyksikköä vuoteen 2015, mutta jäi niukasti kirjatun rajan alle. Suomen BKT asukasta kohden oli 2015 lähes 8 % vuoden 2007 alapuolella, kolmanneksi heikoin 23 maasta; siihen vaikuttivat myös Nokian ja metsäteollisuuden rakennemuutos ja Venäjän kauppa (ei testattu). Euromaiden sisällä hajonta oli suurta (Irlanti +23 %, Kreikka −25 %).",
    next: "Erota valuuttakurssi ja velkakriisi: vertaa euromaita, joiden korot eivät nousseet 2010–2012 (Saksa, Alankomaat, Itävalta, Suomi), omavaluuttaisiin maihin.",
  },
  {
    id: "h25c",
    title: "Yhteinen ohjauskorko paisutti asuntohintoja siellä, missä se oli liian matala",
    claim: "Euroalueen yhteinen nimellinen korko tarkoitti nopean inflaation maissa matalaa reaalikorkoa, mikä kiihdytti asuntojen reaalihintoja 1999–2007; Suomessa reaalikorko oli matalampi kuin omaa korkoaan päättäneessä Ruotsissa.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa. Jatkoa H25:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h25c.tests,
    predictions: [],
    reading:
      "Euroalueen tasolla yhteys löytyi: matalan reaalikoron maissa (Irlanti, Espanja) asuntojen reaalihinnat nousivat eniten. Suomi ei kuitenkaan kuulunut niihin: hitaan inflaation vuoksi Suomen reaalikorko oli euromaiden korkein, ja asuntohinnat nousivat selvästi vähemmän kuin Ruotsissa, joka päätti korostaan itse. Euro ei tehnyt Suomen rahapolitiikasta poikkeuksellisen kevyttä.",
    next: "Luotonanto (ei Global Macro Databasessa): kasvoiko kotitalouksien velka nopeimmin matalan reaalikoron euromaissa?",
  },
  {
    id: "h25d",
    title: "Heikompi kasvu johtui valuutasta eikä vain velkakriisistä",
    claim: "Myös ne euromaat, joihin velkakriisi ei osunut, kasvoivat 2007–2015 hitaammin kuin omavaluuttaiset maat.",
    registered: "2026-11-27",
    preregistered: "Kirjattu ennen laskentaa; ydinmaiden määritelmä (korkoero Saksaan ≤ 1,5 %-yks. 2010–2012) kirjattiin ennen tuloksia.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h25d.tests,
    predictions: [],
    reading:
      "Ydineuromaat (Itävalta, Saksa, Ranska, Luxemburg, Alankomaat) kasvoivat 2007–2015 hitaammin kuin omavaluuttaiset maat (mediaani +0,9 % vs. +3,6 %), mikä sopii valuuttamekanismiin, mutta viidellä maalla ero jää tilastollisesti avoimeksi. Suomi olisi koronsa puolesta kuulunut ydinmaihin, mutta sen BKT asukasta kohden jäi jopa velkakriisimaiden mediaanin alle (−7,9 % vs. −4,5 %). Velkakriisi ei siis selitä Suomen heikkoutta; valuuttaa ja Suomen omia rakenteellisia shokkeja (Nokia, metsäteollisuus, Venäjä) tämä aineisto ei erota.",
    next: "Erottaa rakenneshokki valuutasta: vertaa Suomen alueita tai toimialoja, joihin Nokia ja metsäteollisuus eivät osuneet, Ruotsin vastaaviin.",
  },
  {
    id: "h26",
    title: "Nokia ja paperi selittävät suurimman osan Suomen kasvuerosta 2007–2015",
    claim: "Elektroniikka- (Nokia) ja paperiteollisuuden arvonlisän supistuminen selittää suoraan yli puolet Suomen kasvuerosta Ruotsiin, jossa oli samat alat mutta oma valuutta.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Uusi teema: mikä vei kasvua ja mikä vaikeutti sen palautumista. Iskut ja sopeutumiskanava testataan erikseen; eurolle ei anneta osuutta kasvutappiosta.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h26.tests,
    predictions: [],
    reading:
      "Isku oli suuri: elektroniikka oli 2007 lähes 7 % Suomen arvonlisästä, ja sen volyymi supistui vuoteen 2015 mennessä 57 %. Nokian ja paperin suora menetys oli noin 4,5 % koko arvonlisästä. Silti se selittää vain noin viidenneksen Suomen 18 prosenttiyksikön kasvuerosta Ruotsiin ja noin kolmanneksen erosta ydineuromaihin. Suurin osa erosta syntyi muualla taloudessa. Kirjanpito ei sisällä kerrannaisvaikutuksia; niitä testaa H26c.",
    next: "Missä muualla ero syntyi? Erittele muun talouden kasvuero toimialoittain (teollisuus, rakentaminen, palvelut) Suomen ja Ruotsin välillä.",
  },
  {
    id: "h26b",
    title: "Työpaikat vähenivät eniten seutukunnissa, joissa Nokia ja paperi olivat suuria",
    claim: "Mitä suurempi elektroniikan ja paperin osuus seutukunnan työpaikoista oli 2007, sitä enemmän työpaikkoja hävisi 2007–2015.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. 69 seutukuntaa (StatFin 115h, vuoden 2026 aluejako).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h26b.tests,
    predictions: [],
    reading:
      "Suunta oli ennustettu, mutta kirjattu raja jäi niukasti saavuttamatta (p = 0,054). Isku näkyy selvästi muutamassa seutukunnassa: Salossa työpaikoista hävisi 27 %, Jämsässä ja Imatralla noin 15 %, kun seutukuntien mediaani oli −10 %. Oulu on poikkeus: siellä työpaikat lisääntyivät. Koko maassa työpaikkoja katosi laajasti myös seutukunnissa, joissa Nokiaa tai paperia ei juuri ollut.",
    next: "Alue-erot eivät palaudu toimialarakenteeseen. Kokeile kysyntää: julkisen sektorin ja rakentamisen työpaikkojen muutos seutukunnittain.",
  },
  {
    id: "h26c",
    title: "Isku levisi iskualueiden muihin työpaikkoihin",
    claim: "Iskualueilla vähenivät myös muut kuin paperin ja elektroniikan työpaikat (alihankinta, palvelut, paikallinen kysyntä).",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Sama altistus kuin H26b:ssä.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h26c.tests,
    predictions: [],
    reading:
      "Leviämistä ei voitu osoittaa: muiden työpaikkojen muutos ei riippunut altistuksesta (rho = −0,06). Altistuneimmissa seutukunnissa (Oulua lukuun ottamatta) muutkin työpaikat vähenivät 11–18 %, mutta seutukuntien mediaani oli jo −10,5 %, joten ero on pieni.",
    next: "Pendelöinti voi levittää iskun naapuriseutukuntiin. Testaa työssäkäyntialueilla tai asuinpaikan mukaan (115i).",
  },
  {
    id: "h26d",
    title: "Palautuminen oli hitaampaa iskualueilla",
    claim: "Työpaikkojen palautuminen 2015–2019 oli hitaampaa seutukunnissa, joissa Nokian ja paperin osuus oli 2007 suuri.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Sama altistus kuin H26b:ssä.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h26d.tests,
    predictions: [],
    reading:
      "Ei yhteyttä: palautuminen 2015–2019 ei riippunut altistuksesta (rho = −0,01), eikä myöskään kehitys 2019–2024 (rho = +0,01). Palautumisen hitaus oli koko maan ilmiö, ei vain iskualueiden.",
    next: "Palautumisen hitaus koko maassa ohjaa katsomaan kansallisia tekijöitä, kuten kustannustasoa (H26e) ja kysyntää.",
  },
  {
    id: "h26e",
    title: "Suomi sopeutui määrien kautta, koska kustannustaso jousti vasta myöhään",
    claim: "Omalla valuutalla kustannustaso suhteessa kauppakumppaneihin laskee nopeasti kurssin kautta; euroalueella se vaatii palkkamalttia ja kestää, ja sillä välin joustavat vienti ja työllisyys.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. T2:n käännevuosi luettiin huipun jälkeen; kirjaimellisesti luettuna T2 kumoaisi ja tila olisi ristiriitainen (selitetty rekisterissä).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h26e.tests,
    predictions: [],
    reading:
      "Sopeutumisen järjestys sopii väitteeseen. Vuosina 2007–2009 Suomen yksikkötyökustannuksilla laskettu reaalikurssi vahvistui 11 %, kun Ruotsin heikkeni 8 %. Suomen kustannustaso pysyi korkealla vuoteen 2014 ja laski selvästi vasta 2017, kilpailukykysopimuksen vuosina. Vienti palasi vuoden 2008 tasolle vasta 2019, Ruotsissa jo 2011. Asetelmat ovat heikkoja: ne kertovat järjestyksen, eivät sitä, kuinka paljon kasvua euro maksoi.",
    next: "Toistuuko sama järjestys muissa euromaissa, joihin osui vientisektorin isku, ja omavaluuttaisissa maissa, joihin osui vastaava isku?",
  },
  {
    id: "h27",
    title: "Muun talouden kasvuero Ruotsiin syntyi muussa teollisuudessa",
    claim: "Kun Nokia ja paperi jätetään pois, Suomen kasvuero Ruotsiin 2007–2015 syntyi pääosin muussa teollisuudessa ja energiassa, eli vientialoilla, joihin kustannustaso ja vientikysyntä osuvat suoraan.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Jatkoa H26:lle; kilpaileva selitys on H27b.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h27.tests,
    predictions: [],
    reading:
      "Kumottu. Muu teollisuus ja energia selittää vain 11 % muun talouden erosta vuoteen 2015 ja 2 % vuoteen 2019. Muu teollisuus kehittyi Suomessa heikosti, mutta niin myös Ruotsissa. Ero syntyi palveluissa.",
    next: "Kumpi palvelujen ero on: kysynnän heikkoutta vai vientialojen kerrannaisvaikutusta? Panos–tuotostaulukot kertovat, kuinka paljon palveluista myytiin vientiteollisuudelle.",
  },
  {
    id: "h27b",
    title: "Muun talouden kasvuero syntyi kotimarkkina-aloilla",
    claim: "Suomen kasvuero Ruotsiin (Nokia ja paperi pois lukien) syntyi pääosin kotimaisesta kysynnästä riippuvilla aloilla: rakentaminen, kauppa ja kuljetus, kiinteistöt, julkiset ja muut palvelut.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H27:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h27b.tests,
    predictions: [],
    reading:
      "Kotimarkkina-alat selittävät noin puolet muun talouden erosta: 47 % vuoteen 2015 (raja jäi niukasti saavuttamatta) ja 51 % vuoteen 2019. Suurin yksittäinen ero oli kaupassa, kuljetuksessa ja majoituksessa. Toinen puoli syntyi informaatio-, asiantuntija- ja rahoituspalveluissa, joissa osa voi olla Nokian ohjelmisto- ja tutkimustyötä. Kirjanpito kertoo, missä ero näkyy, ei miksi: kaupan ja kuljetuksen heikkous voi myös seurata viennin heikkoutta.",
    next: "Erota kysyntä ja kerrannaisvaikutus panos–tuotostaulukoilla, ja tarkista, kuinka suuri osa J- ja M–N-alojen menetyksestä oli Nokian tutkimus- ja kehitystyötä.",
  },
  {
    id: "h28",
    title: "Palvelujen kasvuero Ruotsiin seurasi viennin heikkoutta",
    claim: "Palvelujen kasvuero Ruotsiin 2007–2015 syntyi pääosin siitä, että vienti, joka käyttää palveluja välituotteina, kasvoi Suomessa heikosti.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Kysyntäpuolen hajotelma vuoden 2015 panos–tuotostaulukoilla; kilpaileva selitys on H28b. Varastot jäivät pois, koska niistä ei ole volyymisarjaa. Korjattu 29.11.2026: seitsemän toimialaa (B, D, F, I, O, P, T) oli pudonnut laskennasta.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h28.tests,
    predictions: [],
    reading:
      "Vienti selittää noin kolmanneksen ennustetusta palvelujen erosta (32 % vuoteen 2015, 36 % vuoteen 2019), eli vähemmän kuin kirjattu puolet. Suomen vienti supistui 2007–2015 8 %, kun Ruotsin kasvoi 13 %, mutta Suomen viennissä palvelujen osuus on pienempi (0,26 vs. 0,35 euroa vientieuroa kohden). Viennin kerrannaisvaikutus on merkittävä, mutta se ei ole ensisijainen kanava. Luvut korjattiin 29.11.2026, kun laskennasta oli pudonnut seitsemän toimialaa (rekisterissä); tila ei muuttunut.",
    next: "Testaa koko ketju: kuinka suuri osa kotitalouksien kulutuksen heikkoudesta seurasi viennin romahduksen tulo- ja työllisyysvaikutuksista?",
  },
  {
    id: "h28b",
    title: "Palvelujen kasvuero Ruotsiin seurasi kotimaisen kysynnän heikkoutta",
    claim: "Palvelujen kasvuero Ruotsiin syntyi pääosin kotimaisesta kysynnästä: kotitalouksien ja julkisesta kulutuksesta sekä investoinneista.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H28:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h28b.tests,
    predictions: [],
    reading:
      "Kotimainen kysyntä selittää noin kaksi kolmasosaa ennustetusta palvelujen erosta (68 % vuoteen 2015, 64 % vuoteen 2019), eniten kotitalouksien kulutus: se kasvoi 2007–2015 Suomessa 7 % ja Ruotsissa 19 %. Myös julkinen kulutus ja investoinnit kasvoivat Ruotsissa nopeammin. Malli tavoittaa noin neljä viidesosaa toteutuneesta palvelujen erosta. Informaatioalan ero ei näy Nokian tutkimuksessa vaan ohjelmisto- ja IT-palveluissa, jotka kasvoivat Ruotsissa voimakkaasti ja Suomessa eivät. Kotitalouksien kulutuksen heikkous voi itsekin johtua viennin romahduksesta, joten tulos kertoo välittömän kanavan, ei koko ketjua.",
    next: "Miksi kotitalouksien kulutus kasvoi Suomessa niin hitaasti: tulot, työllisyys, velkaantuminen vai säästäminen? Ja miksi Ruotsin IT-palvelut kasvoivat ja Suomen eivät?",
  },
  {
    id: "h29",
    title: "Kulutus kasvoi hitaasti, koska tulot kasvoivat hitaasti",
    claim: "Kotitalouksien kulutuksen ero Ruotsiin 2007–2015 johtui pääosin reaalisten käytettävissä olevien tulojen hitaasta kasvusta, ei säästämisasteen noususta.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Jatkoa H28b:lle; kilpaileva selitys on H29b.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h29.tests,
    predictions: [],
    reading:
      "Tulot selittävät koko kulutuksen eron, ja enemmänkin. Reaalitulot kasvoivat 2007–2015 Suomessa 8 % ja Ruotsissa 24 %. Ruotsin säästämisaste nousi enemmän kuin Suomen (9,6 → 13,7 % vs. 6,7 → 8,2 %), joten ilman sitä kulutuksen ero olisi ollut vielä suurempi.",
    next: "Mistä tulojen ero koostui: H29c.",
  },
  {
    id: "h29b",
    title: "Kulutus kasvoi hitaasti, koska kotitaloudet säästivät enemmän",
    claim: "Kotitalouksien kulutuksen ero Ruotsiin johtui pääosin säästämisasteen noususta (varovaisuus, velkaantuminen).",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H29:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h29b.tests,
    predictions: [],
    reading:
      "Kumottu. Suomalaiset eivät säästäneet itseään kulutuksen ulkopuolelle: säästämisaste nousi Ruotsissa enemmän kuin Suomessa. Velkaantuminenkaan ei selitä eroa: kotitalouksien velka suhteessa tuloihin kasvoi Suomessa 95:stä 108 prosenttiin vuoteen 2015, mutta Ruotsissa se oli suurempi ja kasvoi nopeammin (139 → 164 %).",
    next: "Säästämisasteen kasvu Ruotsissa voi liittyä eläkesäästämiseen ja asuntovarallisuuteen; sitä ei ole tutkittu.",
  },
  {
    id: "h29c",
    title: "Tulot kasvoivat hitaasti, koska palkkasumma kasvoi hitaasti",
    claim: "Reaalisten käytettävissä olevien tulojen ero Ruotsiin johtui pääosin palkkasummasta, ei verotuksesta, tulonsiirroista tai omaisuustuloista.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Kontribuutiot sektoritilinpidosta (S14_S15), deflatoitu kulutuksen hintaindeksillä.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h29c.tests,
    predictions: [],
    reading:
      "Palkkasumma selittää tuloeron kokonaan: se lisäsi 2007–2015 reaalituloja Suomessa 0,7 ja Ruotsissa 20 prosenttiyksikköä. Suomessa palkansaajien määrä ei kasvanut (−0,7 % vs. Ruotsin +7,4 %), ja reaalipalkka palkansaajaa kohden nousi kahdeksassa vuodessa vain 1,5 % (Ruotsi +12 %). Palkkasumman erosta noin 44 % on työllisyyttä ja 56 % palkkoja. Verot, sosiaaliturvamaksut ja etuudet kavensivat eroa. Omaisuustulojen ero (−7 %-yks.) on toiseksi suurin.",
    next: "Miksi reaalipalkat polkivat paikallaan: tuottavuus, kustannuskilpailukyky (H26e) vai hintojen nousu? Ja mitä Ruotsin omaisuustulojen kasvu oli?",
  },
  {
    id: "h30",
    title: "Reaalipalkat polkivat paikallaan, koska tuottavuus ei kasvanut",
    claim: "Reaalipalkan ero Ruotsiin 2007–2015 johtui pääosin työn tuottavuuden hitaasta kasvusta.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Identiteetti: reaalipalkka = tuottavuus × palkkaosuus × hintakiila × työllisten rakenne. Kilpailevat selitykset ovat H30b ja H30c.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h30.tests,
    predictions: [],
    reading:
      "Tuottavuus on pääsyy: tuotos työllistä kohden laski 2007–2015 Suomessa 4,5 %, kun se nousi Ruotsissa 4,7 %. Se selittää 92 % reaalipalkan erosta vuoteen 2015 ja 54 % vuoteen 2019. Ero näkyy myös ilman Nokiaa ja paperia (ne selittävät noin neljänneksen tuottavuuserosta). Osa erosta on lyhentyneitä työtunteja: tunnit työllistä kohden vähenivät Suomessa 3 %. Tuottavuuden lasku voi itsekin seurata kysynnän heikkoutta, eikä identiteetti erota syytä ja seurausta.",
    next: "Miksi tuottavuus laski muuallakin kuin Nokiassa ja paperissa: vajaakäyttö, investointien heikkous vai toimialojen sisäinen hidastuminen?",
  },
  {
    id: "h30b",
    title: "Reaalipalkat jäivät jälkeen tuottavuudesta (palkkamaltti)",
    claim: "Kustannuskilpailukyvyn palauttaminen pakotti palkat jäämään tuottavuuden kehityksestä, jolloin palkkojen osuus BKT:sta laski Suomessa suhteessa Ruotsiin.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H30:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h30b.tests,
    predictions: [],
    reading:
      "Kumottu. Palkat eivät jääneet tuottavuudesta, vaan päinvastoin: palkkojen osuus BKT:sta nousi Suomessa 2007–2015 enemmän (+6,3 %) kuin Ruotsissa (+4,6 %). Tämä sopii H26e:n havaintoon kustannustason noususta. Palkkaosuus laski vasta kilpailukykysopimuksen jälkeen, ja sekin selittää vuoteen 2019 vain 23 % erosta.",
    next: "Palkkamaltti tuli vasta 2016 jälkeen. Vaikuttiko se työllisyyteen ja vientiin, kuten H26e:n järjestys antaa olettaa?",
  },
  {
    id: "h30c",
    title: "Kuluttajahinnat nousivat tuottajahintoja nopeammin (hintakiila)",
    claim: "Sama palkka osti Suomessa vähemmän, koska kulutuksen hinnat nousivat BKT:n hintoja nopeammin (vaihtosuhde, kulutusverot).",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H30:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h30c.tests,
    predictions: [],
    reading:
      "Hintakiila selittää noin 40 % reaalipalkan erosta (42 % vuoteen 2015 ja 36 % vuoteen 2019), eli kirjattu raja jäi saavuttamatta. Ero ei johtunut niinkään Suomen kuluttajahinnoista kuin Ruotsista: siellä BKT:n hinnat nousivat 3,7 % kulutushintoja nopeammin, joten sama tuotos osti enemmän kulutusta. Vaihtosuhde heikkeni Suomessa hieman (−0,8 %) ja parani Ruotsissa (+1,5 %).",
    next: "Mikä nosti Ruotsin BKT-hintoja suhteessa kulutushintoihin: vientihinnat, investointihinnat vai julkisen sektorin hinnat?",
  },
  {
    id: "h31",
    title: "Tuottavuus laski, koska kapasiteettia oli vajaakäytössä",
    claim: "Tuottavuus laski Nokian ja paperin ulkopuolella, koska kysyntä oli heikkoa ja yritykset pitivät työvoimaa ja kapasiteettia vajaakäytössä.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Tuottavuuden elpyminen 2015–2019 oli jo nähty H30:ssä, joten sitä ei laskettu testiksi.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h31.tests,
    predictions: [],
    reading:
      "Ei ratkea. Teollisuuden kapasiteetin käyttöaste laski 2012–2015 molemmissa maissa: Suomessa 5,6 ja Ruotsissa 4,4 prosenttiyksikköä vuosien 2000–2007 tasosta. Ero oli pienempi kuin kirjattu raja. Vajaakäyttö sopii osaan tuottavuuden laskusta, koska tuottavuus elpyi, kun käyttöaste nousi 2016–2019, mutta se ei yksin selitä eroa Ruotsiin. Vuonna 2024 Suomen käyttöaste oli taas selvästi Ruotsia matalampi.",
    next: "Palvelualoilla käyttöastetta ei mitata. Kokeile palvelujen luottamusindikaattoria tai työtunteja henkeä kohden toimialoittain.",
  },
  {
    id: "h31b",
    title: "Tuottavuus laski, koska investoinnit jäivät jälkeen",
    claim: "Tuottavuuserosta Ruotsiin pääosa (Nokia ja paperi pois lukien) johtui pääoman kasvusta työllistä kohden.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Kasvulaskenta: pääoman syveneminen ja kokonaistuottavuus.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h31b.tests,
    predictions: [],
    reading:
      "Kumottu. Pääomaa työllistä kohden kertyi 2007–2015 Suomessa lähes yhtä paljon kuin Ruotsissa (+11 % molemmissa). Pääoma selittää vain 5–8 % tuottavuuserosta. Loput on kokonaistuottavuutta: samalla työllä ja pääomalla saatiin Suomessa vähemmän tuotosta.",
    next: "Kokonaistuottavuus on jäännös. Mitä siihen kuuluu: vajaakäyttö, tuotteiden hinnat ja laatu, vai innovaatioiden ja yritysdynamiikan hidastuminen?",
  },
  {
    id: "h31c",
    title: "Tuottavuus laski, koska työ siirtyi matalan tuottavuuden aloille",
    claim: "Toimialojen sisällä tuottavuus ei heikentynyt, vaan työ siirtyi teollisuudesta palveluihin, joiden tuottavuuden taso on matalampi.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Shift-share, 10 toimialaa ilman elektroniikkaa ja paperia.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h31c.tests,
    predictions: [],
    reading:
      "Kumottu. Työn siirtyminen alojen välillä ei selitä eroa lainkaan (−13 % ja −3 %). Lasku tapahtui toimialojen sisällä, ja se on laaja: muu teollisuus, kauppa ja kuljetus, julkiset palvelut, informaatio, asiantuntijapalvelut ja rahoitus jäivät kaikki Ruotsista. Julkisen sektorin tuotos mitataan osin panoksilla, joten sen osuus on epävarma.",
    next: "Miksi tuottavuus heikkeni lähes kaikilla aloilla samaan aikaan? Yhteinen tekijä voi olla kysyntä tai jokin koko taloutta koskeva muutos.",
  },
  {
    id: "h32",
    title: "Toimialojen tuottavuus seurasi niiden kysyntää",
    claim: "Tuottavuus laski eniten niillä toimialoilla, joiden kysyntä heikkeni eniten (vajaakäyttö, työvoiman pitäminen). Kysyntä mitataan altistuksena: kuinka suuri osa alan tuotoksesta palvelee vientiä, kulutusta ja investointeja, ja kuinka paljon nämä erät kasvoivat.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Altistus vuoden 2015 panos–tuotostaulukoista; 49 toimialaa ilman elektroniikkaa, paperia, kiinteistöjä ja julkisia palveluja.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h32.tests,
    predictions: [],
    reading:
      "Kumottu. Toimialojen tuottavuuden muutos ei seurannut niiden kysyntäaltistusta Suomessa (rho = −0,07) eikä Ruotsissa (−0,02), eikä maiden välinen ero toimialoittain seurannut altistusten eroa (−0,10). Jälkikäteen katsottuna ero Ruotsiin syntyi vientialoilla: niillä tuottavuus työllistä kohden muuttui Suomessa −6 % ja Ruotsissa +7 %, kun kotimarkkinapalveluissa se laski molemmissa noin 8–9 %. Vajaakäyttö ei siis selitä toimialojen eroja sillä tavalla, että heikoimman kysynnän alat olisivat menettäneet eniten.",
    next: "Miksi vientialojen tuottavuus laski Suomessa mutta nousi Ruotsissa? Ehdokkaita ovat vientihinnat (tuottavuus mitataan volyymina, mutta hintojen lasku näkyy deflatoinnissa), kustannuskilpailukyky ja alakohtaiset iskut.",
  },
  {
    id: "h33",
    title: "Vientihintojen lasku heikensi vientialojen tuottavuutta",
    claim: "Alat, joiden hinnat laskivat suhteessa muuhun talouteen (esimerkiksi paperi, metallit, koneet), menettivät tuottavuutta: kapasiteettia suljettiin, investointeja lykättiin tai tuotevalikoima heikkeni.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Kilpaileva selitys on H33b. Suhteellinen hinta = alan arvonlisän hintaindeksi suhteessa BKT:n hintaindeksiin.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h33.tests,
    predictions: [],
    reading:
      "Kumottu sääntöjen mukaan, mutta tulos vaatii lukuohjeen. Toimialojen välillä hinnan ja tuottavuuden muutos korreloivat voimakkaasti negatiivisesti (rho = −0,64). Se on tavallinen kuvio: siellä missä tuottavuus kasvaa nopeasti, hinnat laskevat (televiestintä: hinta −60 %, tuottavuus +70 %). Annos-testi ei siksi erottele hypoteeseja. Ratkaiseva on vientialojen taso: Suomessa niiden suhteelliset hinnat laskivat (−5,8) ja Ruotsissa nousivat (+3,6). Suomen vientialat menettivät sekä hintaa että määrää.",
    next: "Erota valuutan osuus: kuinka paljon Ruotsin vientialojen hintojen noususta selittää kruunun heikkeneminen 2008–2009?",
  },
  {
    id: "h33b",
    title: "Kustannusten nousu siirtyi hintoihin ja vei vientimäärät",
    claim: "Suomalaiset vientialat nostivat hintojaan kustannusten mukana, menettivät määriä ja pitivät työvoimaa, joten volyymilla mitattu tuottavuus laski siellä, missä suhteellinen hinta nousi.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H33:lle. Rajaukseen kirjattiin etukäteen, että jakoharha suosii tätä hypoteesia.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h33b.tests,
    predictions: [],
    reading:
      "Ristiriitainen. Annos-testit tukevat (rho = −0,64 ja −0,46), mutta ne heijastavat tavallista hintojen ja tuottavuuden vastakkaista liikettä ja jakoharhaa, joka kirjattiin etukäteen. Ratkaiseva täsmällisyystesti kumoaa: Suomen vientialojen suhteelliset hinnat eivät nousseet vaan laskivat 2007–2015 (−5,8 log-%-yks.), kun Ruotsin nousivat (+3,6). Kustannukset eivät siirtyneet hintoihin; vientialat menettivät sekä hintaa että määrää.",
    next: "Arvon tuottavuus (hinta ja määrä yhdessä) laski Suomen vientialoilla 14 % ja nousi Ruotsissa 3 %. Kuinka suuri osa tästä erosta oli valuuttaa?",
  },
  {
    id: "h34",
    title: "Kruunun heikkeneminen selittää vientialojen hintaeron Ruotsiin",
    claim: "Vähintään puolet Ruotsin ja Suomen vientialojen suhteellisten hintojen erosta 2007–2015 selittyy sillä, että kruunu kellui ja heikkeni 2008–2009, kun Suomella ei ollut omaa valuuttaa.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Läpimenokerroin Ruotsin vuosimuutoksista 2001–2019 ja vertailu euroon sidottuun Tanskaan.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h34.tests,
    predictions: [],
    reading:
      "Kruunun kurssi selittää vain noin 6 % hintaerosta: kruunu heikkeni 2007–2009 10,5 % ja nosti Ruotsin vientialojen hintoja hetkellisesti noin 3,5 prosenttiyksikköä, mutta palasi vuoteen 2015 mennessä lähes ennalleen. Silti euroon sidottu Tanska on lähempänä Suomea kuin Ruotsia. Jälkikäteen tarkistettuna, kun öljy, kaasu, jalostus ja merenkulku jätetään pois, Tanskan vientialojen hinnat kehittyivät täsmälleen kuten Suomen (−7,2 ja −7,1), kun Ruotsin nousivat (+7,2). Ero näyttää liittyvän Ruotsiin tai sen kelluvaan valuuttaan laajemmin kuin kurssitason kautta. Tämä on uusi hypoteesi, ei tulos.",
    next: "Kirjaa uusi hypoteesi: vientialojen hinnat kehittyivät kiinteän kurssin maissa (Suomi, Tanska, muut euromaat) toisin kuin kelluvan kurssin maissa samoilla toimialoilla. Testaa laajemmalla maajoukolla.",
  },
  {
    id: "h35",
    title: "Vientialojen hinnat kehittyivät kiinteän kurssin maissa heikommin kuin kelluvan kurssin maissa",
    claim: "Samoilla vientialoilla suhteelliset hinnat kehittyivät 2007–2015 heikommin maissa, joiden valuutta oli kiinteä euroon, kuin maissa, joiden valuutta kellui.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen kuin yhdenkään testimaan lukuja katsottiin. Hypoteesi syntyi H34:n jälkikäteisestä havainnosta, joten Suomi, Ruotsi ja Tanska jätettiin testistä pois. 16 kiinteän ja 6 kelluvan kurssin maata.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h35.tests,
    predictions: [],
    reading:
      "H34:n havainto ei yleistynyt. Kelluvan kurssin maissa vientialojen suhteelliset hinnat eivät kehittyneet paremmin vaan pikemminkin heikommin (mediaani −4,7 vs. −0,9). Ruotsin vientialojen hintojen nousu on siis Ruotsin oma piirre. Kelluvan kurssin maiden vientialojen arvon tuottavuus kasvoi kyllä selvästi enemmän (+30 vs. +7), mutta se syntyi volyymista nousevissa talouksissa (Puola, Romania, Unkari), kuten rajaukseen kirjattiin etukäteen. Suomen vientialojen arvon tuottavuus heikkeni kolmanneksi eniten 25 maasta; vain Kypros ja Kreikka jäivät heikommiksi. Tanska kulki samaa hintapolkua kuin Suomi, mutta sen vientialojen arvon tuottavuus kasvoi (+10).",
    next: "Miksi Suomen vientialojen volyymituottavuus heikkeni, kun Tanskassa samoilla aloilla ja samalla kurssijärjestelmällä näin ei käynyt? Vertaa Suomea ja Tanskaa toimialoittain.",
  },
  {
    id: "h36",
    title: "Suomen ja Tanskan vientialojen ero syntyi alarakenteesta",
    claim: "Suomen vientialat painottuivat aloille, joilla kaikkialla meni huonosti; samojen alojen sisällä Suomi ei jäänyt Tanskasta.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. 11 vientialaa; ero jaettiin alojen sisäiseen osaan ja rakenteeseen. Kilpaileva selitys on H36b.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h36.tests,
    predictions: [],
    reading:
      "Kumottu. Rakenne selittää vain 11–12 % erosta. Vientialojen arvon tuottavuuden ero Tanskaan oli 2007–2015 −22,7 ja vuoteen 2019 −33,7 log-%-yks., ja lähes kaikki siitä syntyi samojen alojen sisällä.",
    next: "Katso H36b ja H36c: ero oli alojen sisäinen ja liittyi työvoiman sopeutumiseen.",
  },
  {
    id: "h36b",
    title: "Suomen ja Tanskan vientialojen ero syntyi samojen alojen sisällä",
    claim: "Suomen ja Tanskan vientialojen arvon tuottavuuden ero syntyi pääosin samojen toimialojen sisällä.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H36:lle; lisäksi merkkitesti alojen lukumäärästä.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h36b.tests,
    predictions: [],
    reading:
      "Alojen sisäinen ero selittää 89 % erosta, ja Suomi jäi Tanskasta 10 alalla 11:stä; ainoa poikkeus oli metsätalous. Kyse ei ollut muutamasta huonosta alasta vaan yhteisestä piirteestä.",
    next: "Mikä yhteinen piirre? H36c: työvoiman sopeutuminen.",
  },
  {
    id: "h36c",
    title: "Tanska sopeutui vähentämällä työvoimaa, Suomi pitämällä sen",
    claim: "Volyymituottavuuden ero samoilla vientialoilla johtui pääosin työllisyyden erilaisesta sopeutumisesta (Tanskassa työpaikat vähenivät enemmän), ei tuotannon määrästä.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Volyymituottavuuden ero jaettiin tuotoksen ja työllisten osiin Suomen painoilla.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h36c.tests,
    predictions: [],
    reading:
      "Työllisyyden erilainen sopeutuminen selittää 75 % volyymituottavuuden erosta. Tuotanto supistui 2007–2015 molemmissa maissa suunnilleen yhtä paljon (Suomi −25, Tanska −20 log-%), mutta Tanskassa työllisiä väheni selvästi enemmän (−31 vs. −17). Suomessa tunnit työllistä kohden vähenivät (−4 vs. Tanskan +2), mikä sopii lomautuksiin ja työvoiman pitämiseen (ei testattu suoraan). Suomen vientialojen tuottavuuden lasku oli siis pääosin sopeutumisen tapa: sama tuotannon pudotus jaettiin useammalle työlliselle. Tämä ei kerro, kumpi tapa oli parempi; työllisyyden säilyttäminen on myös hyöty.",
    next: "Miksi tapa erosi? Ehdokkaita ovat irtisanomissuoja ja lomautusjärjestelmä, työttömyysturva (Tanskan joustoturva) ja yritysten odotukset kysynnän palaamisesta.",
  },
  {
    id: "h37",
    title: "Suomen teollisuus piti työvoimansa lomautusten avulla",
    claim: "Teollisuuden työtuntien vaihtelu työllistä kohden kulki lomautusten kautta (TEM:n työnvälitystilasto, teollisuuden ammattiryhmät, 2009–2019).",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Institutionaalisia vertailutietoja (irtisanomissuoja, lyhennetyn työajan tuki) ei saatu, joten mekanismia testataan Suomen aineistolla.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h37.tests,
    predictions: [],
    reading:
      "Huomautus 29.11.2026 (H40): testi käytti tilinpidon teollisuuden tunteja, joiden pitkä lasku ei näy työvoimatutkimuksessa. Ei tukea vuositasolla (rho = +0,08). Lomautusaste vaihteli 1–3 %:n välillä: huippu oli 2009 ja toinen nousu 2013–2015. Vuosina 2009–2011 tunnit nousivat lomautusten vähentyessä, mikä sopii mekanismiin, mutta sen jälkeen tunnit pysyivät matalina, vaikka lomautukset vähenivät. Lomautukset selittävät tuntien vaihtelun kriisin alussa, mutta eivät tuntien pitkää laskua.",
    next: "Mikä selittää tuntien pitkän laskun: osa-aikatyö, työaikalainsäädäntö vai ikärakenne?",
  },
  {
    id: "h37b",
    title: "Ero Tanskaan oli pysyvä piirre eikä vain kriisin aikainen",
    claim: "Jos sopeutumisen ero syntyi instituutioista, se näkyy myös tavallisina vuosina: Tanskan (ja Ruotsin) teollisuuden työllisyys reagoi tuotannon muutoksiin enemmän ja Suomen työtunnit enemmän.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Joustot teollisuudessa 2001–2019 ilman kriisivuosia 2009–2010.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h37b.tests,
    predictions: [],
    reading:
      "Tanskan teollisuuden työllisyys reagoi tuotantoon tavallisinakin vuosina selvästi enemmän (jousto 0,28) kuin Suomen (0,01). Ruotsi oli lähellä Suomea (0,03). Väitteen toinen osa kumoutui: Suomen työtunnit eivät joustaneet Tanskaa enemmän (0,05 vs. 0,17). Suomen teollisuuden työpanos siis reagoi tuotantoon ylipäätään vähän. Ero on Tanskan pysyvä piirre, joka sopii joustoturvaan, mutta instituutiota ei testattu. Estimaatit ovat epätarkkoja.",
    next: "Testaa institutionaalinen selitys, kun vertailutiedot ovat saatavilla: reagoiko työllisyys tuotantoon enemmän maissa, joissa irtisanomissuoja on keveämpi?",
  },
  {
    id: "h38",
    title: "Teollisuuden työtunnit vähenivät, koska osa-aikatyö yleistyi",
    claim: "Suomen teollisuuden vuositunnit työllistä kohden laskivat 2011–2019 pääosin siksi, että osa-aikaisten osuus kasvoi.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Hajotelma: työssä vietetyt viikot, osa-aikaistuminen, kokoaikaisten sopimustunnit ja osaviikon poissaolot. Kilpailevat selitykset ovat H38b ja H38c.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h38.tests,
    predictions: [],
    reading:
      "Kumottu. Osa-aikaisten osuus kasvoi teollisuudessa vain vähän (5,4 → 6,1 % vuosina 2011–2019), ja se selittää 12–13 % tuntien laskusta.",
    next: "Katso H38b: lasku tuli kokonaisista poissaoloviikoista.",
  },
  {
    id: "h38b",
    title: "Teollisuuden työtunnit vähenivät, koska kokonaisia poissaoloviikkoja tuli lisää",
    claim: "Tuntien lasku johtui pääosin siitä, että työllinen oli useampia kokonaisia viikkoja poissa työstä (lomat, sairauspoissaolot, kokoaikaiset lomautukset, perhevapaat).",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H38:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h38b.tests,
    predictions: [],
    reading:
      "Huomautus 29.11.2026 (H40): tilinpidon teollisuuden tuntien lasku ei näy työvoimatutkimuksessa, joten tämä tulos on todennäköisemmin lähteiden ero kuin todellinen muutos. Kokonaiset poissaoloviikot selittävät 63 % tilinpidon tuntien laskusta 2011–2019 ja 51 % vuosina 2008–2015. Työssä vietettyjä viikkoja oli vuonna 2019 noin 0,8 vähemmän kuin 2011. Aineisto ei kerro, mitä poissaolot olivat. Lomautukset vähenivät 2016–2019 (H37), joten ne eivät todennäköisesti selitä kaikkea. Ikääntyvä työvoima kerryttää pidempiä lomia ja sairastaa enemmän, mutta tätä ei testattu. Tanskassa tunnit laskivat toista kautta: kokoaikaisten todelliset viikkotunnit vähenivät, ja työssä vietetyt viikot lisääntyivät.",
    next: "Mitä poissaoloviikot olivat? Testaa työvoimatutkimuksen poissaolon syillä (loma, sairaus, lomautus, perhevapaa) ja teollisuuden työllisten ikärakenteella.",
  },
  {
    id: "h38c",
    title: "Teollisuuden työtunnit vähenivät, koska kokoaikaisten sopimuksen mukainen työaika lyheni",
    claim: "Tuntien lasku johtui pääosin kokoaikaisten tavanomaisten viikkotuntien lyhenemisestä.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H38:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h38c.tests,
    predictions: [],
    reading:
      "Kumottu. Kokoaikaisten tavanomaiset viikkotunnit pysyivät lähes ennallaan (40,4 → 40,3), ja ne selittävät vain 7–9 % tuntien laskusta. Kilpailukykysopimus lisäsi työaikaa 2017, mutta vaikutus ei näy tavanomaisissa tunneissa.",
    next: "Katso H38b.",
  },
  {
    id: "h39",
    title: "Poissaoloviikot lisääntyivät, koska lomat pitenivät",
    claim: "Koko viikon poissaolot lisääntyivät 2011–2019 pääosin lomien vuoksi.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Poissaolon syy on saatavilla vain kaikille työllisille (20–64-vuotiaat), ei toimialoittain. Kilpailevat selitykset ovat H39b (sairaus) ja H39c (lomautukset).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h39.tests,
    predictions: [],
    reading:
      "Ei ratkea, koska lähtöoletus ei pitänyt: koko viikon poissa olleiden osuus työllisistä laski 14,8 prosentista 13,6 prosenttiin vuosina 2011–2019. Lomia (−0,7 %-yks.) ja sairauspoissaoloja (−0,4) oli vähemmän. Jälkikäteen tarkistettuna johdettu viikkomittari pysyi koko taloudessa vakaana (44,9 viikkoa), mutta laski teollisuudessa (41,8 → 41,0). H38b:n havainto rajoittuu siis teollisuuteen, eikä sen syy selviä koko talouden poissaolotilastosta. Se voi olla teollisuuden omia poissaoloja tai tuntien laskentatavan muutos.",
    next: "Teollisuuden poissaolot erikseen: työvoimatutkimuksen mikroaineisto tai Tilastokeskuksen erillistaulukko. Tarkista myös, muuttuiko kansantalouden tilinpidon teollisuuden tuntien laskentatapa.",
  },
  {
    id: "h39b",
    title: "Poissaoloviikot lisääntyivät, koska sairauspoissaolot lisääntyivät",
    claim: "Koko viikon poissaolot lisääntyivät 2011–2019 pääosin oman sairauden tai vamman vuoksi.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Poissaolon syy on saatavilla vain kaikille työllisille (20–64-vuotiaat), ei toimialoittain.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h39b.tests,
    predictions: [],
    reading:
      "Ei ratkea: poissaolot eivät lisääntyneet. Sairauden vuoksi koko viikon poissa olleiden osuus laski 2,7 prosentista 2,3 prosenttiin vuosina 2011–2019.",
    next: "Katso H39.",
  },
  {
    id: "h39c",
    title: "Poissaoloviikot lisääntyivät, koska kokoaikaiset lomautukset lisääntyivät",
    claim: "Koko viikon poissaolot lisääntyivät 2011–2019 pääosin kokoaikaisten lomautusten vuoksi.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Poissaolon syy on saatavilla vain kaikille työllisille (20–64-vuotiaat), ei toimialoittain.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h39c.tests,
    predictions: [],
    reading:
      "Ei ratkea: poissaolot eivät lisääntyneet. Lomautusten vuoksi koko viikon poissa olleiden osuus pysyi vuosina 2011–2019 lähes ennallaan (0,46 → 0,54 %). Huippu oli 2009 (1,2 %). Teollisuuden osuutta ei voi erottaa tästä aineistosta.",
    next: "Katso H39.",
  },
  {
    id: "h40",
    title: "Teollisuuden tuntien lasku on kansantalouden tilinpidon laskentatavan tulos",
    claim: "Teollisuuden vuositunnit työllistä kohden laskivat 2011–2019 kansantalouden tilinpidossa enemmän kuin Tilastokeskuksen työvoimatutkimuksessa; ero johtuu laskentatavasta eikä työajasta.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Vertailu: tilinpito (Eurostat nama_10_a64_e) vs. työvoimatutkimus (StatFin 13at, poissaolot mukana). Koko talous kontrollina.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h40.tests,
    predictions: [],
    reading:
      "Tilinpidossa teollisuuden vuositunnit työllistä kohden laskivat 2011–2019 (1 587 → 1 542), mutta työvoimatutkimuksessa ne nousivat (1 701 → 1 734). Koko taloudessa lähteet eroavat vähemmän. Hakukoneen tiivistelmän mukaan teollisuuden tilinpitotunnit lasketaan teollisuuden rakennetilastosta (yrityskysely) eikä työvoimatutkimuksesta, mutta tätä ei voitu tarkistaa alkuperäisestä menetelmäkuvauksesta. Seuraus: H38b:n havainto lisääntyneistä poissaoloviikoista on todennäköisemmin lähteiden ero kuin todellinen muutos (huomautus rekisterissä). H36c:n päätulos ja tuottavuustulokset (työllistä kohden) eivät muutu.",
    next: "Tarkista Tilastokeskuksen menetelmäkuvauksesta (Suomen kansantalouden tilinpito, 2022), mistä teollisuuden tunnit lasketaan, ja toista H36c:n tuntivertailu työvoimatutkimuksen tunneilla.",
  },
  {
    id: "h41",
    title: "Suomen teollisuuden työtunnit vähenivät Tanskaa enemmän myös työvoimatutkimuksessa",
    claim: "Suomen teollisuuden työllisten viikkotunnit vähenivät finanssikriisin jälkeen Tanskaan verrattuna myös työvoimatutkimuksessa, eivät vain kansantalouden tilinpidossa (H36c:n kuvaileva osa).",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Työvoimatutkimuksen tunnit ovat vertailukelpoisina saatavilla vain koko teollisuudelle ja vasta vuodesta 2008, joten jakso on 2008–2015 (kirjattu poikkeama).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h41.tests,
    predictions: [],
    reading:
      "Suunta vahvistuu kriisijaksolla. Suomen teollisuuden työllisten todelliset viikkotunnit vähenivät 2008–2015 (38,4 → 37,7), kun Tanskan lisääntyivät (36,6 → 36,9). Ero oli −2,7 log-%-yks., noin 40 % tilinpidon erosta (−6,7). Tavanomaiset tunnit muuttuivat vähän, joten ero tuli todellisista tunneista. Se sopii lyhennettyyn työviikkoon ja osittaisiin lomautuksiin (ei testattu). Vuoteen 2019 ero oli hävinnyt. H36c:n päätulos ei muutu: tuotannon supistuessa Suomi piti työllisiä ja lyhensi hieman heidän tuntejaan, Tanska vähensi työllisiä.",
    next: "Ketjun pääkysymys jää: miksi sopeutumisen tapa erosi Tanskasta pysyvästi (H37b)? Se vaatii institutionaalisia vertailutietoja.",
  },
  {
    id: "h42",
    title: "Tuottavuuden kasvu ei enää välity palkkoihin kuten ennen",
    claim: "Suomessa tuottavuuden ja reaalipalkkojen ero on kasvanut vuoden 2000 jälkeen nopeammin kuin sitä ennen, ja palkkojen osuus taloudesta on laskenut (tekstiaihio \"Kasvun harha\").",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Suomi 1980–2024, Ruotsi ja Tanska 2000–2024.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h42.tests,
    predictions: [],
    reading:
      "Kumottu – väite on oikea, mutta väärältä ajalta. Tuottavuuden ja reaalipalkan ero kasvoi Suomessa 1980–2000 (palkkaosuus laski 63 prosentista 53 prosenttiin, pääosin laman jälkeen 1993–2000), mutta ei vuoden 2000 jälkeen: palkkaosuus oli 2024 sama kuin 2000 (noin 53–54 %). Ruotsissa ja Tanskassakaan ero ei kasvanut 2000–2024.",
    next: "Testaa jakauma: ovatko keskiarvon takana mediaanipalkka ja pienituloisten tulot kehittyneet toisin kuin keskiarvo?",
  },
  {
    id: "h42b",
    title: "BKT:n kasvu välittyy kotitalouksien tuloihin heikommin kuin ennen",
    claim: "Kotitalouksien reaalitulot asukasta kohden kasvavat vuoden 2000 jälkeen BKT:ta asukasta kohden hitaammin, ja ero on suurempi kuin ennen vuotta 2000.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h42b.tests,
    predictions: [],
    reading:
      "Kumottu. Vuoden 2000 jälkeen kotitalouksien reaalitulot asukasta kohden ovat kasvaneet BKT:ta nopeammin Suomessa (+29 vs. +18 log-%), Ruotsissa ja Tanskassa. Ennen vuotta 2000 ne kasvoivat Suomessa BKT:ta hitaammin. Vuosina 2007–2015 kotitalouksien tulot kasvoivat, vaikka BKT supistui; tulonsiirrot ja verotus tasoittivat. Kyse on keskiarvoista; jakaumaa ei testattu.",
    next: "Mediaanitulot ja tulonjako (Tilastokeskuksen tulonjakotilasto) kertoisivat, onko kasvu jakautunut tasaisesti.",
  },
  {
    id: "h42c",
    title: "Paperi- ja selluteollisuudessa tuotos työllistä kohden on moninkertaistunut, ja rahoitusala tarvitsee vähemmän työntekijöitä",
    claim: "Paperi- ja selluteollisuus ja rahoitusala tuottavat saman tai suuremman tuotoksen murto-osalla aiemmista työntekijöistä (tekstiaihion esimerkit).",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Arvonlisän volyymi työllistä kohden 1980–2024; tonnimääriä ei ole avoimessa aineistossa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h42c.tests,
    predictions: [],
    reading:
      "Molemmat esimerkit saivat tukea. Paperi- ja selluteollisuudessa tuotos työllistä kohden on 3,8-kertainen vuoteen 1980 verrattuna: tuotos on hieman suurempi, mutta työllisiä on 18 000 aiemman 57 000 sijaan. Rahoituspalveluissa tuotos työllistä kohden on 4-kertainen ja työllisiä 27 000 aiemman 45 000 sijaan; suurin pudotus tapahtui 1990-luvulla. Koko taloudessa työlliset kuitenkin lisääntyivät 16 %, joten menetykset korvautuivat muualla – aineisto ei kerro, kuka korvaavat työt sai.",
    next: "Minne paperityöntekijät menivät? Se vaatii yksilötason rekisteriaineistoa (työssäkäyntitilaston paneeli).",
  },
  {
    id: "h43",
    title: "Talouden kasvu kulkee tavalliselle kotitaloudelle heikommin kuin ennen",
    claim: "Mediaanikotitalouden tulot kasvavat vuoden 2000 jälkeen keskituloja hitaammin, ja ero on suurempi kuin ennen vuotta 2000.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Tilastokeskuksen tulonjakotilasto (11x3). Jaksovertailu otosaineistosta, koska kokonaisaineiston mediaani alkaa vasta 1995 (kirjattu poikkeama).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h43.tests,
    predictions: [],
    reading:
      "Ei tukea. Mediaanitulo jäi keskitulosta 1987–2000 (mediaanin suhde keskiarvoon laski 0,96:sta 0,88:aan), mutta vuoden 2000 jälkeen ne ovat kasvaneet yhtä nopeasti, ja mediaani on kuronut eroa hieman kiinni. Mediaanitulo kasvoi reaalisesti 28 % vuosina 2000–2024. Aihion huoli koskee 1990-lukua.",
    next: "Katso H43b: pienituloisimpien asema vaihteli enemmän.",
  },
  {
    id: "h43b",
    title: "Pienituloisimpien tulot ovat jääneet tavallisista jälkeen",
    claim: "Pienituloisimman kymmenyksen (P10) tulot ovat kasvaneet mediaania hitaammin vuoden 2000 jälkeen.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Kaksi jaksoa: 2000–2024 ja 2007–2024.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h43b.tests,
    predictions: [],
    reading:
      "Ristiriitainen, koska kehitys vaihteli jaksoittain. P10 jäi mediaanista 2000–2007, kuroi eroa kiinni 2007–2015 (sopii siihen, että kriisi osui palkkatuloihin enemmän kuin etuuksiin; ei testattu) ja jäi taas jälkeen 2015–2024. Viimeisellä jaksolla pienituloisimman kymmenyksen reaalitulo ei kasvanut lainkaan (−0,1 %), kun mediaani kasvoi 3,6 %. Ajoitus sopii etuuksien jäädytyksiin ja leikkauksiin, mutta sitä ei testattu.",
    next: "Testaa, seurasiko P10:n kehitys 2015–2024 perusturvan tasoa (indeksijäädytykset ja leikkaukset).",
  },
  {
    id: "h43c",
    title: "Tuloerot ovat kasvaneet vuoden 2000 jälkeen",
    claim: "Tuloerot (Gini, S80/S20) ovat kasvaneet vuodesta 2000.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h43c.tests,
    predictions: [],
    reading:
      "Ristiriitainen ja lähes muuttumaton. Gini oli 2024 sama kuin 2000 (28,4); S80/S20 nousi tasan kirjatun rajan verran (4,0 → 4,2). Tuloerot kasvoivat 1987–2000 (Gini 20 → 28) ja ovat sen jälkeen pysyneet suunnilleen ennallaan.",
    next: "Katso H43b.",
  },
  {
    id: "h44",
    title: "Pienituloisimpien tulojen pysähtyminen 2015–2024 seurasi perusturvan tasoa",
    claim: "Kokonaan perusturvan varassa olevien tulot jäivät 2015–2024 muista enemmän jälkeen kuin 2010–2015 (indeksijäädytykset 2016–2019, leikkaukset 2024).",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Tilastokeskus 15bu; hintatason tarkistus 11x3:a vastaan kirjattiin etukäteen.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h44.tests,
    predictions: [],
    reading:
      "Kokonaan perusturvan varassa olevien reaalitulot laskivat 2015–2024 noin 6 %, kun koko väestön mediaani nousi lähes 4 %. Vuosina 2010–2015 kehitys oli päinvastainen: perusturvan varassa olevat kuroivat eroa kiinni. Suurin osa jälkeen jäämisestä tapahtui kuitenkin vasta 2021–2024, jolloin inflaatio ja vuoden 2024 leikkaukset osuivat samaan aikaan; indeksijäädytysten vuodet 2016–2019 näkyvät pienempänä erona. Osuuksia ei eroteltu.",
    next: "Erota inflaation ja etuuspäätösten osuus: vertaa etuuksien nimellistasoa (Kelan indeksit) kuluttajahintoihin vuosittain.",
  },
  {
    id: "h44b",
    title: "Pienituloisimman kymmenyksen tulojen pysähtyminen johtui tulonsiirroista",
    claim: "Pienituloisimman kymmenyksen tulojen pysähtyminen 2015–2024 johtui saaduista tulonsiirroista eikä palkka- tai yrittäjätuloista.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Tilastokeskus 128c, kymmenykset I ja V.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h44b.tests,
    predictions: [],
    reading:
      "Kymmenyksen I käytettävissä olevat tulot laskivat 2015–2024 keskimäärin 3 %: tulonsiirrot vähensivät niitä 5,9 %, palkat ja yrittäjätulot lisäsivät 0,6 % ja pienemmät verot 2,3 %. Suurimmat vähennykset tulivat työttömyysturvasta, vanhuuden turvasta ja lapsiperheiden etuuksista; asumistuki ja toimeentulotuki kasvoivat. Kymmenyksen kokoonpano muuttuu vuosittain, joten työttömyysturvan pieneneminen voi osin johtua siitä, että työttömiä oli vähemmän.",
    next: "Seuraa samoja kotitalouksia ajassa (paneeliaineisto), jotta kokoonpanon muutos erottuu etuuksien tason muutoksesta.",
  },
  {
    id: "h45",
    title: "Perusturvan varassa olevien jälkeen jääminen 2020–2024 johtui pääosin inflaatiosta",
    claim: "Kokonaan perusturvan varassa olevien reaalitulojen lasku 2020–2024 johtui pääosin siitä, että etuudet tarkistetaan hintoihin vasta vuoden viiveellä.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Kelan etuustasoja ei saatu, joten osuudet erotettiin vastinlaskelmalla: täysimääräinen indeksointi vuoden viiveellä. Kilpaileva selitys on H45b.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h45.tests,
    predictions: [],
    reading:
      "Ei tukea. Inflaatio painoi ostovoimaa 2021–2022 noin 6–7 %, mutta viiveellä tehdyt indeksitarkistukset palauttivat sen pääosin 2023–2024. Vuoteen 2024 mennessä inflaation osuus 11,3 %:n reaalilaskusta oli vain noin 1 prosenttiyksikkö.",
    next: "Katso H45b.",
  },
  {
    id: "h45b",
    title: "Perusturvan varassa olevien jälkeen jääminen johtui pääosin etuuspäätöksistä",
    claim: "Kokonaan perusturvan varassa olevien reaalitulojen lasku johtui pääosin etuuspäätöksistä (ja ryhmän kokoonpanon muutoksesta), ei inflaatiosta.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H45:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h45b.tests,
    predictions: [],
    reading:
      "Päätösten ja kokoonpanon osa selittää 89 % reaalilaskusta 2020–2024 ja 70 % vuosina 2015–2024. Se laski 2023 (−4,7) ja 2024 (−5,5). Vuoden 2024 osa sopii etuusleikkauksiin. Vuoden 2023 osa on vaikeampi tulkita, koska kansaneläkeindeksiä nostettiin silloin poikkeuksellisen paljon; se voi kertoa ryhmän kokoonpanon muutoksesta tai etuuksista, joita indeksi ei kata. Indeksijäädytysten vuodet 2016–2019 eivät näy ryhmän keskituloissa laskuna. Päätösten ja kokoonpanon osuuksia ei voitu erottaa ilman Kelan etuustasoja.",
    next: "Erota päätökset ja kokoonpano: Kelan etuuksien nimellistasot vuosittain (Kelasto), kun ne ovat saatavilla.",
  },
  {
    id: "h46",
    title: "Tanskassa työttömät löysivät uuden työn nopeammin kuin Suomessa",
    claim: "Jos Tanskan joustoturva toimi, työpaikkansa menettäneet löysivät siellä uuden työn nopeasti, eikä Tanskan tuottavuusetua ostettu pitkällä työttömyydellä.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Irtisanottuja ei voi seurata erikseen, joten mittarit koskevat kaikkia työttömiä (Eurostatin työvoimatutkimus).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h46.tests,
    predictions: [],
    reading:
      "Osittain. Tanskassa työttömistä noin kolmannes oli seuraavalla neljänneksellä töissä, Suomessa noin neljännes (2010–2019), ja pitkäaikaistyöttömiä oli Tanskassa vähemmän (22 % vs. 28 % työttömistä). Työpaikkansa menetti koko taloudessa yhtä suuri osuus molemmissa maissa. Tanskan työllisyysaste kuitenkin laski kriisissä enemmän ja palasi vuoden 2008 tasolle vasta 2021 (Suomi 2018); Tanskan lähtötaso oli asuntobuumin huipulla. Sopeutuminen ei ollut kivutonta, mutta työttömyys jäi lyhyemmäksi.",
    next: "Uuden työn laatu: saivatko tanskalaiset uudelleentyöllistyneet entisen tasoisen palkan? Se vaatii rekisteriaineistoa.",
  },
  {
    id: "h69",
    title: "Tanskan tukkukaupan kasvu oli pääosin ulkomailla tapahtuvaa kauppaa (merchanting)",
    claim: "Tanskan tukkukauppa kasvoi, koska tanskalaiset yritykset ostavat ja myyvät tavaraa ulkomailla; kate kirjautuu Tanskaan mutta työllistää vähän.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa. Merchanting-nettovienti maksutaseesta (Eurostat bop_c6_a), tukkukaupan arvonlisä ja työlliset (nama_10_a64), 2010 → 2023.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h69.tests,
    predictions: [],
    reading:
      "Ristiriitainen. Merchanting kasvoi Tanskassa 3,7 miljardista 9,7 miljardiin euroon (1,5 % → 2,6 % BKT:sta), mikä vastaa noin puolta tukkukaupan arvonlisän kasvusta. Tanskan tukkukauppa kuitenkin myös työllisti: työllisiä tuli lisää noin 32 000 (+19 %), lähes samaa tahtia kuin arvonlisää. Suomessa tukkukaupan reaalinen arvonlisä supistui 9 % ja työlliset 2 %. Tanskan tukkukaupan kasvu ei siis ollut pelkkää ulkomailla tapahtuvaa kirjanpitoa. Ruotsissa merchanting kasvoi vielä enemmän (3,5 % BKT:sta 2023). Tanskan merikuljetuksen nettovienti oli 3,8 % BKT:sta (2023), Suomen −0,7 %.",
    next: "Ketju H66–H69 on käyty läpi: Tanskan kasvu tuli lääketeollisuudesta ja palveluista, joista osa on vientiä ja osa kotimaista toimintaa, ja palvelut myös työllistivät.",
  },
  {
    id: "h68",
    title: "Tanskan kasvuetu lääketeollisuuden ulkopuolella syntyi markkinapalveluista",
    claim: "Kun lääketeollisuus jätetään pois, Tanskan ja Suomen kasvuero syntyi kaupasta, kuljetuksesta, informaatiosta ja liike-elämän palveluista.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa kilpailevana selityksenä H68b:lle. Toimialojen arvonlisä (Eurostat nama_10_a64), 2010 → 2023, lääketeollisuus pois.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h68.tests,
    predictions: [],
    reading:
      "Ehdokas. Markkinapalvelut selittävät 77 % Tanskan ja Suomen kasvuerosta lääketeollisuuden ulkopuolella ja 70 % Ruotsin ja Suomen erosta. Suurin yksittäinen ero on kaupassa, kuljetuksessa ja majoituksessa: Tanskassa ne lisäsivät arvonlisää 5,9 prosenttiyksikköä, Suomessa vähensivät 0,9. Tanskan luvussa on kuitenkin vientiä: merikuljetus (Maersk) 1,7 ja tukkukauppa 2,2 prosenttiyksikköä. Kotimarkkinoita palveleva vähittäiskauppa, autokauppa ja majoitus lisäsivät Tanskassa noin 2,1 ja Suomessa noin 0,4. Informaatio- ja asiantuntijapalvelut kasvoivat molemmissa maissa suunnilleen yhtä paljon. Tulos toistaa Suomen ja Ruotsin vertailun (H26–H29): ero syntyi palveluissa, ja osa niistä on kotimaisen kysynnän varassa.",
    next: "Tanskan tukkukaupan kasvu: kuinka paljon on ulkomailla tapahtuvaa kauppaa (merchanting), kuinka paljon kotimaista?",
  },
  {
    id: "h68b",
    title: "Tanskan kasvuetu lääketeollisuuden ulkopuolella syntyi teollisuudesta",
    claim: "Tanskan muu teollisuus kasvoi Suomen teollisuutta nopeammin.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa kilpailevana selityksenä H68:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h68b.tests,
    predictions: [],
    reading:
      "Kumottu. Teollisuus ilman lääketeollisuutta supistui molemmissa maissa (Tanska −1,2, Suomi −1,8 prosenttiyksikköä), ja se selittää vain 7 % maiden kasvuerosta. Ruotsin ja Suomen erosta teollisuus selittää 22 %.",
    next: "Katso H68.",
  },
  {
    id: "h66",
    title: "Vientimarkkinaosuuksien kehitys selittää maiden kasvuerot 2010-luvulla",
    claim: "Maat, jotka kasvattivat osuuttaan maailman viennistä, kasvoivat myös nopeammin.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa lukijan kommentista. Vientimarkkinaosuuden muutos (Eurostat tipsex10, ketjutettu 2010 → 2019) ja BKT asukasta kohden, 27 Euroopan maata.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h66.tests,
    predictions: [],
    reading:
      "Ehdokas, varauksin. Maiden välillä yhteys on vahva (ρ = 0,66), mutta se syntyy pääosin Itä-Euroopan kiinniottajamaista, jotka sekä kasvattivat markkinaosuuttaan että kasvoivat nopeasti. Vanhojen EU-maiden ja Pohjoismaiden kesken yhteys on heikko (ρ = 0,22, kuvaileva). Kaikki Pohjoismaat menettivät markkinaosuuttaan 2010-luvulla: Suomi eniten (−14 %), Ruotsi −10 % ja Tanska −6 %. Ero Suomen ja Tanskan välillä on suuntaa antava mutta ei ylittänyt kirjattua rajaa. Vientimenestys ei siis yksin selitä, miksi Tanska kasvoi Suomea nopeammin.",
    next: "Katso H67: Tanskan kasvu painottui yhteen toimialaan.",
  },
  {
    id: "h67",
    title: "Tanskan panostusalat (lääkkeet, sähkölaitteet, koneet) vetivät kasvua enemmän kuin vastaavat alat Suomessa",
    claim: "Tanska menestyi, koska sen kasvualat kasvoivat.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa lukijan kommentista. Toimialojen arvonlisä ja työlliset (Eurostat nama_10_a64), 2010 → 2023. Ruotsilta puuttuu lääketeollisuus.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h67.tests,
    predictions: [],
    reading:
      "Ehdokas – mutta käytännössä kyse on yhdestä alasta. Tanskan lääketeollisuuden arvonlisä viisinkertaistui 2010–2023, ja ala selittää noin 10 prosenttiyksikköä Tanskan 25 prosentin kasvusta eli noin kaksi viidesosaa. Sähkölaitteiden ja koneiden (tuulivoima) osuus jäi alle prosenttiyksikön. Työpaikkoja lääketeollisuuteen syntyi noin 16 000, mikä on pieni osa Tanskan työllisistä. Ilman lääketeollisuutta Tanskan arvonlisä kasvoi 16 %, Suomen 8 % – Tanska kasvoi siis Suomea nopeammin ilman Novoakin. Lukijan varaus pitää: Tanskan kasvu on ollut keskittynyttä, ja yhden alan menestys voi kääntyä nopeasti.",
    next: "Mikä selittää Tanskan kasvun lääketeollisuuden ulkopuolella? Toimialoittainen hajotelma kuten H28 (Suomi vs. Ruotsi).",
  },
  {
    id: "h64",
    title: "Suomen koulutusmenot jäivät reaalisesti jälkeen Tanskasta ja Ruotsista",
    claim: "Koulutukseen käytetty raha ei kasvanut Suomessa, kun se kasvoi naapureissa.",
    registered: "2026-11-30",
    preregistered: "Kirjattu H63:n sivuhavainnosta, jota ei käytetty testinä. Testit tehtiin katsomattomilla mittareilla: pidempi jakso (2007–2008 → 2021–2023) ja oppilaitosten menot oppilasta kohden (Eurostat educ_uoe_fine09, 2012 → 2023). Oppilaskohtaiset menot deflatoitiin kansallisessa valuutassa HICP:llä PPS:n sijaan (kirjattu poikkeama).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h64.tests,
    predictions: [],
    reading:
      "Ei tukea – sivuhavainto ei kestänyt. Pidemmällä jaksolla Suomen koulutusmenot kasvoivat asukasta kohden 1 %, Tanskan 4 % ja Ruotsin 15 %; Tanskan aiempi etumatka on kaventunut. Oppilasta kohden Suomen menot pysyivät ennallaan (2012 → 2023), Tanskassa ne laskivat 4 % ja Ruotsissa nousivat 8 %. Ero Ruotsiin on johdonmukainen, Tanskaan ei. Kuvaileva asteittainen tieto on silti huomionarvoinen: Suomen korkea-asteen menot opiskelijaa kohden laskivat reaalisesti 29 %, kun ne nousivat Tanskassa 27 %.",
    next: "Korkea-asteen menot opiskelijaa kohden kannattaa testata omana hypoteesinaan (opiskelijamäärän kasvu ja rahoituksen leikkaukset).",
  },
  {
    id: "h65",
    title: "Asumistuen ja toimeentulotuen kasvu johtui pitkittyneestä työttömyydestä",
    claim: "Kun pitkäaikaistyöttömiä oli enemmän, asumistukeen ja toimeentulotukeen kului enemmän.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa; kilpailijana asumiskustannukset. Vuosimuutokset, vuoden 2017 uudistus pois. Pitkäaikaistyöttömien määrä alkaa Suomelle vasta 2009, joten muutokset ovat 2010–2019 (kirjattu poikkeama).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h65.tests,
    predictions: [],
    reading:
      "Ei tukea. Asumistuen ja toimeentulotuen menot lähes kaksinkertaistuivat Suomessa 2008–2019 (reaalisesti +86 % asukasta kohden), mutta vuodesta toiseen ne eivät seuranneet pitkäaikaistyöttömien määrää (r = 0,21) sen paremmin kuin vuokrien nousua (r = 0,29). Suurin hyppy tuli 2016, mikä viittaa etuus- tai luokittelumuutokseen. Kymmenen vuosimuutoksen aineisto on pieni, joten testi on heikko. Menojen kasvun syy jää avoimeksi.",
    next: "Kelan etuustilastot (saajat, keskimääräinen tuki, saajien työmarkkina-asema) erottelisivat syyt, kun ne ovat saatavilla.",
  },
  {
    id: "h63",
    title: "Valtion menojen kasvu tuli työttömyyteen liittyvistä menoista",
    claim: "Valtion menot kasvoivat eniten työttömyysturvassa, asumistuessa ja toimeentulotuessa.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa kilpailevana selityksenä H63b:lle. Valtion menot tehtävittäin (Eurostat COFOG), reaalisesti asukasta kohden, 2007–2008 → 2018–2019.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h63.tests,
    predictions: [],
    reading:
      "Ehdokas, varauksin. Työttömyyteen liittyvät menot (työttömyysturva, asumistuki ja toimeentulotuki) olivat 6 % valtion menoista mutta 37 % niiden kasvusta; reaalisesti asukasta kohden ne kasvoivat 66 %. Tanskassa ne vähenivät ja Ruotsissa kasvoivat 27 %. Osa Suomen valtion kasvusta on kuitenkin luokittelun siirtoa: vuonna 2017 toimeentulotuki siirtyi kunnilta Kelaan ja opiskelijat opintotuen asumislisästä yleiseen asumistukeen. Koko julkisella taloudella, jossa nämä siirrot kumoutuvat, työttömyyteen liittyvät menot kasvoivat Suomessa 22 %, Ruotsissa 14 % ja Tanskassa 2 %. Ne kasvoivat siis selvästi muita menoja nopeammin, mutta vähemmän kuin valtion luvut antavat ymmärtää.",
    next: "Kuinka suuri osa asumistuen ja toimeentulotuen kasvusta johtui pitkittyneestä työttömyydestä ja kuinka suuri asumiskustannuksista ja etuusmuutoksista?",
  },
  {
    id: "h63b",
    title: "Valtion menojen kasvu tuli ikääntymiseen liittyvistä menoista",
    claim: "Valtion menot kasvoivat eniten vanhuus- ja terveysmenoissa.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa kilpailevana selityksenä H63:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h63b.tests,
    predictions: [],
    reading:
      "Ei ratkea. Valtion vanhuus- ja terveysmenot kasvoivat reaalisesti asukasta kohden 12 %, vain vähän muita valtion menoja nopeammin (suhde 1,2). Koko julkisella taloudella ne kasvoivat Suomessa 38 %, Tanskassa 21 % ja Ruotsissa 17 %, mutta kasvu osui pääosin eläkerahastoihin ja kuntiin (H60). Sivuhavainto: koulutusmenot eivät kasvaneet Suomessa reaalisesti asukasta kohden lainkaan (−1 %), kun Tanskassa ne kasvoivat 12 % ja Ruotsissa 18 %. BKT-osuutena koulutusmenot kasvoivat (H59), koska BKT ei kasvanut. Sivuhavainto testattiin erikseen (H64): pidemmällä jaksolla ja oppilasta kohden ero Tanskaan ei kestänyt, ero Ruotsiin kesti.",
    next: "Katso H64.",
  },
  {
    id: "h62",
    title: "Valtion perusjäämän heikkeneminen johtui tulojen jäämisestä jälkeen",
    claim: "Valtion alijäämä syntyi, koska verotulot jäivät jälkeen.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa kilpailevana selityksenä H62b:lle. Valtion tulot ja menot ilman korkoja (Eurostat gov_10a_main), 2007–2008 → 2018–2019.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h62.tests,
    predictions: [],
    reading:
      "Oletus: Suomen oma testi kumoaa väitteen, mutta yksi heikko testi ei riitä kumoamaan hypoteesia. BKT-osuuksina tulot pysyivät ennallaan (24,6 → 24,8 %), joten ne eivät selitä heikkenemistä. Kuvaileva laskelma kuitenkin muuttaa kuvaa: asukasta kohden reaalisesti valtion tulot laskivat 1 % ja menot ilman korkoja kasvoivat 9 %. Tanskassa ja Ruotsissa menot kasvoivat yhtä paljon (10 % ja 8 %), mutta tulotkin kasvoivat (2–3 %), koska talous kasvoi (5 % ja 8 % asukasta kohden; Suomessa −1 %). Suomen valtio ei siis lisännyt menojaan naapureita enemmän. Talous ei kasvanut, eikä menoja mitoitettu sen mukaan.",
    next: "Katso H62b.",
  },
  {
    id: "h62b",
    title: "Valtion perusjäämän heikkeneminen johtui menojen kasvusta",
    claim: "Valtion alijäämä syntyi, koska menot kasvoivat.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa kilpailevana selityksenä H62:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h62b.tests,
    predictions: [],
    reading:
      "Ehdokas, mutta varauksin. BKT-osuutena valtion menot ilman korkoja kasvoivat 2,5 prosenttiyksikköä, mikä selittää koko heikkenemisen. Kasvu oli lähes kokonaan siirtoja kunnille, Kelalle ja muille (+2,75 %-yks.). Vertailu Tanskaan ei ratkea, koska Tanskan valtion perusjäämä heikkeni samalla jaksolla yhtä paljon (sen lähtötaso oli asuntobuumin ylijäämä); Ruotsiin verrattuna ero syntyi menoista. Reaalisesti asukasta kohden Suomen valtion menot kasvoivat kuitenkin saman verran kuin naapureissa. Menojen kasvu on BKT-osuutena suuri, koska BKT ei kasvanut: menot seurasivat naapurimaiden tahtia, talous ei.",
    next: "Mitkä siirrot kasvoivat: valtionosuudet kunnille vai siirrot Kelalle (työttömyysturva, eläkkeet, asumistuki)?",
  },
  {
    id: "h60",
    title: "Ikääntymisen menot selittävät valtion alijäämän",
    claim: "Valtion perusjäämä heikkeni, koska vanhuusmenot kasvoivat.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa. Vanhuusmenot osasektoreittain (Eurostat COFOG, gov_10a_exp) ja valtion perusjäämä, 2008 → 2022–2024.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h60.tests,
    predictions: [],
    reading:
      "Ei ratkea, ja tulos on rajalla (0,49, kirjattu raja 0,5). Vanhuusmenojen kasvusta valtaosa osui työeläkerahastoihin ja Kelaan (+4,8 %-yks. BKT:sta), joita rahoitetaan pääosin eläkemaksuilla. Valtion vanhuusmenot kasvoivat vuoteen 2022 mennessä vain noin puoli prosenttiyksikköä. Suurin hyppy tuli 2023, kun hyvinvointialueuudistus siirsi vanhuspalvelujen rahoituksen valtiolle. Se on menojen siirto kunnilta valtiolle, ei uusi meno. Valtion alijäämä 2009–2022 ei siis selity ikääntymisellä.",
    next: "Mitkä valtion menot ja tulot muuttuivat 2008–2022? Valtion menot tehtävittäin ja verotulot lajeittain.",
  },
  {
    id: "h61",
    title: "Suomen julkisen talouden alijäämä oli rakenteellinen eikä suhdanteen aiheuttama",
    claim: "Alijäämä olisi jäänyt, vaikka talous olisi ollut normaalissa suhdannetilanteessa.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa. Rakenteellinen perusjäämä EU-komission AMECO-tietokannasta. Osa T1:n arvoista nähtiin pääsyä tarkistettaessa (kirjattu); T2:n korjattua mittaria ei.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h61.tests,
    predictions: [],
    reading:
      "Ehdokas. Suhdannekorjattuna Suomen julkisen talouden perusjäämä oli 2015–2019 noin nolla, Tanskan +2,3 ja Ruotsin +0,8 prosenttia potentiaalisesta BKT:sta. Suomen luku näyttää kuitenkin paremmalta kuin valtion ja kuntien tilanne, koska siihen sisältyy työeläkerahastojen ylijäämä (1,3 % BKT:sta). Ilman sitä Suomen rakenteellinen perusjäämä oli −1,4 %, Tanskan +2,3 % ja Ruotsin +0,7 %. Alijäämä ei siis johtunut huonosta suhdanteesta: se olisi jäänyt normaalissakin suhdannetilanteessa.",
    next: "Rakenteellisen jäämän arviot tarkentuvat jälkikäteen; tulos kannattaa tarkistaa seuraavista AMECO-päivityksistä.",
  },
  {
    id: "h58",
    title: "Suomen valtion velkaero Tanskaan ja Ruotsiin syntyi perusjäämästä eikä koroista tai talouskasvusta",
    claim: "Valtion velka kasvoi, koska menot ylittivät tulot vuodesta toiseen, eivät korot tai heikko kasvu.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen hajotelman laskemista. Valtion (keskushallinnon) velka, rahoitusjäämä ja korkomenot Eurostatista 2008–2024. Rahoitusjäämä otettiin EDP-taulusta, koska varsinaisesta taulusta puuttui Tanskan valtion vuosi 2024 (kirjattu poikkeama).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h58.tests,
    predictions: [],
    reading:
      "Ehdokas, kahdella heikolla asetelmalla. Valtion velka nousi Suomessa 31 prosentista 69 prosenttiin BKT:sta, kun se laski Tanskassa 27:stä 21:een ja Ruotsissa 32:sta 20:een. Ero syntyi perusjäämästä: Suomen valtio teki 2009–2024 korkomenot pois lukien yhteensä 35 prosentin BKT-osuuden alijäämän, Tanskan valtio 25 prosentin ja Ruotsin 4 prosentin ylijäämän. Korot ja talouskasvu vaikuttivat kaikissa maissa samaan suuntaan ja suunnilleen yhtä paljon. Alijäämä ei ollut vain kriisin seurausta: hyvinä vuosina 2017–2019 Suomen valtio teki perusalijäämää, Tanskan ja Ruotsin valtiot ylijäämää.",
    next: "Suhdannekorjattu rahoitusjäämä (EU-komission AMECO) erottaisi rakenteellisen alijäämän tarkemmin.",
  },
  {
    id: "h59",
    title: "Velka ylläpiti eikä rakentanut: menojen kasvu meni tulonsiirtoihin eikä tulevia tuloja kasvattaviin menoihin",
    claim: "Suomen julkisten menojen kasvu meni sosiaaliturvaan, kun investoinnit ja koulutus jäivät jälkeen.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa. Eurostatin menot tehtävittäin (COFOG) ja julkiset investoinnit, % BKT:sta, 2008 → 2024. Ylläpitävät menot = sosiaaliturva ilman vanhuutta; rakentavat = investoinnit + koulutus.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h59.tests,
    predictions: [],
    reading:
      "Oletus: Suomen oma testi kumoaa väitteen, mutta yksi heikko testi ei sääntöjen mukaan riitä kumoamaan hypoteesia. Investointien ja koulutuksen osuus BKT:sta kasvoi 9,4 prosentista 10,8 prosenttiin, kun sosiaaliturva vanhuutta lukuun ottamatta pysyi lähes ennallaan (10,8 → 11,0). Suomen menojen poikkeuksellinen kasvu oli muualla: vanhuusmenot nousivat 8,5 prosentista 15,5 prosenttiin BKT:sta, Tanskassa ja Ruotsissa vain alle prosenttiyksikön. Osa kasvusta johtuu siitä, että BKT polki paikallaan, ja suuri osa eläkkeistä maksetaan eläkerahastoista eikä valtion budjetista. Artikkelin väite, että velalla ylläpidettiin eikä rakennettu, ei pidä tällä mittarilla. Ikääntymisen kustannus, joka oli ennakoitavissa, sen sijaan kasvoi BKT-osuutena moninkertaisesti naapureihin nähden.",
    next: "Kuinka suuri osa vanhuusmenojen kasvusta osui valtion budjettiin (kansaneläke, takuueläke, valtion eläkkeet) ja kuinka suuri eläkerahastoihin? Reaalimenot asukasta kohden erottaisivat BKT:n heikkouden vaikutuksen.",
  },
  {
    id: "h56",
    title: "Suomen 2010-luvun työttömyys oli rakenteellista eikä suhdanteellista",
    claim: "Jos työttömyys on rakenteellista, työttömiä ja avoimia paikkoja on yhtä aikaa aiempaa enemmän: Beveridge-käyrä siirtyy ulospäin. Suhdannetyöttömyydessä liikutaan käyrää pitkin.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa lukijan kysymyksestä (Keynes vai Schumpeter). Työnvälitystilasto (StatFin 12r5) ja Eurostatin avoimet työpaikat ja työttömyysaste. Tanska julkaisee avoimet paikat vain aloilta B–N, joten Tanska-vertailu tehtiin niillä (kirjattu poikkeama).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h56.tests,
    predictions: [],
    reading:
      "Ristiriitainen, mutta painottuu rakenteelliseen. Työnvälitystilastossa Suomen Beveridge-käyrä siirtyi selvästi ulospäin: 2015–2019 työttömiä oli enemmän ja avoimia paikkoja enemmän kuin 2009–2011. Eurostatin vertailussa Tanskaan siirtymää ei näkynyt, mutta Suomen avointen paikkojen sarja putoaa vuodesta 2012 vuoteen 2013 tavalla, joka viittaa menetelmäkatkoon. Kun lähtöjaksoksi otetaan 2013–2014, Suomen käyrä siirtyi ulospäin selvästi enemmän kuin Tanskan (+0,32 vs. +0,05). Kumoava tulos syntyy siis todennäköisesti katkosta, mutta kirjattu sääntö pätee sellaisenaan. Työnvälitystilastossa avointen paikkojen ilmoittaminen on myös voinut yleistyä ajan myötä.",
    next: "Tarkista Suomen avointen paikkojen tilaston menetelmämuutos 2012–2013 Tilastokeskuksen dokumentaatiosta.",
  },
  {
    id: "h57",
    title: "Luova tuho on Tanskassa voimakkaampaa kuin Suomessa",
    claim: "Tanskassa yrityksiä ja työpaikkoja syntyy ja kuolee enemmän, joten työvoima siirtyy nopeammin uuteen toimintaan.",
    registered: "2026-11-30",
    preregistered: "Kirjattu ennen laskentaa lukijan kysymyksestä (Keynes vai Schumpeter). Eurostatin yritysdemografia (bd_9bd_sz_cl_r2), yrityssektori 2010–2019 (2011 puuttuu).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h57.tests,
    predictions: [],
    reading:
      "Ehdokas, mutta ero on pieni. Tanskassa syntyy ja kuolee suhteessa enemmän yrityksiä (syntyvyys 10,9 % vs. 8,1 %, kuolleisuus 10,5 % vs. 7,1 %), ja syntyneiden ja kuolleiden yritysten työllisten osuus oli suurempi kuudella kahdeksasta alasta, eniten palveluissa (informaatio, hallinto- ja tukipalvelut, majoitus ja ravitsemus). Koko yrityssektorilla ero on kuitenkin vain 0,4 prosenttiyksikköä (2,9 % vs. 2,5 % työllisistä), ja työnantajayritysten vaihtuvuus on maissa sama. Tanskan nopeampi sopeutuminen ei siis synny pääosin yritysten synnystä ja kuolemasta, vaan siitä, että olemassa olevat yritykset vähentävät ja lisäävät väkeä herkemmin (H38) ja työttömät siirtyvät nopeammin uuteen työhön.",
    next: "Työpaikkojen syntyminen ja häviäminen jatkavissa yrityksissä vaatisi yritystason aineiston.",
  },
  {
    id: "h53",
    title: "Tanskan nopeampi työllistyminen johtuu suuremmasta panostuksesta työttömien palveluihin ja koulutukseen",
    claim: "Tanska käyttää työtöntä kohden enemmän rahaa työnvälitykseen ja koulutukseen, ja se nopeuttaa työllistymistä.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Menot sosiaalimenotilastosta (Eurostat ESSPROS, spr_exp_fun), koska työvoimapolitiikan tietokanta (LMP) ei ollut saatavilla. Siirtymät työvoimatutkimuksesta (lfsi_long_q).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h53.tests,
    predictions: [],
    reading:
      "Ehdokas. Tanska käytti 2010–2019 työtöntä kohden noin 3,4 kertaa enemmän rahaa työnvälitykseen ja koulutukseen kuin Suomi (7 000 vs. 2 100 PPS-euroa vuodessa). Suomi käytti työttömyyteen kaikkiaan enemmän (2,2 % vs. 1,7 % BKT:sta), mutta lähes kaikki meni työttömyysturvaan: aktiivisten toimien osuus oli Suomessa 13 %, Tanskassa 45 %. Maiden välillä yhteys on selvä (ρ = 0,51), mutta suurelta osin siksi, että rikkaat maat sekä käyttävät enemmän että työllistävät nopeammin; kun tulotaso vakioidaan, yhteys heikkenee eikä ratkea (ρ = 0,24). Varaus: ESSPROS ei sisällä kaikkia aktiivisia toimia (esimerkiksi palkkatukea), ja maiden luokittelu vaihtelee.",
    next: "Sama vertailu työvoimapolitiikan tietokannalla (LMP), kun se on saatavilla, ja eri toimien (välitys, koulutus, palkkatuki) erottelu.",
  },
  {
    id: "h54",
    title: "Tanskan työttömyysturvan keston lyhentäminen (2010) nopeutti työllistymistä",
    claim: "Kun ansiosidonnaisen kesto lyheni neljästä vuodesta kahteen, työttömät hakeutuivat nopeammin töihin.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Luonnollinen koe: Tanska ennen (2010–2011) ja jälkeen (2013–2016) verrattuna Ruotsiin ja Suomeen erikseen (Eurostat lfsa_ugad, lfsi_long_q). Uudistuksen ajoitus on kirjattu tarkistettavaksi.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h54.tests,
    predictions: [],
    reading:
      "Kumottu. Uudistus näkyy etuuksissa: vähintään kaksi vuotta työttömänä olleista etuutta sai Tanskassa 62 % vuonna 2012 ja 32 % vuonna 2015. Työllistyminen ei kuitenkaan nopeutunut Ruotsiin verrattuna, ja hyvin pitkä työttömyys yleistyi Tanskassa enemmän kuin vertailumaissa. Työttömiä siirtyi aiempaa enemmän työvoiman ulkopuolelle. Tanskan etu on myös vanhempi kuin uudistus: työttömistä 33 % oli töissä neljänneksen kuluttua jo 2010–2011. Lyhyt työttömyysturva ei selitä Tanskan nopeampaa työllistymistä.",
    next: "Mikä Tanskassa nopeuttaa työllistymistä jo työttömyyden alussa? Katso H53.",
  },
  {
    id: "h55",
    title: "Suomen aktiivimalli (2018–2019) nopeutti työllistymistä",
    claim: "Kun työttömyysturvaa leikattiin, ellei työtön täyttänyt aktiivisuusehtoa, työttömät työllistyivät nopeammin.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Luonnollinen koe: Suomi 2016–2017 ja 2018–2019 verrattuna Tanskaan ja Ruotsiin (Eurostat lfsi_long_q). Koronavuosia ei käytetä.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h55.tests,
    predictions: [],
    reading:
      "Ehdokas, mutta varauksin. Mallin aikana Suomen työttömistä yhä useampi oli töissä neljänneksen kuluttua (26 % → 31 %), kun Tanskassa ja Ruotsissa muutosta ei juuri ollut, eikä siirtyminen työvoiman ulkopuolelle lisääntynyt. Nousu alkoi kuitenkin jo 2017, vuotta ennen mallia, Suomen nopean talouskasvun aikana, ja taso oli 2021–2022 korkeampi kuin mallin aikana, vaikka malli oli jo lakkautettu (vuoden 2021 menetelmämuutos heikentää vertailua). Tulos sopii siihen, että malli nopeutti työllistymistä, mutta suhdanne voi selittää suuren osan.",
    next: "Yksilötason arviot (esimerkiksi VATT) erottavat mallin vaikutuksen suhdanteesta paremmin kuin maavertailu.",
  },
  {
    id: "h50",
    title: "Suomen hitaampi työllistyminen johtuu jäykästä palkanmuodostuksesta",
    claim: "Liittojen sopimat vähimmäispalkat ja keskitetty palkanmuodostus estävät palkkoja joustamasta, joten vähiten tuottavien työllistäminen ei kannata ja palkat reagoivat työttömyyteen heikosti.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Pitkäaikaistyöttömyys koulutusryhmittäin 2021–2025 (Eurostat lfst_r_lfu2ltu) ja palkkakäyrä (reaaliansio palkansaajaa kohden vs. työttömyysaste). Työttömyyssarja vaihdettiin tauluun lfsa_urgan ja jakso on 1997–2019, koska kirjattu sarja alkaa vasta 2009 (kirjattu poikkeama).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h50.tests,
    predictions: [],
    reading:
      "Ristiriitainen. Palkat joustavat Suomessa heikommin: Tanskassa reaaliansion kasvu hidastuu, kun työttömyys nousee, Suomessa ei (Suomen kulmakerrointa nostavat osin 1990-luvun lopun korkean työttömyyden vuodet). Matalapalkkaisia on Suomessa vähemmän (5 % vs. 9 % palkansaajista 2018). Mutta jos vähimmäispalkat sulkisivat työttömät ulos, haitan pitäisi näkyä eniten matalasti koulutetuilla. Näin ei ole: Suomen ero Tanskaan on pitkäaikaistyöttömyydessä suurin korkeasti koulutetuilla (29 % vs. 16 % työttömistä) ja pienin matalasti koulutetuilla (18 % vs. 13 %). Palkkojen jäykkyys on todellinen piirre, mutta se ei selitä, ketkä Suomessa jäävät pitkäksi aikaa työttömiksi.",
    next: "Miksi korkeasti koulutetut jäävät Suomessa pitkäaikaistyöttömiksi? Ammatti- ja ikäryhmittäinen erittely (StatFin 12ti, 12ta).",
  },
  {
    id: "h51",
    title: "Suomen hitaampi työllistyminen johtuu paikallisen sopimisen vähäisyydestä",
    claim: "Kun palkoista ja työajoista ei voi sopia yrityksessä, yritys sopeutuu vähentämällä väkeä tai jättämällä palkkaamatta.",
    registered: "2026-11-29",
    preregistered: "Kirjattu. Testiä ei voitu tehdä: sopimusjärjestelmän vertailuaineisto (OECD/AIAS ICTWSS) ei ole saatavilla, eikä yritystason aineistoa paikallisista sopimuksista ole avoimena. Aineistoa yritettiin hakea myös AIAS:n arkistosta (29.11.2026) tuloksetta.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h51.tests,
    predictions: [],
    reading:
      "Ei testattu. Selitys jää näkyviin avoimena. H50:n tulos rajaa sitä: jos jäykkyys osuisi vähiten tuottaviin, matalasti koulutettujen pitäisi kärsiä eniten, mutta Suomessa ero Tanskaan on suurin korkeasti koulutetuilla.",
    next: "Maapaneeli neuvottelujen keskittyneisyydestä ja avausehdoista sekä vuoden 2016 kilpailukykysopimuksen ajoitus, kun sopimusjärjestelmän aineisto on saatavilla.",
  },
  {
    id: "h52",
    title: "Suomen hitaampi työllistyminen johtuu heikoista liikenneyhteyksistä ja kalliista joukkoliikenteestä",
    claim: "Työmatkat ovat Suomessa hankalampia ja kalliimpia, joten työtön ei ota vastaan työtä kauempaa.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Kuljetuspalvelujen hintataso suhteessa kulutuksen hintatasoon (Eurostat prc_ppp_ind) 2010–2019. Yhteyksien sujuvuudelle ei ole maiden kesken vertailukelpoista avointa aineistoa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h52.tests,
    predictions: [],
    reading:
      "Ehdokas, mutta vaikutuksen koko on rajattu. Euroissa kuljetuspalvelut maksavat molemmissa maissa saman verran, mutta muuhun kulutukseen nähden ne ovat Suomessa noin 15 % kalliimpia, koska muu Tanska on kalliimpi. Tanskalaiset myös kulkevat pidempiä työmatkoja: tunnin tai pidempi matka 8 %:lla työllisistä, Suomessa 5 %:lla (2019). Liikenne voi kuitenkin vaikuttaa vain siihen osaan, jossa työtön ja paikka ovat eri paikoissa, ja H49:n mukaan seutujen välinen epäsuhta koski 14 % työttömistä. Lisäksi pitkäaikaistyöttömyys oli korkeaa Helsingin seudulla, jossa joukkoliikenne on maan kattavin.",
    next: "Työmatkan pituus ja työllistyminen seutukunnittain (Tilastokeskuksen työssäkäyntitilasto).",
  },
  {
    id: "h49",
    title: "Suomen hitaampi työllistyminen johtuu pitkistä etäisyyksistä",
    claim: "Työttömät ja avoimet paikat ovat Suomessa eri seuduilla, eikä satojen kilometrien päähän voi käydä töissä. Tanskassa välimatkat ovat lyhyitä.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Työnvälitystilasto seutukunnittain (StatFin 12r5, 66 seutukuntaa, 2010–2019): alueellinen kohtaanto-indeksi ja pitkäaikaistyöttömyys suhteessa avoimiin paikkoihin. Tanskasta ei ole vertailukelpoista seututason aineistoa, joten testi tehdään Suomen sisällä.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h49.tests,
    predictions: [],
    reading:
      "Ei ratkea, mutta etäisyys selittää korkeintaan pienen osan. Työttömistä 14 % pitäisi olla toisella seudulla, jotta he jakautuisivat kuten avoimet paikat; Muilta osin työttömät ja avoimet paikat jakautuvat seuduille samassa suhteessa. Seuduilla, joilla paikkoja on enemmän työtöntä kohden, pitkäaikaistyöttömyyttä on hieman vähemmän (ρ = −0,29, kirjattu raja −0,3). Ratkaisevaa on Helsingin seutu: siellä oli eniten avoimia paikkoja, mutta pitkäaikaistyöttömiä oli työttömistä 31 % – enemmän kuin koko maassa (28 %). Helsinkiläinen työtön ei jäänyt ilman työtä siksi, että paikat olivat Oulussa.",
    next: "Ammatin ja osaamisen kohtaanto (työttömät ja avoimet paikat ammattiryhmittäin, StatFin 12ti) sekä työvoimapalvelujen ja työttömyysturvan erot Tanskaan.",
  },
  {
    id: "h48",
    title: "Tanskan nopeampi työllistyminen johtuu tiheämmästä asutuksesta",
    claim: "Tiheästi asutulla alueella työttömät ja avoimet paikat kohtaavat helpommin, joten Tanskassa jäädään harvemmin pitkäaikaistyöttömäksi.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Pitkäaikaistyöttömien osuus työttömistä NUTS2-alueittain (Eurostat lfst_r_lfu2ltu) vuosina 2021–2025, jolloin Suomen ja Tanskan luvut on laskettu samalla menetelmällä. Alueittaiset sarjat katsottiin saatavuutta tarkistettaessa ennen kirjausta; rajat ovat samat kuin H46:ssa.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h48.tests,
    predictions: [],
    reading:
      "Kumottu. Helsinki-Uusimaa on tiheämmin asuttu (185 as./km²) kuin Tanska keskimäärin (138) ja kuin mikään Tanskan alue pääkaupunkiseudun ulkopuolella (76–118). Silti pitkäaikaistyöttömiä oli siellä 2021–2025 osuutena työttömistä 24,6 %, Tanskan harvemmilla alueilla 14,4 %. Kummankaan maan sisällä tiheämmillä alueilla ei ole vähemmän pitkäaikaistyöttömyyttä. Ero on maiden välinen, ei asutuksen: se kulkee rajan eikä tiheyden mukaan.",
    next: "Ero näkyy samantiheyksisillä alueilla, joten selitystä kannattaa etsiä koko maata koskevista tekijöistä: työttömyysturvan ja aktivoinnin säännöistä, työvoimapalveluista ja työttömien osaamisesta.",
  },
  {
    id: "h47",
    title: "Tanskan nopeampi työllistyminen johtuu toimialarakenteesta",
    claim: "Tanskan työ painottuu aloille, joilla on paljon avoimia työpaikkoja; siksi työttömät löytävät työn nopeammin.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa. Avointen työpaikkojen aste toimialoittain (Eurostat jvs); kilpaileva selitys on H47b. Vertailu rajattiin kahdeksaan alaan, joilta molempien maiden tiedot ovat saatavilla (kirjattu poikkeama).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h47.tests,
    predictions: [],
    reading:
      "Ei ratkea, koska lähtöoletus ei pitänyt: vertailukelpoisilla aloilla Tanskassa oli 2010–2019 vähemmän avoimia työpaikkoja suhteessa täytettyihin (1,60 %) kuin Suomessa (2,05 %), ja toimialarakenne oli lähes sama. Tanskan nopeampi työllistyminen ei siis johtunut siitä, että työtä olisi ollut enemmän tarjolla. Suomessa paikkoja oli auki enemmän, mutta työttömät työllistyivät hitaammin – tämä viittaa kohtaanto-ongelmaan.",
    next: "Erittele kohtaanto: osaaminen (työttömien koulutustaso), sijainti (alueelliset erot), kannustimet ja työvoimapalvelut.",
  },
  {
    id: "h47b",
    title: "Tanskan nopeampi työllistyminen johtuu samojen alojen suuremmasta työvoiman kysynnästä",
    claim: "Tanskassa samoilla aloilla on enemmän avoimia työpaikkoja kuin Suomessa.",
    registered: "2026-11-29",
    preregistered: "Kirjattu ennen laskentaa, kilpailevana selityksenä H47:lle.",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h47b.tests,
    predictions: [],
    reading:
      "Ei ratkea: samoilla aloilla avoimia paikkoja oli Tanskassa vähemmän kuin Suomessa lähes kaikilla aloilla (poikkeus informaatio). Vuosina 2022–2024 tilanne kääntyi (Tanska 2,9 %, Suomi 2,5 %).",
    next: "Katso H47.",
  },
  {
    id: "h2",
    title: "1990-luvun lama osui teollisuusalueisiin",
    claim: "Maakunnat, joissa teollisuuden ja rakentamisen osuus työllisistä oli 1989 suurempi, menettivät 1989–1993 enemmän työpaikkoja.",
    registered: "2026-11-25",
    preregistered: "Kirjattu ennen laskentaa (docs/skannauskoe.md, koe 2).",
    map: { edge: "ei omaa yhteyttä kartassa", confidence: null },
    tests: NAYTTO.hypotheses.h2.tests,
    predictions: [],
    reading: "Lama osui kaikkiin maakuntiin ja laajasti kaikkiin yksityisiin aloihin, joten toimialarakenne ei selitä alue-eroja. Tulos sopii laajaan kysynnän romahdukseen.",
    next: "Seuraava testi: selittääkö alueiden velkaantuminen tai pankkikriisin paikallinen vakavuus alue-erot?",
  },
];

export const hypothesis = (id: string) => HYPOTHESES.find((h) => h.id === id);
export const statusOfHypothesis = (h: Hypothesis) => statusOf(h.tests, h.predictions);
