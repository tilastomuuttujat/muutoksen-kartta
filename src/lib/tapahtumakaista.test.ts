import { describe, expect, it } from "vitest";
import raw from "@/data/tapahtumat.json";
import { ALKU, KLUSTERIT, LOPPU, OLETUS, ruudukko } from "./klusterit";
import {
  HALLITUKSET,
  KASIN,
  SANAT,
  TAPAHTUMAT,
  hallitus,
  ikkuna,
  kytke,
  muutos,
  perustaso,
  vuosittain,
} from "./tapahtumakaista";

// Säännöt: docs/tapahtumakaista.md.
const R = ruudukko(["SWE", "DNK"], false);
const t = (avain: string) => TAPAHTUMAT.find((x) => x.avain === avain)!;

describe("tapahtumakaista: aineisto", () => {
  it("yksi merkki säädöstä kohden, vain akselin vuodet, avaimet yksilöllisiä", () => {
    const lait = TAPAHTUMAT.filter((x) => x.kaista === "laki");
    expect(lait.length).toBe(raw.lait.length);
    expect(new Set(TAPAHTUMAT.map((x) => x.avain)).size).toBe(TAPAHTUMAT.length);
    expect(TAPAHTUMAT.every((x) => x.vuosi >= ALKU && x.vuosi <= LOPPU)).toBe(true);
    expect(TAPAHTUMAT.filter((x) => x.kaista === "paatos")).toHaveLength(6);
  });

  it("voimaantulo valitaan ennen antamista", () => {
    const k = t("laki:1889/39-001");
    expect(k.vuosi).toBe(1894);
    expect(t("laki:1963/365").vuosi).toBe(1964);
    // vain muutoksen voimaantulo → pois
    expect(TAPAHTUMAT.some((x) => x.avain === "laki:2023/953")).toBe(false);
  });

  it("hallitukset peräkkäin ilman aukkoja, vuoden puolivälin hallitus löytyy", () => {
    for (let i = 1; i < HALLITUKSET.length; i++)
      expect(HALLITUKSET[i - 1]!.loppu! <= HALLITUKSET[i]!.alku).toBe(true);
    expect(hallitus(1972)?.nimi).toBe("Paasion II hallitus");
    expect(hallitus(1974)?.nimi).toBe("Sorsan hallitus");
    expect(hallitus(2024)?.nimi).toBe("Orpon hallitus");
    expect(hallitus(1910)).toBeNull();
  });
});

describe("tapahtumakaista: kytkentä", () => {
  it("säännöt viittaavat olemassa oleviin klustereihin", () => {
    const ids = new Set(KLUSTERIT.map((k) => k.id));
    for (const k of [...Object.keys(SANAT), ...Object.values(KASIN).flat()])
      expect(ids.has(k)).toBe(true);
  });
  it("sanasäännöt", () => {
    expect(kytke("Työntekijän eläkelain voimaanpanolaki").klusterit).toEqual(["tyo", "tulonjako"]);
    expect(kytke("Arvonlisäverolaki").klusterit).toEqual(["julkinen"]);
    expect(kytke("Laki naisten ja miesten välisestä tasa-arvosta").klusterit).toEqual([]);
    expect(kytke("Laki kansanterveyslain voimaanpanosta").peruste).toEqual(["kansanterveys"]);
    expect(t("paatos:X01").klusterit).toEqual(["ulkoinen", "kasvu"]);
  });
  it("useimmat lait kytkeytyvät", () => {
    const lait = TAPAHTUMAT.filter((x) => x.kaista === "laki");
    const ei = lait.filter((x) => !x.klusterit.length);
    expect(ei.length).toBeLessThan(lait.length / 3);
  });
  it("vuosittain ryhmittely säilyttää kaikki", () => {
    const m = vuosittain("laki");
    expect([...m.values()].flat()).toHaveLength(raw.lait.length);
  });
});

describe("tapahtumakaista: ikkuna", () => {
  it("ennen ja jälkeen lasketaan ±5 v ilman tapahtumavuotta", () => {
    const m = muutos(R, 0, "kasvu", OLETUS, 1991)!;
    expect(m.tyyppi).toBe("osuus");
    expect(m.delta).toBeCloseTo(m.jalkeen - m.ennen, 12);
  });
  it("ikkuna ei mahdu loppuun → tyhjä", () => {
    expect(muutos(R, 0, "kasvu", OLETUS, 2023)).toBeNull();
  });
  it("persentiili on perustason pienempien osuus", () => {
    const i = ikkuna(R, 0, "kasvu", OLETUS, 1991)!;
    const b = perustaso(R, 0, "kasvu", OLETUS);
    expect(i.n).toBe(b.length);
    expect(i.persentiili).toBeCloseTo(
      b.filter((d) => Math.abs(d) < Math.abs(i.delta)).length / b.length,
      12,
    );
    expect(i.persentiili).toBeGreaterThanOrEqual(0);
    expect(i.persentiili).toBeLessThan(1);
  });
});
