import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
// @ts-expect-error JavaScript-moduuli ilman tyyppejä
import { buildEngine } from "../../scripts/maasto-tutkiva/build-engine.mjs";
import { loadScript } from "./maasto-tutkiva-loader";

// Tilastomaaston tutkivat näkymät v0.6–v1.0 (public/maasto-v06 … v10).
// Säännöt ja luvut: docs/tilastomaasto-tutkivat-korjaukset.md.

describe("tutkivien näkymien omat testit", () => {
  for (const v of ["06", "07", "08", "09", "10"]) {
    it(`public/maasto-v${v}/test.cjs läpäisee`, () => {
      expect(() => loadScript(`public/maasto-v${v}/test.cjs`)).not.toThrow();
    });
  }
});

describe("engine.js on generoitu ytimistä", () => {
  it("vastaa build-engine.mjs:n tulosta", () => {
    expect(readFileSync(resolve(process.cwd(), "public/maasto-v09/engine.js"), "utf8")).toBe(
      buildEngine(),
    );
  });
});

const C6 = loadScript("public/maasto-v06/core.js");
const C7 = loadScript("public/maasto-v07/core.js");
const C8 = loadScript("public/maasto-v08/core.js");

describe("vertailutasot synteettisellä aineistolla", () => {
  it("teemakoostumus tunnistaa yhden teeman joukon", () => {
    const c = [0, 1, 2].map((i) => ({ s: { r: { theme: i < 2 ? "Rikos" : "Työ" } } }));
    const k = C6.composition(c);
    expect([k.top.theme, k.top.count, k.dominated]).toEqual(["Rikos", 2, true]);
  });

  it("tavalliset jaksot ohittavat kriisit ja versus merkitsee poikkeaman", () => {
    // Satunnaiskulku: tavallisten jaksojen jakauma syntyy ilman kriisiä.
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
    const rows = Array.from({ length: 40 }, () => {
      const cells: Record<number, unknown[]> = {};
      let v = 100;
      for (let y = 1900; y <= 2025; y++) {
        v *= 1 + rnd() * 0.08;
        cells[y] = [y, v, null, null, null, null, null, null, "ok"];
      }
      return C6.series({ cells, q: "A", sk: true, theme: "T" });
    });
    const e = C6.EPISODES.find((x: { id: string }) => x.id === "2009");
    const o = C6.ordinary(rows, e, "fixed", 5);
    expect(o.windows).toBeGreaterThanOrEqual(5);
    for (const k of ["palasi", "jalki", "syveni", "ylitti"]) {
      expect(o.ranges[k].lo).toBeLessThanOrEqual(o.ranges[k].hi);
    }
    const fake = { n: 10, counts: { palasi: 10, jalki: 0, syveni: 0, ylitti: 0 } };
    expect(C6.versus(fake, { ranges: { ...o.ranges, palasi: { lo: 0, hi: 50 } } }).palasi).toBe(
      "yli",
    );
  });

  it("kehämäinen siirto säilyttää arvot ja odotettu osumamäärä on n·pA·pB", () => {
    const pts = new Map(
      Array.from({ length: 30 }, (_, i) => [1990 + i, { stress: i, n: 5, N: 5 }]),
    );
    const sh = C7.shiftProfile({ pool: [], points: pts }, 1990, 2019, 5);
    expect(sh.points.get(1990).stress).toBe(5);
    expect(sh.points.get(2019).stress).toBe(4);
    expect(C7.offsets(30)).toHaveLength(20);
    expect(C7.offsets(100)).toHaveLength(50);
    expect(C7.offsets(10)).toEqual([]);
    const cells = (f: (y: number) => number) =>
      Object.fromEntries(
        Array.from({ length: 31 }, (_, i) => [1990 + i, [0, f(i), 0, 0, 0, 0, 0, 0, "ok"]]),
      );
    const a = { id: "a", cells: cells((i) => (i % 2 ? 10 : 0) + i) };
    const b = { id: "b", cells: cells((i) => (i % 3 ? 5 : 0) + i) };
    const r = C8.scan(a, b, {
      from: 1990,
      to: 2020,
      w: 1,
      lag: 0,
      ad: 1,
      bd: 1,
      mode: "improve",
      threshold: 1,
    });
    const ga = r.rows.filter((x: { good: boolean }) => x.good).length;
    const wb = r.rows.filter((x: { worse: boolean }) => x.worse).length;
    expect(r.expected).toBeCloseTo((ga * wb) / r.n, 10);
  });
});

describe("luvut, joita dokumentti lainaa (v0.5:n aineisto)", () => {
  const D = JSON.parse(
    gunzipSync(readFileSync(resolve(process.cwd(), "public/maasto-v05/dataset.bin"))).toString(
      "utf8",
    ),
  );
  const sel = new Set(D.selected);
  const all = D.rows.filter((r: { id: string }) => sel.has(r.id)).map(C6.series);
  const ep = (id: string) => C6.EPISODES.find((x: { id: string }) => x.id === id);
  const run = (q: string, id: string, h: number) => {
    const rows = all.filter((s: { r: unknown }) => C6.quality(s.r, q));
    const c = C6.cohort(rows, ep(id), "fixed", h);
    const t = C6.trace(c, ep(id), h);
    const o = C6.ordinary(rows, ep(id), "fixed", h);
    const pct = (k: string) => Math.round((100 * t.counts[k]) / t.n);
    return { t, o, v: C6.versus(t, o), pct, comp: C6.composition(c) };
  };

  it("skannerikelpoiset, 5 v: 2008 ja 1990 eivät erotu tavallisista jaksoista", () => {
    const f = run("scanner", "2009", 5);
    expect([f.t.n, f.pct("syveni"), f.o.windows]).toEqual([112, 78, 46]);
    expect([Math.round(f.o.ranges.syveni.lo), Math.round(f.o.ranges.syveni.hi)]).toEqual([12, 79]);
    expect(Object.values(f.v).every((x) => x === "tavallinen")).toBe(true);
    const l = run("scanner", "lama", 5);
    expect([l.t.n, l.pct("syveni")]).toEqual([24, 33]);
    expect(Object.values(l.v).every((x) => x === "tavallinen")).toBe(true);
  });

  it("skannerikelpoiset: nälkävuosien joukko on kokonaan rikostilastoja", () => {
    const n = run("scanner", "nalka", 5);
    expect([n.comp.top.share, n.comp.dominated, n.t.n]).toEqual([100, true, 13]);
    expect(n.v.palasi).toBe("yli");
  });

  it("kaikki valitut, 5 v: fyysiset kriisit palasivat tavallista useammin, 1930-luku harvemmin", () => {
    expect(["nalka", "1918", "sota"].map((id) => run("all", id, 5).v.palasi)).toEqual([
      "yli",
      "yli",
      "yli",
    ]);
    expect(run("all", "1930", 5).v.palasi).toBe("alle");
    expect(["lama", "2009"].map((id) => run("all", id, 5).v.palasi)).toEqual([
      "tavallinen",
      "tavallinen",
    ]);
  });

  it("v0.8:n osumat eivät ylitä riippumattomuuden odotusta, v0.9:n vihje on sattuman tasoa", () => {
    const S = loadScript("public/maasto-v09/synthesis.js");
    const rows = D.rows.filter((r: { id: string }) => sel.has(r.id));
    const by = (k: string) => rows.find((x: { key: string }) => x.key === k);
    const o = { from: 1980, to: 2025, w: 3, lag: 0, threshold: 1 };
    const got = S.E.C8.HYPOTHESES.map((h: { id: string; a: string; b: string }) => {
      const r = S.E.C8.scan(by(h.a), by(h.b), { ...o, ...h });
      return [h.id, r.hits, Math.round(r.expected * 10) / 10];
    });
    expect(got).toEqual([
      ["productivity", 3, 4.1],
      ["income_debt", 11, 13.7],
      ["employment_ltu", 0, 1.1],
      ["employment_housing", 1, 1.7],
      ["employment_mh", 2, 1],
      ["income_benefits", 12, 12.9],
    ]);
    const r = S.synth9(rows, ep("2009"), {
      ...o,
      h: 10,
      layerQuality: "scanner",
      pairQuality: "all",
    });
    expect(r.candidates.length).toBe(1);
    expect([r.chance.runs, Math.round(r.chance.mean * 100) / 100, r.chance.atLeast]).toEqual([
      36, 0.72, 17,
    ]);
  });
});
