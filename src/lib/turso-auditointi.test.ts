import { describe, expect, it } from "vitest";
import audit from "../../scripts/maasto-v05/laatu-auditointi.json";

// docs/turso-auditointi.md: tulososion luvut.
const { yhteenveto: y, sarjat } = audit as unknown as {
  yhteenveto: {
    sarjoja: number;
    skannerikelpoisia: number;
    luokat: Record<string, number>;
    lahdeluokat: Record<string, number>;
    aikaperusteet: Record<string, number>;
    kaksoiskappaleita: number;
    arvoja_tarkistettu: number;
  };
  sarjat: Record<
    string,
    {
      readiness: string;
      hl: string;
      aikaperuste: string;
      kaksoiskappale: string | null;
      sk: boolean;
    }
  >;
};

describe("Turso-sarjojen auditointi", () => {
  it("luokat ja skannerikelpoisuus vastaavat tekstiä", () => {
    expect(y.sarjoja).toBe(494);
    expect(y.luokat).toEqual({ A: 452, B: 6, C: 33, D: 3 });
    expect(y.lahdeluokat).toEqual({ muu: 3, tutkimus: 19, virallinen: 472 });
    expect(y.aikaperusteet).toEqual({ birth: 13, calendar: 317, graduation: 164 });
    expect([y.kaksoiskappaleita, y.skannerikelpoisia, y.arvoja_tarkistettu]).toEqual([
      48, 224, 11445,
    ]);
  });

  it("skannerikelpoinen täyttää kaikki ehdot", () => {
    for (const s of Object.values(sarjat)) {
      if (!s.sk) continue;
      expect([s.readiness, s.hl, s.aikaperuste, s.kaksoiskappale]).toEqual([
        "A",
        "havainto",
        "calendar",
        null,
      ]);
    }
    expect(Object.values(sarjat).filter((s) => s.sk).length).toBe(224);
  });
});
