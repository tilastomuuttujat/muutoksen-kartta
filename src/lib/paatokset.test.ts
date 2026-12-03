import { describe, expect, it } from "vitest";
import raw from "@/data/murros-data.json";
import { DECISIONS, FACTS, LOCKS, lag, lagRange, lockChart, lockMarker, lockText, pos, stagger, START, END } from "./paatokset";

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

describe("Lukkojen ajoitus taaksepäin (docs/lukot.md)", () => {
  it("tulokset vastaavat kirjattua taulukkoa", () => {
    const pick = (id: string) => { const l = LOCKS[id]!; return [l.status, l.lockStart ?? null, l.runLength ?? null, l.placeboMax ?? null, l.exceptional ?? null, l.depth ?? null]; };
    expect(pick("maa")).toEqual(["lukko", 1967, 58, 3, true, "syvenee"]);
    expect(pick("elake")).toEqual(["lukko", 2011, 14, 10, true, "syvenee"]);
    expect(pick("perhe")).toEqual(["lukko jo mittauksen alussa", 2005, 21, 18, true, "pysyy"]);
    expect(pick("koulutus")).toEqual(["lukko", 2012, 14, 26, false, "syvenee"]);
    expect(pick("terveys")).toEqual(["lukko jo mittauksen alussa", 2009, 17, 3, true, "syvenee"]);
    expect(pick("asuminen")).toEqual(["ei vinoumaa", null, 0, 22, false, null]);
    expect(pick("rahoitus")).toEqual(["ei vinoumaa", null, 0, 31, false, null]);
    expect(LOCKS["teollisuus"]!.status).toBe("ei testattu");
    expect(LOCKS["jarjestot"]!.status).toBe("ei testattu");
  });
  it("järjestys päätökseen ei ole arvioitavissa yhdessäkään sarjassa", () => {
    expect(Object.values(LOCKS).filter((l) => l.order).every((l) => l.order === "ei arvioitavissa")).toBe(true);
  });
  it("jokaisella kaarella on laskettu tulos ja merkki vain lukolle", () => {
    for (const d of DECISIONS) expect(lockText(d.id).headline.length).toBeGreaterThan(10);
    expect(DECISIONS.filter((d) => lockMarker(d.id)).map((d) => d.id).sort()).toEqual(["elake", "koulutus", "maa", "perhe", "terveys"]);
    expect(lockMarker("terveys")).toEqual({ year: 2009, atStart: true });
    expect(lockText("maa").lines.at(-1)).toContain("23 vuotta aiemmaksi");
    expect(lockText("elake").lines.at(-1)).toContain("21 vuotta myöhemmäksi");
  });
  it("kuvaajan käytävä on naapurien pienin–suurin", () => {
    const c = lockChart("maa")!;
    expect(c.rows[0]).toMatchObject({ year: 1960, fi: 55.58, lo: 48.7, hi: 73.96 });
    expect(c.rows.filter((r) => r.year >= 1967).every((r) => r.fi < r.lo)).toBe(true);
  });
});
