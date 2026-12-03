import { describe, expect, it } from "vitest";
import raw from "@/data/murros-data.json";
import { DECISIONS, FACTS, lag, lagRange, pos, stagger, START, END } from "./paatokset";

const ids = new Set((raw as unknown as { nodes: { id: string }[] }).nodes.map((n) => n.id));

describe("päätöksen pitkä kaari", () => {
  it("has nine decisions, each starting with a decision and ending in a lock", () => {
    expect(DECISIONS).toHaveLength(9);
    for (const d of DECISIONS) {
      expect(d.phases[0]?.kind).toBe("paatos");
      expect(d.phases.at(-1)?.kind).toBe("lukko");
      expect(lag(d)).toBeGreaterThan(0);
    }
  });
  it("every linked map node exists in the dataset", () => {
    for (const d of DECISIONS) for (const p of d.phases) if (p.node) expect(ids.has(p.node), p.node).toBe(true);
  });
  it("phases run forward in time inside the timeline", () => {
    for (const d of DECISIONS) {
      const ys = d.phases.map((p) => p.year);
      expect([...ys].sort((a, b) => a - b)).toEqual(ys);
      expect(Math.min(...ys)).toBeGreaterThanOrEqual(START);
      expect(Math.max(...ys)).toBeLessThanOrEqual(END);
    }
    expect([pos(START), pos(END)]).toEqual([0, 1]);
  });
  it("lag range quoted in the intro", () => {
    expect(lagRange()).toEqual({ min: 8, max: 157, median: 53 });
  });
  it("every arc has evidence, and untested ones say so", () => {
    for (const d of DECISIONS) expect(d.evidence.length, d.id).toBeGreaterThan(0);
    expect(DECISIONS.filter((d) => d.evidence.every((e) => e.status === "ei-testattu")).map((d) => d.id)).toEqual(["teollisuus", "jarjestot"]);
  });
  it("evidence numbers match the data", () => {
    expect(FACTS.tertiary["FI"]).toMatchObject({ level: 39.67, trend: -0.33 });
    expect(FACTS.assets["FI"]!.level).toBeCloseTo(127.92, 2);
    expect(FACTS.oldRegions["FI"]!.level).toBeCloseTo(38.48, 2);
    expect(FACTS.debt).toEqual({ rise: 15.93, predicted: 20.875, rank: 3, of: 19 });
    expect(FACTS.queues).toEqual({ year: 2025, low: 9.7, high: 4.6 });
    expect(FACTS.childcare.gap).toBeCloseTo(-16.4, 1);
    expect(FACTS.childcare).toMatchObject({ years: [2023, 2025], r5Wrong: true, r6Hit: false });
    const elake = DECISIONS.find((d) => d.id === "elake")!;
    expect(elake.evidence[0]!.text).toContain("72 %");
    expect(elake.unforeseen).toContain("kypsyminen");
  });
  it("close points are staggered", () => {
    expect(stagger([1972, 1978, 1980])).toEqual([0, -1, 0]);
    expect(stagger([1990, 1991, 1992, 1993])).toEqual([0, -1, 0, 1]);
  });
});
