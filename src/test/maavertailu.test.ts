import { describe, expect, it } from "vitest";
import { duel, onlyOne, tilt } from "@/lib/maavertailu";

describe("maavertailu", () => {
  it("julkisessa velassa Ruotsi on Suomea parempi useammassa kohdassa, eikä Suomi yhdessäkään", () => {
    const t = tilt(duel("FI", "SE"), "velka");
    expect(t.a).toBe(0);
    expect(t.b).toBeGreaterThanOrEqual(3);
  });
  it("vertailu kattaa kaikki 36 kohtaa", () => {
    expect(duel("FI", "DK")).toHaveLength(36);
  });
  it("'ainoa heikko' ei sisällä kohtaa, jossa joku toinenkin maa on heikko", () => {
    for (const r of onlyOne("FI", 0)) for (const c of ["SE", "DK", "NO"]) expect(r.test.data.results[c]?.[r.dim]?.score).not.toBe(0);
  });
});
