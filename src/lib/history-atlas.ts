import { laneOf, type MapNode } from "./system-map";

export const ATLAS_START = 1850;
export const ATLAS_END = 2050;
export const HISTORY_END = 2026;
export const ATLAS_W = 1200;
export const ATLAS_H = 540;
export const atlasX = (year: number) =>
  40 + ((year - ATLAS_START) / (ATLAS_END - ATLAS_START)) * 1120;
export const atlasYear = (x: number) => ATLAS_START + ((x - 40) / 1120) * 200;
export const isScenario = (n: MapNode) => n.type === "tulevaisuusskenaario" || n.year > HISTORY_END;
export const isDecision = (n: MapNode) => ["uudistus", "instituutio"].includes(n.type);
export type AtlasFilter = "all" | "decisions" | "measured" | "scenarios";
export function filterAtlas(
  nodes: MapNode[],
  filter: AtlasFilter,
  measuredIds: Set<string>,
  hidden: Set<number>,
) {
  return nodes.filter(
    (n) =>
      n.year >= ATLAS_START &&
      n.year <= ATLAS_END &&
      !hidden.has(laneOf(n.domains)) &&
      (filter === "all" ||
        (filter === "decisions" && isDecision(n) && !isScenario(n)) ||
        (filter === "measured" && measuredIds.has(n.id) && !isScenario(n)) ||
        (filter === "scenarios" && isScenario(n))),
  );
}

/** Fixed positions: selection and zoom never rearrange the underlying nodes. */
export function atlasPositions(nodes: MapNode[]) {
  const positions = new Map<string, { x: number; y: number; lane: number }>();
  const rows = new Map<number, number[]>();
  for (const n of [...nodes].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))) {
    const lane = laneOf(n.domains);
    const ends = rows.get(lane) ?? Array<number>(9).fill(-Infinity);
    const x = atlasX(n.year);
    let row = ends.findIndex((end) => x - end > 12);
    if (row < 0) row = ends.indexOf(Math.min(...ends));
    ends[row] = x;
    rows.set(lane, ends);
    const offset = [4, 3, 5, 2, 6, 1, 7, 0, 8][row] ?? 4;
    positions.set(n.id, { x, y: 68 + lane * 88 + offset * 7, lane });
  }
  return positions;
}

export type AtlasCluster = {
  id: string;
  nodes: MapNode[];
  x: number;
  y: number;
  lane: number;
  scenario: boolean;
  start: number;
  end: number;
};
/** Density describes recorded coverage only. Scenario and historical nodes never merge. */
export function atlasClusters(
  nodes: MapNode[],
  scale: number,
  positions: ReturnType<typeof atlasPositions>,
) {
  const bin = scale < 1.8 ? 20 : scale < 3.5 ? 5 : 0;
  const groups = new Map<string, MapNode[]>();
  for (const n of nodes) {
    const lane = laneOf(n.domains);
    const id = bin ? `${lane}-${Math.floor((n.year - ATLAS_START) / bin)}-${isScenario(n)}` : n.id;
    const group = groups.get(id) ?? [];
    group.push(n);
    groups.set(id, group);
  }
  return [...groups].map(([id, members]): AtlasCluster => {
    const points = members.flatMap((n) => {
      const p = positions.get(n.id);
      return p ? [p] : [];
    });
    return {
      id,
      nodes: members,
      x: points.reduce((s, p) => s + p.x, 0) / Math.max(1, points.length),
      y: points.reduce((s, p) => s + p.y, 0) / Math.max(1, points.length),
      lane: laneOf(members[0]?.domains ?? []),
      scenario: members.every(isScenario),
      start: Math.min(...members.map((n) => n.year)),
      end: Math.max(...members.map((n) => n.year)),
    };
  });
}

export const EPOCHS = [
  {
    id: "perusta",
    start: 1850,
    end: 1905,
    title: "Kansalaisyhteiskunnan juuret",
    question: "Miten ihmiset alkoivat järjestäytyä?",
    interpretation:
      "Seurat, osuustoiminta ja teollistuminen ovat tämän jakson tarkastelukulma. Ne eivät muodostaneet yhtä päätöstä tai yhtenäistä kehityspolkua.",
  },
  {
    id: "valtio",
    start: 1906,
    end: 1939,
    title: "Oma valtio, oma maa",
    question: "Mille yhteinen järjestys rakentui?",
    interpretation:
      "Äänioikeus, itsenäistyminen ja maareformit muuttivat osallistumisen ja omistamisen ehtoja. Konfliktit ja uudistukset kuuluvat samaan aikakauteen, eivät automaattisesti samaan syyketjuun.",
  },
  {
    id: "rakennus",
    start: 1940,
    end: 1959,
    title: "Jälleenrakennuksen valinnat",
    question: "Mitä rakennettiin kriisin jälkeen?",
    interpretation:
      "Asuttaminen, sotakorvaukset ja valtion teollisuus tarjoavat rinnakkaisia näkökulmia siihen, miten sodan jälkeistä yhteiskuntaa rakennettiin.",
  },
  {
    id: "hyvinvointi",
    start: 1960,
    end: 1984,
    title: "Suuri muutto, uudet turvat",
    question: "Miten maaseudun Suomi muuttui?",
    interpretation:
      "Kaupungistuminen sekä koulutuksen, terveydenhuollon ja eläketurvan uudistukset limittyivät. Niiden pitkäaikaiset yhteydet vaativat erillistä näyttöä.",
  },
  {
    id: "avautuminen",
    start: 1985,
    end: 2007,
    title: "Avautuminen ja lama",
    question: "Mitä talouden uusi suunta jätti jälkeensä?",
    interpretation:
      "Rahoitusmarkkinoiden vapautuminen, lama, EU-jäsenyys ja teknologiavetoinen kasvu ovat tämän aikakauden kiintopisteitä. Kaikkia muutoksia ei voi palauttaa yhteen ratkaisuun.",
  },
  {
    id: "nykyisyys",
    start: 2008,
    end: HISTORY_END,
    title: "Kasvun ja väestön uudet ehdot",
    question: "Mitkä vanhat rakenteet kohtaavat uusia paineita?",
    interpretation:
      "Finanssikriisin jälkeinen talous, ikääntyminen ja uudistukset avaavat näkymän nykyisyyteen. Aineiston viimeinen havaintovuosi vaihtelee mittareittain.",
  },
] as const;
export type Epoch = (typeof EPOCHS)[number];
export const epochNodes = (nodes: MapNode[], epoch: Epoch) =>
  nodes.filter((n) => n.year >= epoch.start && n.year <= epoch.end && !isScenario(n));

/** An editorial reading selection, not a measured ranking of societal impact. */
export function epochLandmarks(nodes: MapNode[], epoch: Epoch) {
  return epochNodes(nodes, epoch)
    .sort(
      (a, b) =>
        b.importance - a.importance ||
        Number(isDecision(b)) - Number(isDecision(a)) ||
        a.year - b.year,
    )
    .slice(0, 6)
    .sort((a, b) => a.year - b.year);
}

/** Screen-space label packing; full names remain available in the selection panel. */
export function atlasLabels(
  clusters: AtlasCluster[],
  view: { x: number; y: number; k: number },
  selected: string | null,
) {
  const placed: { x: number; y: number; w: number; h: number }[] = [];
  const labels: { id: string; title: string; x: number; y: number }[] = [];
  const candidates = clusters
    .filter((c) => c.nodes.length === 1)
    .sort(
      (a, b) =>
        Number(b.nodes[0]?.id === selected) - Number(a.nodes[0]?.id === selected) ||
        (b.nodes[0]?.importance ?? 0) - (a.nodes[0]?.importance ?? 0),
    );
  for (const c of candidates) {
    const n = c.nodes[0];
    if (!n || (view.k < 3.5 && n.id !== selected && n.importance < 5)) continue;
    const x = c.x * view.k + view.x,
      y = c.y * view.k + view.y - 13;
    const title = n.title.length > 36 ? `${n.title.slice(0, 34)}…` : n.title;
    const w = title.length * 6.5;
    const rect = { x: x - w / 2, y: y - 12, w, h: 18 };
    if (rect.x < 8 || rect.x + w > ATLAS_W - 8 || rect.y < 40 || y > ATLAS_H - 25) continue;
    if (
      placed.some(
        (r) =>
          rect.x < r.x + r.w + 6 &&
          rect.x + w + 6 > r.x &&
          rect.y < r.y + r.h + 4 &&
          rect.y + rect.h + 4 > r.y,
      )
    )
      continue;
    placed.push(rect);
    labels.push({ id: n.id, title, x, y });
  }
  return labels;
}
