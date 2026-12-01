import { describe, expect, it } from "vitest";
import { TESTS, counts, dimsWith, strip } from "./kuntotestit";

const fi = (k: string) => counts(TESTS.find((t) => t.key === k)!, "FI");

describe("kuntotestien yhteenveto", () => {
  it("every test has six dimensions and four countries", () => {
    for (const t of TESTS) {
      expect(Object.keys(t.data.dims)).toHaveLength(6);
      for (const c of ["FI", "SE", "DK", "NO"]) expect(strip(t, c)).toHaveLength(6);
    }
  });
  it("Finland's profiles as reported", () => {
    expect(fi("kasvu")).toMatchObject({ kunnossa: 2, huomio: 4, heikko: 0 });
    expect(fi("uudistuvuus")).toMatchObject({ kunnossa: 1, huomio: 5, heikko: 0 });
    expect(fi("siirtyma")).toMatchObject({ kunnossa: 0, huomio: 6, heikko: 0 });
    expect(fi("vaesto")).toMatchObject({ kunnossa: 1, huomio: 3, heikko: 2 });
    expect(fi("kotitaloudet")).toMatchObject({ kunnossa: 0, huomio: 3, heikko: 3 });
    expect(fi("velka")).toMatchObject({ kunnossa: 0, huomio: 3, heikko: 3 });
  });
  it("Finland's weak and strong dimensions", () => {
    expect(dimsWith("FI", 0).map((x) => `${x.test.key}:${x.name}`)).toEqual([
      "vaesto:Syntyvyys", "vaesto:Alueet", "kotitaloudet:Velka", "kotitaloudet:Asuminen", "kotitaloudet:Kysyntä",
      "velka:Määrä", "velka:Käyttö", "velka:Kestävyys",
    ]);
    expect(dimsWith("FI", 2).map((x) => `${x.test.key}:${x.name}`)).toEqual([
      "kasvu:Tulot", "kasvu:Leveys", "uudistuvuus:Käyttöönotto", "vaesto:Maahanmuutto ja kotoutuminen",
    ]);
  });
});
