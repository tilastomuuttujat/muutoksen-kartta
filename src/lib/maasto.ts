// Yhteiskunnan maasto (/maasto): aihehierarkia alue → alateema → rivi samalla lähennettävällä pinnalla.
// Jokainen ainutkertainen tilastosarja on oma rivinsä, ilmiöt ja päätökset omilla riveillään alateeman
// sisällä. Aiheluokitus on toimituksellinen lukuapu; tihentymä kertoo samanaikaisuudesta, ei syistä.
import { ATLAS_END, ATLAS_START, atlasX, isDecision, isScenario } from "./history-atlas";
import { LANES, laneOf, type MapNode } from "./system-map";
import { cellOf, uniqueOnly, weight } from "./microscope";
import type { ScanSeries } from "./reflections";

export const MAASTO_W = 1200;
export const MAASTO_H = 720;
export const MAASTO_TOP = 30;
export const MAASTO_BOTTOM = 10;
export const MAX_K = 16;

export type Subtheme = {
  id: string;
  area: number;
  label: string;
  /** Ilmiöiden aihetunnisteet, jotka vievät ilmiön tähän alateemaan. */
  words: string[];
  /** Tilastosarjan teemat (Turso), jotka vievät sarjan tähän alateemaan. */
  themes?: string[];
  /** Tilastoaineiston alueet, joiden muut sarjat tulevat tänne. */
  lanes?: string[];
  /** Sarjan nimeen tai tunnukseen perustuva sääntö, joka ohittaa teeman ja alueen. */
  match?: (s: Pick<ScanSeries, "k" | "t">) => boolean;
};

/** Jokaisen alueen viimeinen alateema on yleisin: sinne päätyvät ilmiöt, joille ei löydy tarkempaa. */
export const SUBTHEMES: Subtheme[] = [
  { id: "julkinen-talous", area: 0, label: "Julkinen talous ja verotus", words: ["julkinen talous", "verotus"], themes: ["Julkisen talouden tulojen ja velvoitteiden tasapaino", "Raha, rahoitus, verotus ja julkinen talous"], lanes: ["Julkinen talous"] },
  { id: "raha", area: 0, label: "Raha, pankit ja velka", words: ["rahoitus", "rahapolitiikka", "euro", "pankit", "velka", "korot", "raha"] },
  { id: "kauppa", area: 0, label: "Kauppa, vienti ja omistus", words: ["vienti", "kauppa", "EU", "kulutus", "yrittäjyys", "yritykset", "omistajaohjaus", "investoinnit"], themes: ["Kauppa, kulutus ja markkinat", "Kansainvälisten riippuvuuksien rakenne", "Markkinoiden saavutettavuus ja kulutuksen jakautuminen"], lanes: ["Talous ja rahoitus"] },
  { id: "tuotanto", area: 0, label: "Teollisuus ja tuotanto", words: ["teollisuus", "tuottavuus"], match: (s) => /^B1GPH /.test(s.t) },
  { id: "maa-metsa", area: 0, label: "Maa- ja metsätalous", words: ["maatalous", "metsätalous", "maaseutu", "metsät", "maanomistus", "maaomistus"], themes: ["Luonnonvarat", "Luonnonvarojen käytön kestävyys"] },
  { id: "energia", area: 0, label: "Energia ja ympäristö", words: ["energia", "ilmasto", "ympäristö", "luonto", "kestävyys", "huoltovarmuus"], themes: ["Energiankäytön ympäristökuormitus", "Energia ja ympäristö"], lanes: ["Ympäristö ja resurssit"] },
  { id: "teknologia", area: 0, label: "Teknologia ja liikenne", words: ["teknologia", "digitalisaatio", "tekoäly", "liikenne", "viestintä", "data"], themes: ["Teknologia, infrastruktuuri ja viestintä"] },
  { id: "talous", area: 0, label: "Talouden yleiskehitys", words: ["talous"], themes: ["Yhteiskunnan pitkät kehityssuunnat"], match: (s) => s.k.startsWith("fi.statfin15ai.total") && !/^(B1GPH|E[12]) /.test(s.t) },

  { id: "tyollisyys", area: 1, label: "Työllisyys ja työtunnit", words: ["työllisyys", "työttömyys", "työmarkkinat", "sopiminen", "työelämä", "työurat", "palkat"], themes: ["Työ ja tulevaisuusportti"], lanes: ["Työ ja tuotanto"], match: (s) => /^E[12] /.test(s.t) },
  { id: "tulot", area: 1, label: "Tulot ja eriarvoisuus", words: ["toimeentulo", "tulonjako", "eriarvoisuus", "köyhyys"], themes: ["Varallisuuden ja määräysvallan jakautuminen"], lanes: ["Toimeentulo ja eriarvoisuus"], match: (s) => /^(S14 Kotitaloudet|Kotitalouksien) /.test(s.t) },
  { id: "sosiaaliturva", area: 1, label: "Sosiaaliturva ja eläkkeet", words: ["sosiaaliturva", "sosiaalivakuutus", "eläke", "eläkkeet", "vanhuus"], themes: ["Sosiaaliturva ja julkinen talous", "Sosiaalinen asema ja sosiaaliturva", "sosiaalinen_riski", "sosiaalinen"] },
  { id: "asuminen", area: 1, label: "Asuminen", words: ["asuminen", "rakentaminen"], themes: ["Asuminen"] },
  { id: "alueet", area: 1, label: "Alueet ja muuttoliike", words: ["alueet", "aluekehitys", "kaupungistuminen", "kaupungit", "muuttoliike", "kunnat", "siirtoväki"], themes: ["Muuttoliike"], lanes: ["Asuminen ja alueet"] },
  { id: "tyo", area: 1, label: "Työ ja työnjako", words: ["työ"] },

  { id: "vaesto", area: 2, label: "Väestö ja ikärakenne", words: ["väestö", "maahanmuutto"], lanes: ["Väestö ja perhe"] },
  { id: "perhe", area: 2, label: "Perhe ja lapset", words: ["perhe", "perheet", "lapset", "nuoret"], themes: ["Perhe ja syntyvyys"] },
  { id: "hoiva", area: 2, label: "Hoiva ja sosiaalipalvelut", words: ["hoiva", "sosiaalihuolto", "vammaisuus", "vanhuspalvelut", "sosiaalipalvelut", "sote"], themes: ["hoiva", "Hoidon ja hoivan saavutettavuus"] },
  { id: "koulutus", area: 2, label: "Koulutus ja osaaminen", words: ["koulutus", "osaaminen", "sivistys", "korkeakoulutus", "opiskelijat"], themes: ["Koulutuksen mahdollistama sosiaalinen liikkuvuus"], lanes: ["Koulutus ja kulttuuri"] },
  { id: "terveys", area: 2, label: "Terveys", words: ["terveys", "kansanterveys", "ennaltaehkäisy", "alkoholi"], lanes: ["Terveys ja hoiva"] },

  { id: "demokratia", area: 3, label: "Demokratia ja osallistuminen", words: ["demokratia", "politiikka", "kansalaisuus", "valtiosääntö"], themes: ["Tosiasialliset osallistumismahdollisuudet", "Päätösvallan jakautuminen ja tilivelvollisuus", "Vaikutusvallan avoimuus ja eliittien uusiutuminen", "Kansalaisyhteiskunnan osallistumis- ja vaikutusmahdollisuudet"] },
  { id: "oikeus", area: 3, label: "Oikeusvaltio ja oikeudet", words: ["oikeusvaltio", "perusoikeudet", "oikeusturva", "oikeus", "ihmisoikeudet", "oikeudet", "hallinto-oikeus", "kansainvälinen oikeus"] },
  { id: "rikollisuus", area: 3, label: "Rikollisuus ja kontrolli", words: ["poliisi", "oikeuslaitos"], lanes: ["Rikollisuus ja kontrolli"] },
  { id: "turvallisuus", area: 3, label: "Turvallisuus ja ulkosuhteet", words: ["turvallisuus", "puolustus", "ulkopolitiikka", "Nato"] },
  { id: "hallinto", area: 3, label: "Valtio, kunnat ja hallinto", words: ["hallinto", "valtio", "kunta", "julkishallinto", "itsehallinto"] },

  { id: "kulttuuri", area: 4, label: "Kulttuuri, kieli ja identiteetti", words: ["kulttuuri", "kieli", "kielet", "identiteetti", "saamelaiset", "sivistys"] },
  { id: "media", area: 4, label: "Media ja tieto", words: ["media", "viestintä", "lehdistö", "sananvapaus", "tieto"], themes: ["Luotettavan tiedon saavutettavuus ja julkisuuden moniäänisyys"] },
  { id: "yhteisot", area: 4, label: "Järjestöt ja yhteisöt", words: ["järjestöt", "yhteisö", "kansalaisyhteiskunta", "luottamus", "sosiaalinen pääoma"] },
];

/** Ilmiön alateema: sen oman alueen ensimmäinen alateema, jonka tunniste ilmiöllä on; muuten alueen yleisin. */
export function subthemeOfNode(n: Pick<MapNode, "domains">): Subtheme {
  const own = SUBTHEMES.filter((s) => s.area === laneOf(n.domains));
  const hit = own.find((s) => s.words.some((w) => n.domains.includes(w))) ?? own.at(-1);
  if (!hit) throw new Error("alueelta puuttuu alateema");
  return hit;
}

/** Sarjan alateema: nimen alku, nimeen perustuva sääntö, sitten teema, sitten tilastoalue. Luokittelematon sarja jää pois (null). */
export function subthemeOfSeries(s: Pick<ScanSeries, "k" | "t" | "lane"> & { theme?: string }): Subtheme | null {
  return (
    SUBTHEMES.find((x) => x.match?.(s)) ??
    SUBTHEMES.find((x) => s.theme !== undefined && x.themes?.includes(s.theme)) ??
    SUBTHEMES.find((x) => x.lanes?.includes(s.lane)) ??
    null
  );
}

export type Level = "alueet" | "alateemat" | "rivit";
export const LEVELS: { key: Level; label: string; hint: string }[] = [
  { key: "alueet", label: "Alueet", hint: "viisi elämänaluetta, havainnot ryppäinä" },
  { key: "alateemat", label: "Alateemat", hint: "ryppäät hajoavat aiheittain" },
  { key: "rivit", label: "Rivit", hint: "yksittäiset tilastot ja ilmiöt nimineen" },
];
export const levelOf = (k: number): Level => (k < 2 ? "alueet" : k < 6 ? "alateemat" : "rivit");

export type Hit = { year: number; w: number };
export type MaastoRow = {
  index: number;
  area: number;
  sub: string;
  y: number;
  /** Tilastosarjan rivi; ilmiörivillä ei ole sarjaa. */
  series?: ScanSeries;
  hits: Hit[];
  from: number;
  to: number;
};
export type Band = { id: string; label: string; area: number; y0: number; y1: number; rows: number; nodes: number; series: number };
export type MaastoPoint = { node: MapNode; x: number; y: number; row: number; area: number; sub: string };
export type Maasto = { rows: MaastoRow[]; subs: Band[]; areas: Band[]; points: MaastoPoint[]; rowH: number; dropped: number };

const NODE_GAP = 8; // vuotta: saman rivin ilmiöiden vähimmäisväli
const MAX_TRACKS = 8;

export function buildMaasto(nodes: MapNode[], series: ScanSeries[]): Maasto {
  const inRange = nodes.filter((n) => n.year >= ATLAS_START && n.year <= ATLAS_END);
  const own = uniqueOnly(series);
  const bySub = new Map<string, ScanSeries[]>();
  let dropped = 0;
  for (const s of own) {
    const sub = subthemeOfSeries(s);
    if (!sub) { dropped++; continue; }
    bySub.set(sub.id, [...(bySub.get(sub.id) ?? []), s]);
  }

  type Draft = Omit<MaastoRow, "y" | "index"> & { slot: number };
  const drafts: Draft[] = [];
  const placed: { node: MapNode; row: number; sub: Subtheme }[] = [];
  const subSlots: { sub: Subtheme; a: number; b: number; nodes: number; series: number; rows: number }[] = [];
  let slot = 0;
  SUBTHEMES.forEach((sub, i) => {
    const prev = SUBTHEMES[i - 1];
    if (prev) slot += prev.area === sub.area ? 1 : 3;
    const a = slot;
    const first = drafts.length;
    const mine = inRange.filter((n) => subthemeOfNode(n).id === sub.id).sort((x, y) => x.year - y.year || x.id.localeCompare(y.id));
    const ends: number[] = [];
    for (const n of mine) {
      let t = ends.findIndex((end) => n.year - end >= NODE_GAP);
      if (t < 0) t = ends.length < MAX_TRACKS ? ends.length : ends.indexOf(Math.min(...ends));
      if (t === ends.length) drafts.push({ area: sub.area, sub: sub.id, hits: [], from: n.year, to: n.year, slot: slot++ });
      ends[t] = n.year;
      placed.push({ node: n, row: first + t, sub });
    }
    const list = (bySub.get(sub.id) ?? []).slice().sort((x, y) => x.y0 - y.y0 || x.t.localeCompare(y.t, "fi"));
    for (const s of list) {
      const hits: Hit[] = [];
      let from = Infinity, to = -Infinity;
      for (let i2 = 0; i2 < s.f.length; i2++) {
        const year = s.y0 + i2;
        const c = cellOf(s, year);
        if (c === null) continue;
        from = Math.min(from, year); to = Math.max(to, year);
        if (c > 0) hits.push({ year, w: weight(c) });
      }
      drafts.push({ area: sub.area, sub: sub.id, series: s, hits, from, to, slot: slot++ });
    }
    if (drafts.length === first) slot++; // tyhjäkin alateema saa paikkansa
    subSlots.push({ sub, a, b: slot, nodes: mine.length, series: list.length, rows: drafts.length - first });
  });

  const rowH = (MAASTO_H - MAASTO_TOP - MAASTO_BOTTOM) / slot;
  const yOf = (s: number) => MAASTO_TOP + s * rowH;
  const rows: MaastoRow[] = drafts.map(({ slot: s, ...r }, index) => ({ ...r, index, y: yOf(s + 0.5) }));
  const subs: Band[] = subSlots.map((b) => ({ id: b.sub.id, label: b.sub.label, area: b.sub.area, y0: yOf(b.a), y1: yOf(b.b), rows: b.rows, nodes: b.nodes, series: b.series }));
  const areas: Band[] = LANES.map((l, area) => {
    const mine = subs.filter((s) => s.area === area);
    return {
      id: l.key, label: l.label, area,
      y0: Math.min(...mine.map((s) => s.y0)), y1: Math.max(...mine.map((s) => s.y1)),
      rows: mine.reduce((n, s) => n + s.rows, 0), nodes: mine.reduce((n, s) => n + s.nodes, 0), series: mine.reduce((n, s) => n + s.series, 0),
    };
  });
  const points: MaastoPoint[] = placed.map((p) => ({ node: p.node, x: atlasX(p.node.year), y: rows[p.row]?.y ?? 0, row: p.row, area: p.sub.area, sub: p.sub.id }));
  return { rows, subs, areas, points, rowH, dropped };
}

export type MaastoCluster = { id: string; points: MaastoPoint[]; x: number; y: number; area: number; scenario: boolean; decision: boolean };
/**
 * Ryppäät: loitolla lähekkäiset ilmiöt sulautuvat yhdeksi pisteeksi. Ruudukko on kartan omissa
 * koordinaateissa ja puolittuu aina, kun mittakaava kaksinkertaistuu, joten ryppäät eivät muutu siirrettäessä.
 * Eri alueiden ilmiöt eivätkä skenaariot ja historia sulaudu koskaan toisiinsa.
 */
export function maastoClusters(points: MaastoPoint[], k: number): MaastoCluster[] {
  const cell = 72 / 2 ** Math.floor(Math.log2(Math.max(1, k)));
  const groups = new Map<string, MaastoPoint[]>();
  for (const p of points) {
    const id = levelOf(k) === "rivit" ? p.node.id : `${p.area}|${isScenario(p.node)}|${Math.floor(p.x / cell)}|${Math.floor(p.y / cell)}`;
    groups.set(id, [...(groups.get(id) ?? []), p]);
  }
  return [...groups].map(([id, ps]) => ({
    id, points: ps,
    x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
    y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
    area: ps[0]?.area ?? 0,
    scenario: ps.every((p) => isScenario(p.node)),
    decision: ps.length === 1 && ps.every((p) => isDecision(p.node)),
  }));
}

/** Lähin rivi kartan y-koordinaatille, jos osoitin on rivin korkeudella. */
export function rowAt(m: Maasto, y: number): MaastoRow | null {
  let best: MaastoRow | null = null;
  for (const r of m.rows) if (!best || Math.abs(r.y - y) < Math.abs(best.y - y)) best = r;
  return best && Math.abs(best.y - y) <= m.rowH / 2 ? best : null;
}

/** Mittakaava ja keskikohta, jolla pystysuora kaistale (alue tai alateema) täyttää kartan korkeuden. */
export function fitBand(band: Pick<Band, "y0" | "y1">, pad = 0.82) {
  const k = Math.min(MAX_K, Math.max(1, (MAASTO_H * pad) / Math.max(1, band.y1 - band.y0)));
  return { k, cy: (band.y0 + band.y1) / 2 };
}
