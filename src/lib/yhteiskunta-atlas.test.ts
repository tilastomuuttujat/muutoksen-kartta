import { describe, expect, it } from "vitest";
import { LANE_ORDER, ALL } from "./microscope";
import { LANES, type MapNode } from "./system-map";
import { COHORTS, CONTINENTS, SCAN_LANE, coreSample, levelOf, lifeStages, quakeRows } from "./yhteiskunta-atlas";

const node = (id: string, year: number, type = "ilmiö"): MapNode =>
  ({ id, title: id, year, type, importance: 3, domains: ["talous"] }) as unknown as MapNode;

describe("yhteiskunta-atlas", () => {
  it("taso vaihtuu samoilla rajoilla kuin kasautumat", () => {
    expect(levelOf(1)).toBe("aikakaudet");
    expect(levelOf(1.8)).toBe("elamanalueet");
    expect(levelOf(3.5)).toBe("ilmiot");
  });
  it("jokainen nimetty tilastoalue kuuluu yhdelle kaistalle, luokittelemattomat eivät millekään", () => {
    expect(SCAN_LANE["Muut"]).toBeUndefined();
    for (const l of LANE_ORDER.filter((x) => x !== "Muut")) {
      expect(SCAN_LANE[l]).toBeGreaterThanOrEqual(0);
      expect(SCAN_LANE[l]).toBeLessThan(LANES.length);
    }
  });
  it("aikakaudet kattavat 1850–2050 aukoitta ja tulevaisuus on erillään", () => {
    expect(CONTINENTS[0]?.start).toBe(1850);
    expect(CONTINENTS.at(-1)?.end).toBe(2050);
    CONTINENTS.slice(1).forEach((c, i) => expect(c.start).toBe((CONTINENTS[i]?.end ?? 0) + 1));
    expect(CONTINENTS.filter((c) => c.future).map((c) => c.start)).toEqual([2027]);
  });
  it("järistystiheys on välillä 0–1 ja nolla, jos sarjoja on alle kolme", () => {
    const rows = quakeRows(ALL);
    expect(rows).toHaveLength(LANES.length);
    for (const r of rows) for (const y of r) {
      expect(y.density).toBeGreaterThanOrEqual(0);
      expect(y.density).toBeLessThanOrEqual(1);
      if (y.n < 3) expect(y.density).toBe(0);
    }
  });
  it("elämänvaiheet: vuonna 1947 syntynyt täyttää 65 vuonna 2012", () => {
    const stages = lifeStages(1947);
    expect(stages.find((s) => s.label === "Eläkeikä")?.start).toBe(2012);
    expect(stages.find((s) => s.label === "Työikä")).toMatchObject({ start: 1982, end: 2011 });
    expect(lifeStages(COHORTS[4].born).at(-1)?.end).toBe(2050);
  });
  it("aikakaira ei sekoita skenaarioita historiaan", () => {
    const nodes = [node("a", 1991), node("b", 1993), node("c", 1999), node("s", 1992, "tulevaisuusskenaario")];
    const past = coreSample(nodes, ALL, 1991)[0];
    expect(past?.nodes.map((n) => n.id)).toEqual(["a", "b"]);
    expect(coreSample([node("f", 2040)], ALL, 2040)[0]?.nodes.map((n) => n.id)).toEqual(["f"]);
    expect(coreSample([node("f", 2040)], ALL, 2040)[0]?.hits).toEqual([]);
  });
});
