import { describe, expect, it } from "vitest";
import raw from "@/data/murros-data.json";
import { DECISIONS, lag, pos, START, END } from "./paatokset";

const ids = new Set((raw as unknown as { nodes: { id: string }[] }).nodes.map((n) => n.id));

describe("päätöksen pitkä kaari", () => {
  it("has eight decisions, each starting with a decision and ending in a lock", () => {
    expect(DECISIONS).toHaveLength(8);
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
});
