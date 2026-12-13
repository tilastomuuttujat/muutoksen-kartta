import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import summary from "../data/maasto-v05-yhteenveto.json";

// docs/tilastomaasto-v05.md: säännöt ja tulososion luvut.
type Metric = { median: number | null; n: number };
type Tile = { start: number; end: number; metrics: Metric[] };
type Group = { id: string; tiles: Tile[] };
type Row = {
  id: string;
  key: string;
  theme: string;
  domain: string;
  q: string;
  hl: string;
  sk: boolean;
  ord: number;
  cells: Record<string, (number | string | null)[]>;
};
const D = JSON.parse(
  gunzipSync(readFileSync(resolve(process.cwd(), "public/maasto-v05/dataset.bin"))).toString(
    "utf8",
  ),
) as {
  rows: Row[];
  selected: string[];
  l0: Group[];
  v05: { eras: [number, number][]; variants: Record<string, { l0: Group[]; l1: Group[] }> };
};

describe("tilastomaasto v0.5", () => {
  it("kaikki sarjat -tila toistaa v0.4:n ruudut", () => {
    const v = D.v05.variants["kaikki|kaikki"]!.l0;
    D.l0.forEach((g, i) =>
      expect(v[i]!.tiles.map((t) => t.metrics)).toEqual(g.tiles.map((t) => t.metrics)),
    );
  });

  it("vakiojoukon ruudut eivät ylitä aikakauden rajaa", () => {
    const eras = D.v05.eras;
    for (const key of ["kaikki|vakio", "ab|vakio", "skanneri|vakio"]) {
      for (const g of [...D.v05.variants[key]!.l0, ...D.v05.variants[key]!.l1]) {
        for (const t of g.tiles) {
          expect(eras.some(([a, b]) => a <= t.start && t.end <= b)).toBe(true);
        }
      }
    }
  });

  it("laatuluokat ja suodattimet vastaavat tekstiä", () => {
    expect(summary.valitut_sarjat).toBe(1029);
    expect(summary.laatuluokat).toEqual({ "-": 154, A: 741, B: 27, C: 82, D: 25 });
    expect(summary.suodattimet).toEqual({ kaikki: 1029, ab: 768, skanneri: 369 });
    expect(
      (summary.ilman_luokitusta_lahteittain as Record<string, number>)["turso-export"],
    ).toBeUndefined();
    expect(summary.luokan_lahde).toEqual({ "-": 154, auditointi: 494, vivid: 381 });
    const sel = new Set(D.selected);
    const rows = D.rows.filter((r) => sel.has(r.id));
    expect(rows.filter((r) => r.sk).length).toBe(369);
    expect(rows.every((r) => !r.sk || (r.q === "A" && r.hl === "havainto"))).toBe(true);
  });

  it("vakiojoukot ja kokoonpanovaikutus vastaavat tekstiä", () => {
    expect(summary.vakiojoukot["1850-1913"]["1"]).toBe(22);
    expect(summary.vakiojoukot["1990-2025"]["1"]).toBe(347);
    const e = summary.kokoonpanovaikutus_l0_trendipoikkeama["Instituutiot ja osaaminen"];
    expect([e.keskim_itseisero, e.suurin_itseisero]).toEqual([0.248512, 1.971977]);
    expect(summary.l0_ruudut_trendipoikkeama_n).toEqual({
      "0-2": 7,
      "3-4": 12,
      "5-9": 23,
      "10+": 102,
    });
  });

  it("järjestys on teemoittain permutaatio", () => {
    const byTheme = new Map<string, number[]>();
    for (const r of D.rows) {
      const k = r.domain + "|" + r.theme;
      byTheme.set(k, [...(byTheme.get(k) ?? []), r.ord]);
    }
    for (const ords of byTheme.values()) {
      expect([...ords].sort((a, b) => a - b)).toEqual(ords.map((_, i) => i));
    }
    expect(summary.jarjestys.klusteroituja_riveja).toBe(724);
  });
});
