// "Päätöksen pitkä kaari": eight historical structural decisions and their long-term effects.
// Editorial interpretation built on the map's nodes (murros-data.json); not a tested result.
// The "evidence" of each arc ("Mitä data sanoo") is read from the site's own data files, so the numbers stay in sync.
import naytto from "@/data/naytto.json";
import selittamaton from "@/data/selittamaton.json";
import uudistuvuus from "@/data/uudistuvuuden-kuntotesti.json";
import kotitalous from "@/data/kotitalouksien-kuntotesti.json";
import vaesto from "@/data/vaeston-kuntotesti.json";
import { PENSIONS } from "./vari-vai-valine";
import lukot from "@/data/lukot.json";

export type Kind = "paatos" | "seuraus" | "lukko";
export type Phase = { year: number; label: string; kind: Kind; node?: string };
export type Decision = {
  id: string; title: string; axis: string; short: string;
  why: string; achieved: string; unforeseen: string; nordic: string;
  phases: Phase[]; links: { to: string; label: string }[];
  evidence: Evidence[];
};
export type EvidenceStatus = "testattu" | "mitattu" | "ei-testattu";
export type Evidence = { status: EvidenceStatus; text: string; to?: string; label?: string };
export const EVIDENCE_LABEL: Record<EvidenceStatus, string> = { testattu: "testattu", mitattu: "mitattu", "ei-testattu": "ei testattu" };

export const KIND_LABEL: Record<Kind, string> = { paatos: "päätös", seuraus: "seuraus", lukko: "nykyinen lukko" };
export const START = 1860, END = 2025;

const fi = (v: number, d = 1) => { const t = Math.abs(v).toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d }); return v < 0 ? `−${t}` : t; };
type Ind = { level: number; trend: number | null; years: number[] };
type Res = Record<string, Record<string, { indicators: Record<string, Ind> } | null> | null>;
const ind = (src: unknown, c: string, dim: string, k: string) => ((src as { results: Res }).results[c]?.[dim]?.indicators[k]) as Ind | undefined;

/** Luvut, joihin kaarten "Mitä data sanoo" -kohdat nojaavat (tarkistetaan paatokset.test.ts:ssä). */
export const FACTS = (() => {
  const reforms = (naytto as unknown as { hypotheses: Record<string, { tests: { detail: { reforms?: { id: string; gap: [number, number][]; hit: boolean; wrong: boolean }[] } }[] }> }).hypotheses["h96b"]!.tests[0]!.detail.reforms!;
  const r5 = reforms.find((r) => r.id === "R5")!, r6 = reforms.find((r) => r.id === "R6")!;
  const last3 = r5.gap.slice(-3);
  const q = (selittamaton as unknown as { inside: { jonot: { medical: { rows: Record<string, { series: [number, number][] }> } } } }).inside.jonot.medical.rows;
  const qLast = (k: string) => q[k]!.series.at(-1)!;
  const debt = (selittamaton as unknown as { puzzles: { velka: { finland: { y: number; pred: number; res: number; rankFromLowest: number; of: number } } } }).puzzles.velka.finland;
  const tert = Object.fromEntries(["FI", "SE", "DK", "NO"].map((c) => [c, ind(uudistuvuus, c, "1", "1a")!]));
  const assets = Object.fromEntries(["FI", "SE", "DK"].map((c) => [c, ind(kotitalous, c, "2", "2b")!]));
  const old = Object.fromEntries(["FI", "SE", "DK"].map((c) => [c, ind(vaesto, c, "6", "6a")!]));
  return {
    childcare: { gap: last3.reduce((a, [, v]) => a + v, 0) / last3.length, years: [last3[0]![0], last3.at(-1)![0]], r5Wrong: r5.wrong, r6Hit: r6.hit },
    queues: { year: qLast("QU1")[0], low: qLast("QU1")[1], high: qLast("QU5")[1] },
    debt: { rise: debt.y, predicted: -debt.pred, rank: debt.of - debt.rankFromLowest + 1, of: debt.of },
    tertiary: tert, assets, oldRegions: old,
  };
})();
const F = FACTS;
const neigh = (o: Record<string, Ind>, key: "level" | "trend") => ["SE", "DK", "NO"].filter((c) => o[c]).map((c) => o[c]![key] as number);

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
    evidence: [{ status: "mitattu", text: `${fi(F.oldRegions["FI"]!.level)} % suomalaisista asuu alueilla, joilla vanhushuoltosuhde on vähintään 45 %. Ruotsissa osuus on ${fi(F.oldRegions["SE"]!.level)} % ja Tanskassa ${fi(F.oldRegions["DK"]!.level)} %. Luku kuvaa nykyistä aluerakennetta, ei sitä, että asutuspolitiikka olisi sen aiheuttanut.`, to: "/vaeston-kuntotesti", label: "Väestön kuntotesti" }],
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
    evidence: [{ status: "ei-testattu", text: "Omistuksen ja päätösvallan siirtymistä ei ole vielä mitattu sivustolla." }],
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
    evidence: [{ status: "ei-testattu", text: "Järjestöjen rahoituspohjaa ja talkootyön määrää ei ole vielä mitattu sivustolla." }],
  },
  {
    id: "elake", title: "Työeläkejärjestelmä", axis: "Työ ja toimeentulo", short: "1937 / 1962",
    why: "Turvata palkansaajien elintaso vanhuudessa ja rakentaa työmarkkinasopua.",
    achieved: "Kattava ansioeläke ja suuret eläkerahastot.",
    unforeseen: "Järjestelmän kypsyminen: kun täyden työuran kerryttäneet ikäluokat jäivät eläkkeelle, keskimääräinen eläke kasvoi palkkoja nopeammin, ja ikääntyminen tuli tämän päälle. Eläkemaksut nousivat alun muutamasta prosentista yli 20 prosenttiin palkoista.",
    nordic: "Ruotsi siirtyi 1990-luvulla maksuperusteiseen malliin; Suomen rahastot luetaan julkiseen sektoriin, mikä vaikuttaa vertailuihin.",
    phases: [
      { year: 1937, label: "Kansaneläkelaki", kind: "paatos", node: "kansanelakelaki-1937" },
      { year: 1962, label: "TEL", kind: "paatos", node: "tel-1962" },
      { year: 1975, label: "Väestön ikääntyminen", kind: "seuraus", node: "vaeston-ikaantyminen-1975" },
      { year: 1990, label: "Kestävyyspaine", kind: "lukko", node: "elakejarjestelman-kestavyys-1990" },
    ],
    links: [{ to: "/velan-kuntotesti", label: "Velan kuntotesti" }, { to: "/uudistukset", label: "Uudistusten jälki" }],
    evidence: [{ status: "testattu", text: `Vanhuusmenot nousivat ${fi(PENSIONS.from)} prosentista ${fi(PENSIONS.to)} prosenttiin BKT:sta. Ruotsiin ja Tanskaan verrattuna ${PENSIONS.levelShare} % Suomen ylimääräisestä kasvusta tuli eläkkeiden tasosta, ei ikääntymisestä: naapuritkin ikääntyivät. Tila: ehdokas.`, to: "/naytto", label: "Näyttöverkko H77–H79" }],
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
    evidence: [{ status: "mitattu", text: `Lääkärinhoito jäi hinnan, matkan tai jonon vuoksi saamatta ${fi(F.queues.low)} %:lta alimmasta tuloviidenneksestä ja ${fi(F.queues.high)} %:lta ylimmästä (${F.queues.year}). Ero sopii kahtiajakoon, mutta tulo ei ole sama asia kuin työterveyshuolto.`, to: "/selittamaton", label: "Selittämätön (hoitojonot)" }],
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
    evidence: [
      { status: "mitattu", text: `Alle 3-vuotiaista Suomessa on varhaiskasvatuksessa keskimäärin ${fi(Math.abs(F.childcare.gap))} %-yksikköä pienempi osuus kuin Ruotsissa, Tanskassa ja Norjassa (${F.childcare.years[0]}–${F.childcare.years[1]}).` },
      { status: "testattu", text: "Varhaiskasvatusoikeuden rajaus 2016 ja palautus 2020 eivät kääntäneet eroa odotettuun suuntaan. Lukko näyttää olevan syvemmällä kuin yksittäisessä oikeudessa.", to: "/uudistukset", label: "Uudistusten jälki" },
    ],
  },
  {
    id: "asuminen", title: "Arava ja omistusasuminen", axis: "Perhe ja arki", short: "1949 / 1965",
    why: "Ratkaista sodanjälkeinen asuntopula ja luoda kotitalouksille varallisuutta.",
    achieved: "Asuntopula ratkesi, ja omistusasumisesta tuli valtavirtaa.",
    unforeseen: "Varallisuus sitoutui asuntoihin; kasvukeskuksissa velka kasvaa, muuttotappioalueilla asuntojen arvo sulaa ja lähiöihin kertyy korjausvelkaa.",
    nordic: "Ruotsalaisilla ja tanskalaisilla kotitalouksilla on selvästi enemmän rahoitusvarallisuutta, osin siksi, että niiden eläkevarat kirjataan kotitalouksille.",
    phases: [
      { year: 1949, label: "Arava", kind: "paatos", node: "aravalaki-1949" },
      { year: 1965, label: "Lähiörakentaminen", kind: "paatos", node: "lahiot" },
      { year: 1990, label: "Lähiöiden korjausvelka", kind: "seuraus", node: "lahioiden-korjausvelka-1990" },
      { year: 2005, label: "Asuntomarkkinat jakautuvat", kind: "lukko", node: "asuntomarkkinoiden-alueellinen-jakautuminen" },
    ],
    links: [{ to: "/kotitalouksien-kuntotesti", label: "Kotitalouksien kuntotesti" }],
    evidence: [{ status: "mitattu", text: `Kotitalouksien nettorahoitusvarallisuus on Suomessa ${fi(F.assets["FI"]!.level, 0)} % käytettävissä olevista tuloista, Ruotsissa ${fi(F.assets["SE"]!.level, 0)} % ja Tanskassa ${fi(F.assets["DK"]!.level, 0)} %. Osa erosta on kirjaustapaa: Suomen työeläkevarat ovat julkisella sektorilla, naapureissa suurelta osin kotitalouksilla.`, to: "/kotitalouksien-kuntotesti", label: "Kotitalouksien kuntotesti" }],
  },
  {
    id: "rahoitus", title: "Rahoitusmarkkinoiden vapauttaminen", axis: "Raha ja velka", short: "1983–1986",
    why: "Säännöstelty luotonanto ja korkosäännöstely eivät enää toimineet: harmaat markkinat kasvoivat ja pääoma liikkui yli rajojen.",
    achieved: "Lainaa sai markkinaehdoin ilman jonotusta ja suhteita, ja pääomat alkoivat liikkua vapaasti.",
    unforeseen: "Luottobuumi ja kiinteä markka purkautuivat 1990-luvun lamaksi ja pankkikriisiksi. Myöhemmin pitkät asuntolainat ja vaihtuvat korot tekivät kotitalouksista korkoherkkiä.",
    nordic: "Ruotsi ja Norja vapauttivat rahoitusmarkkinansa samoihin aikoihin ja kävivät läpi oman pankkikriisinsä; Suomen lama oli niistä syvin.",
    phases: [
      { year: 1983, label: "Rahoitusmarkkinat vapautuvat", kind: "paatos", node: "rahoitusmarkkinoiden-vapautuminen" },
      { year: 1986, label: "Korkosäännöstelyn purku", kind: "paatos", node: "rahoitusmarkkinoiden_vapauttaminen" },
      { year: 1990, label: "1990-luvun lama", kind: "seuraus", node: "1990-luvun-lama" },
      { year: 1991, label: "Pankkikriisi", kind: "seuraus", node: "pankkikriisi" },
      { year: 2022, label: "Velkaantuminen ja korkoshokki", kind: "lukko", node: "kotitalouksien-velka-korkoshokki-2022" },
    ],
    links: [{ to: "/kotitalouksien-kuntotesti", label: "Kotitalouksien kuntotesti" }],
    evidence: [{ status: "mitattu", text: `Kotitalouksien velkaantumisaste nousi 2008–2023 ${fi(F.debt.rise)} %-yksikköä, vaikka korot, asuntohinnat, tulot ja lähtötaso ennustivat ${fi(F.debt.predicted)} %-yksikön laskua. Selittämätön nousu oli ${F.debt.rank}. suurin ${F.debt.of} maasta.`, to: "/selittamaton", label: "Selittämätön (velka)" }],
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
    evidence: [{ status: "mitattu", text: `25–34-vuotiaista ${fi(F.tertiary["FI"]!.level)} %:lla on korkea-asteen tutkinto; Suomessa osuus muuttui kymmenessä vuodessa ${fi(F.tertiary["FI"]!.trend!)} %-yksikköä. Ruotsissa, Tanskassa ja Norjassa osuus on ${fi(Math.min(...neigh(F.tertiary, "level")), 0)}–${fi(Math.max(...neigh(F.tertiary, "level")), 0)} %, ja se nousi ${fi(Math.min(...neigh(F.tertiary, "trend")))}–${fi(Math.max(...neigh(F.tertiary, "trend")))} %-yksikköä.`, to: "/uudistuvuuden-kuntotesti", label: "Uudistuvuuden kuntotesti" }],
  },
];

/** Years from the first decision to the first "lock" phase. */
export function lag(d: Decision): number {
  const first = d.phases.find((p) => p.kind === "paatos");
  const lock = d.phases.find((p) => p.kind === "lukko");
  return first && lock ? lock.year - first.year : 0;
}

/** Ratkaisusta lukkoon kuluneiden vuosien vaihteluväli ja mediaani kaikista kaarista. */
export function lagRange(ds: Decision[] = DECISIONS) {
  const v = ds.map(lag).sort((a, b) => a - b);
  return { min: v[0]!, max: v.at(-1)!, median: v.length % 2 ? v[(v.length - 1) / 2]! : (v[v.length / 2 - 1]! + v[v.length / 2]!) / 2 };
}

/** Pystysiirrot lähekkäisille pisteille: piste, joka on alle `gap` vuoden päässä edellisestä, nostetaan tai lasketaan vuorotellen. */
export function stagger(years: number[], gap = 8): number[] {
  const out: number[] = []; let flip = -1;
  years.forEach((y, i) => {
    if (i > 0 && y - years[i - 1]! < gap && out[i - 1] === 0) { out.push(flip); flip = -flip; } else out.push(0);
  });
  return out;
}

/** Horizontal position 0..1 on the shared timeline. */
export const pos = (year: number) => (Math.min(END, Math.max(START, year)) - START) / (END - START);

// ---- Lukkojen ajoitus taaksepäin (docs/lukot.md, scripts/lukot/build.py → src/data/lukot.json) ----
export type LockStatus = "lukko" | "lukko jo mittauksen alussa" | "vinouma, ei lukkoa" | "ei lukkoa nyt" | "ei vinoumaa" | "ei testattu";
export type Lock = {
  status: LockStatus; editorialLock: number | null;
  label?: string; source?: string; side?: "alempana" | "ylempänä"; countries?: string[]; from?: number; to?: number;
  vinoumaStart?: number | null; vinoumaAtStart?: boolean; lockStart?: number | null; runLength?: number;
  depth?: "syvenee" | "pysyy" | "kapenee" | null; lastDistance?: number; placeboMax?: number; exceptional?: boolean;
  placebo?: { country: string; side: string; runLength: number; runStart: number | null }[];
  order?: string; diffToEditorial?: number | null; series?: Record<string, [number, number][]>;
};
export const LOCKS = (lukot as unknown as { arcs: Record<string, Lock> }).arcs;
export const LOCK_MIN = (lukot as unknown as { minLock: number }).minLock;

/** Mittaukseen liittyvät varaumat (kirjattu docs/lukot.md:n tuloksiin). */
const LOCK_NOTE: Record<string, string> = {
  koulutus: "Lukon vuosi on kahden vuoden päässä koulutusluokituksen muutoksesta (ISCED 2011, 2014).",
  perhe: "Tanskan sarja alkaa 2008; sitä ennen käytävä on Ruotsi–Norja.",
  rahoitus: "Norjalle ei ole vertailukelpoista sarjaa; käytävä on Ruotsi–Tanska.",
  terveys: "Vuosi 2008 on jätetty pois menetelmäkatkoksen vuoksi.",
};
const NAME: Record<string, string> = { SE: "Ruotsi", DK: "Tanska", NO: "Norja" };
const DEPTH = { syvenee: "on kasvanut", pysyy: "on pysynyt suunnilleen samana", kapenee: "on kaventunut" } as const;

/** Merkki aikajanalle: laskettu lukon vuosi, tai mittauksen alku jos lukko oli jo silloin. */
export function lockMarker(id: string): { year: number; atStart: boolean } | null {
  const l = LOCKS[id];
  if (!l || (l.status !== "lukko" && l.status !== "lukko jo mittauksen alussa")) return null;
  return { year: l.status === "lukko" ? l.lockStart! : l.from!, atStart: l.status !== "lukko" };
}

/** Yhden kaaren laskettu tulos lauseina. */
export function lockText(id: string): { headline: string; lines: string[]; note?: string | undefined } {
  const l = LOCKS[id]!;
  if (l.status === "ei testattu") return { headline: "Ei testattu: vertailukelpoista pohjoismaista sarjaa ei ole.", lines: [] };
  const side = l.side === "alempana" ? "alempana kuin yksikään naapuri" : "ylempänä kuin yksikään naapuri";
  const span = `${l.from}–${l.to}`;
  const lines: string[] = [];
  let headline: string;
  if (l.status === "lukko") {
    headline = `Lukkiutui datan mukaan ${l.lockStart}: siitä lähtien Suomi on ollut ${side} (${l.runLength} vuotta).`;
    if (l.vinoumaStart !== l.lockStart) lines.push(`Ensimmäinen poikkeama näkyi jo ${l.vinoumaStart}${l.vinoumaAtStart ? " (sarjan alussa)" : ""}, mutta Suomi palasi välillä naapurien joukkoon.`);
  } else if (l.status === "lukko jo mittauksen alussa") {
    headline = `Lukko oli jo mittauksen alussa: Suomi on ollut ${side} koko sarjan ajan (${span}).`;
    lines.push("Lukko syntyi ennen sarjan alkua, joten sen ajankohtaa ei voi päätellä datasta.");
  } else if (l.status === "ei vinoumaa") {
    headline = `Ei näy: Suomi ei ole kertaakaan ollut kaikkia naapureita ${l.side} (${span}).`;
    lines.push("Kaaren lukko ei näy Pohjoismaiden vertailussa. Se voi silti koskea Suomen sisäistä muutosta.");
  } else headline = l.status === "ei lukkoa nyt" ? `Suomi on nyt naapurien joukossa (${span}).` : `Vinouma on alle ${LOCK_MIN} vuotta vanha (${span}).`;
  if (l.status === "lukko" || l.status === "lukko jo mittauksen alussa") {
    const top = l.placebo!.reduce((a, b) => (b.runLength > a.runLength ? b : a));
    lines.push(l.exceptional
      ? `Poikkeuksellinen: yksikään naapuri ei ole ollut muiden ulkopuolella näin kauan (pisin ${l.placeboMax} v).`
      : `Ei poikkeuksellinen: ${NAME[top.country]} on ollut muiden ulkopuolella ${l.placeboMax} vuotta.`);
    lines.push(`Ero lähimpään naapuriin ${DEPTH[l.depth!]}: viimeisenä vuonna ${fi(l.lastDistance!)} ${id === "elake" ? "%-yksikköä BKT:sta" : "%-yksikköä"}.`);
  }
  if (l.status === "lukko" && l.diffToEditorial != null)
    lines.push(`Kaaren toimituksellinen lukon vuosi on ${l.editorialLock}; data sijoittaa lukon ${Math.abs(l.diffToEditorial)} vuotta ${l.diffToEditorial > 0 ? "myöhemmäksi" : "aiemmaksi"}.`);
  return { headline, lines, note: LOCK_NOTE[id] };
}

/** Kuvaajan aineisto: Suomen arvot ja naapurien käytävä (pienin–suurin) vuosittain. */
export function lockChart(id: string) {
  const l = LOCKS[id];
  if (!l?.series) return null;
  const by = Object.fromEntries(Object.entries(l.series).map(([c, s]) => [c, new Map(s)]));
  const years = [...by["FI"]!.keys()].filter((y) => ["SE", "DK", "NO"].filter((c) => by[c]?.has(y)).length >= 2);
  const rows = years.map((y) => {
    const n = ["SE", "DK", "NO"].filter((c) => by[c]?.has(y)).map((c) => by[c]!.get(y)!);
    return { year: y, fi: by["FI"]!.get(y)!, lo: Math.min(...n), hi: Math.max(...n) };
  });
  return { rows, label: l.label!, lockStart: lockMarker(id)?.year ?? null };
}
