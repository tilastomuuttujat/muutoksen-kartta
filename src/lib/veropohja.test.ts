import { describe, expect, it } from "vitest";
import raw from "@/data/murros-data.json";
import { ABILITIES } from "./voimavarat";
import {
  ABILITY_QUESTIONS, DECILES, ERAS, ERA_END, ERA_NODES, ERA_START, FUNCTIONS, HYPOTHETICAL, INCOME_TAX, STRUCTURE, TAX_2024, WEALTH_GROUPS,
  bottomHalf, change, others, ratio, top10, workAndConsumption,
} from "./veropohja";

describe("veropohja", () => {
  it("vero-osuuden suhde varallisuusosuuteen: 26/52 = 0,5, 52/52 = 1, 65/52 = 1,25", () => {
    expect(HYPOTHETICAL.taxes.map((t) => ratio(t, HYPOTHETICAL.wealth))).toEqual([0.5, 1, 1.25]);
  });
  it("varakkain kymmenys 36,7 → 51,8 % (+15,1) ja vähävaraisin puolikas 4,2 % vuonna 2023", () => {
    expect(change(DECILES.at(-1)!)).toBe(15.1);
    expect(bottomHalf("y2023")).toBe(4.2);
    expect(bottomHalf("y1987")).toBe(9.6);
    expect(DECILES.slice(0, 9).filter((d) => change(d) < 0)).toHaveLength(8);
    for (const k of ["y1987", "y2023"] as const) expect(Math.abs(DECILES.reduce((s, d) => s + d[k], 0) - 100)).toBeLessThan(0.2);
    expect(WEALTH_GROUPS.reduce((s, g) => s + g.share, 0)).toBeCloseTo(100, 5);
    expect(WEALTH_GROUPS[2].share).toBe(bottomHalf("y2023"));
  });
  it("suurituloisin kymmenys: 31 % tuloista, 44,4 % tuloveroista (16,9 / 38,1 mrd.)", () => {
    const top = INCOME_TAX[2];
    expect(Math.round((TAX_2024.top10 / TAX_2024.total) * 1000) / 10).toBe(top.tax);
    expect(ratio(top.tax, top.income)).toBe(1.43);
    expect(top.tax).toBe(top10("Tuloverot", "suurituloisin"));
    expect(top.income).toBe(top10("Veronalaiset tulot", "suurituloisin"));
    expect(TAX_2024.earned + TAX_2024.capital).toBeCloseTo(TAX_2024.total, 5);
    for (const k of ["income", "tax"] as const) expect(INCOME_TAX.reduce((s, g) => s + g[k], 0)).toBeCloseTo(100, 5);
  });
  it("työ ja kulutus ovat 82,2 % Suomen verokertymästä, ja pääoman osuus on EU:ta pienempi", () => {
    expect(workAndConsumption("fi")).toBe(82.2);
    expect(workAndConsumption("eu")).toBe(78.3);
    expect(FUNCTIONS[2].fi).toBeLessThan(FUNCTIONS[2].eu);
  });
  it("verolajien osuudet eivät ylitä sataa ja sosiaaliturvamaksut kasvoivat 6,8 → 27,9 %", () => {
    for (const s of STRUCTURE) { expect(others(s.shares)).toBeGreaterThanOrEqual(0); expect(others(s.shares)).toBeLessThan(6); }
    expect([STRUCTURE[0]!.shares[2], STRUCTURE[2]!.shares[2]]).toEqual([6.8, 27.9]);
  });
  it("aikakaudet kattavat 1850–2050 aukotta, kartan ilmiöt löytyvät ja kyvyt ovat samat kuin Voimavarat-sivulla", () => {
    expect(ERAS[0].from).toBe(ERA_START);
    expect(ERAS.at(-1)?.to).toBe(ERA_END);
    ERAS.slice(1).forEach((e, i) => expect(e.from).toBe(ERAS[i]?.to));
    expect(ERAS.filter((e) => e.future)).toHaveLength(1);
    const nodes = new Map((raw as unknown as { nodes: { id: string; problem?: string; mechanism?: string; long_effect?: string }[] }).nodes.map((n) => [n.id, n]));
    for (const id of ERA_NODES) { const n = nodes.get(id); expect(n?.problem && n.mechanism && n.long_effect, id).toBeTruthy(); }
    expect(ABILITY_QUESTIONS.map((a) => a.id)).toEqual(ABILITIES.map((a) => a.id));
  });
});
