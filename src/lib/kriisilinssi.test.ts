import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Kriisilinssi (docs/kriisilinssi.md). Osa A lasketaan GMD-tiedostosta, jota ei ole repossa:
// testi tarkistaa tallennetut luvut ja luokkasääntöjen johdonmukaisuuden. Osa B ajetaan uudelleen.

type Pred = {
  nro: string;
  arkkityyppi: number;
  n: number[];
  testattavissa: boolean;
  tunnusluku: number;
  p: number;
  q: number;
  q2: number;
  luokka: string;
};
const path = resolve(process.cwd(), "src/data/kriisilinssi.json");
const J = JSON.parse(readFileSync(path, "utf8"));
const A = J.osaA as {
  ryhmat: Record<string, number>;
  ennusteet: Pred[];
  arkkityypit: Record<string, { arvio: string }>;
  herkkyys: Record<string, { arviot: Record<string, string> }>;
  suomi_2008: { ryhma: string; ala: string };
};

describe("kriisilinssi, osa A", () => {
  it("ryhmäkoot", () => {
    expect(A.ryhmat).toMatchObject({ F: 120, N: 573, P: 57, U: 141, K: 276, kaikki: 750 });
  });

  it("ennusteiden luokat", () => {
    expect(Object.fromEntries(A.ennusteet.map((r) => [r.nro, r.luokka]))).toEqual({
      A1: "tukee",
      A2: "tukee",
      A3: "tukee",
      A4: "tukee",
      A5: "tukee",
      A6: "ei tue",
      A7: "ei tue",
      A8: "tukee",
      A9: "tukee",
      A10: "tukee",
    });
  });

  it("luokat seuraavat kirjattuja rajoja", () => {
    for (const r of A.ennusteet) {
      const want =
        r.tunnusluku > 0 && r.q < 0.05
          ? "tukee"
          : r.tunnusluku > 0 && r.p < 0.1
            ? "suuntaa antava"
            : r.tunnusluku < 0 && r.q2 < 0.05
              ? "vastainen"
              : "ei tue";
      expect(r.luokka).toBe(want);
      expect(Math.min(...r.n)).toBeGreaterThanOrEqual(10);
    }
  });

  it("arkkityyppien arviot ja herkkyystarkastelut", () => {
    expect([
      A.arkkityypit["1"]!.arvio,
      A.arkkityypit["2"]!.arvio,
      A.arkkityypit["3"]!.arvio,
    ]).toEqual(["tukee", "tukee", "kaatuu"]);
    expect(
      Object.fromEntries(Object.entries(A.herkkyys).map(([k, v]) => [k, v.arviot["3"]])),
    ).toEqual({
      "1950-": "kaatuu",
      rGDP: "tukee",
      ilman_valuutta_ja_velkakriiseja: "kaatuu",
      vientiraja_10: "kaatuu",
    });
    expect([A.suomi_2008.ryhma, A.suomi_2008.ala]).toEqual(["N", "U"]);
  });
});

describe("kriisilinssi, osa B", () => {
  it("toistuu skriptistä ja luokat ovat kirjatut", () => {
    const before = readFileSync(path, "utf8");
    execFileSync("node", ["scripts/kriisilinssi/osa-b.mjs"], { cwd: process.cwd() });
    expect(readFileSync(path, "utf8")).toBe(before);
    const luokat = (k: string) =>
      Object.fromEntries(
        Object.entries(J.osaB[k].ennusteet as Record<string, { luokka: string }>).map(([a, b]) => [
          a,
          b.luokka,
        ]),
      );
    expect(luokat("skanneri")).toEqual({
      B1: "ei sovi",
      B2: "ei testattavissa",
      B3: "ei testattavissa",
      B4: "ei sovi",
    });
    expect(luokat("kaikki_valitut")).toEqual({
      B1: "sopii",
      B2: "sopii",
      B3: "ei sovi",
      B4: "ei sovi",
    });
  });
});

describe("sivuston arkkityyppitekstit", () => {
  it("seuraavat tuloksia", async () => {
    const { archetypes } = await import("./kriisilinssi");
    const a = archetypes();
    expect(a.map((x) => [x.id, x.verdict, x.badge])).toEqual([
      [1, "tukee", "Sai tukea vain pandemian osalta"],
      [2, "tukee", "Sai tukea (5/5 ennustetta)"],
      [3, "kaatuu", "Kaatui"],
    ]);
    expect(a[0]!.text[0]).toContain("mediaanina 2 vuodessa, pankkikriisitaantumat 4 vuodessa");
    expect(a[1]!.text[0]).toContain("laski mediaanina 5,2 %, tavallisissa taantumissa (573) 3,5 %");
    expect(a[2]!.text[1]).toContain("laski 8,5 % eikä palannut");
  });
});
