import { describe, expect, it } from "vitest";
import raw from "@/data/murros-data.json";
import { ABILITIES, ERAS, ERA_END, ERA_NODES, ERA_START, EXAMPLE, PROGRAMMES, settle } from "./voimavarat";

describe("voimavarat", () => {
  it("kolmen yrityksen 9 000 euron kaupat kuittautuvat ilman ulkoista rahaa", () => {
    const r = settle(EXAMPLE);
    expect(r.gross).toBe(9000);
    expect(r.external).toBe(0);
    expect(r.positions.map((p) => p.balance)).toEqual([0, 0, 0]);
  });
  it("avoin ketju tarvitsee rahaa nettovelan verran", () => {
    const r = settle([{ from: "A", to: "B", amount: 3000 }, { from: "B", to: "C", amount: 2000 }]);
    expect(r.gross).toBe(5000);
    expect(r.external).toBe(3000);
  });
  it("aikakaudet kattavat vuodet 1850–2050 aukotta ja vain viimeinen on tulevaisuutta", () => {
    expect(ERAS[0].from).toBe(ERA_START);
    expect(ERAS.at(-1)?.to).toBe(ERA_END);
    ERAS.slice(1).forEach((e, i) => expect(e.from).toBe(ERAS[i]?.to));
    expect(ERAS.map((e) => e.future)).toEqual([false, false, false, false, true]);
  });
  it("kartan ilmiöt löytyvät aineistosta ja ohjelmat viittaavat olemassa oleviin kykyihin", () => {
    const ids = new Set((raw as unknown as { nodes: { id: string }[] }).nodes.map((n) => n.id));
    for (const id of ERA_NODES) expect(ids.has(id), id).toBe(true);
    const abilities = new Set(ABILITIES.map((a) => a.id));
    expect(PROGRAMMES).toHaveLength(5);
    for (const p of PROGRAMMES) expect(abilities.has(p.ability), p.name).toBe(true);
  });
});
