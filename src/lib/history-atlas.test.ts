import { describe, expect, it } from "vitest";
import { loadMurrosData } from "./murros-data";
import {
  ATLAS_START,
  ATLAS_END,
  HISTORY_END,
  EPOCHS,
  atlasPositions,
  atlasClusters,
  atlasX,
  atlasYear,
  epochNodes,
  filterAtlas,
  isScenario,
} from "./history-atlas";

const data = loadMurrosData();
const nodes = filterAtlas(data.nodes, "all", new Set(), new Set());
const positions = atlasPositions(nodes);
describe("yhteiskuntakartan rajat ja kattavuus", () => {
  it("kattaa käyttäjän pyytämät vuodet 1850–2050", () => {
    expect(ATLAS_START).toBe(1850);
    expect(ATLAS_END).toBe(2050);
    expect(atlasYear(atlasX(1850))).toBe(1850);
    expect(atlasYear(atlasX(2050))).toBe(2050);
    expect(nodes.every((n) => n.year >= 1850 && n.year <= 2050)).toBe(true);
  });
  it("säilyttää jokaisen pisteen kaikilla lähennystasoilla", () => {
    for (const k of [1, 2, 4, 8]) {
      const clusters = atlasClusters(nodes, k, positions);
      expect(clusters.flatMap((c) => c.nodes.map((n) => n.id)).sort()).toEqual(
        nodes.map((n) => n.id).sort(),
      );
    }
    expect(atlasClusters(nodes, 1, positions).length).toBeLessThan(
      atlasClusters(nodes, 4, positions).length,
    );
  });
  it("ei yhdistä skenaarioita historiapisteisiin", () => {
    expect(nodes.some(isScenario)).toBe(true);
    for (const c of atlasClusters(nodes, 1, positions))
      expect(c.nodes.every((n) => isScenario(n) === c.scenario)).toBe(true);
  });
  it("ei esitä tulevaisuutta historiallisena aikakautena", () => {
    expect(HISTORY_END).toBe(2026);
    expect(EPOCHS.at(-1)?.end).toBe(2026);
    const historical = nodes.filter((n) => !isScenario(n));
    const assigned = EPOCHS.flatMap((e) => epochNodes(nodes, e));
    expect(assigned.map((n) => n.id).sort()).toEqual(historical.map((n) => n.id).sort());
  });
  it("mitattujen ilmiöiden rajaus käyttää vain nimenomaisia mittarilinkkejä", () => {
    const ids = new Set(["1990-luvun-lama"]);
    expect(filterAtlas(nodes, "measured", ids, new Set()).map((n) => n.id)).toEqual([
      "1990-luvun-lama",
    ]);
    expect(filterAtlas(nodes, "measured", new Set(), new Set())).toEqual([]);
  });
});
