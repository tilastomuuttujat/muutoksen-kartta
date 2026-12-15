import { describe, expect, it } from "vitest";
import raw from "@/data/tapahtumat.json";
import { ALKU, LOPPU } from "./klusterit";
import { HALLITUKSET, TAPAHTUMAT, hallitus, vuosittain } from "./tapahtumakaista";

// Valintasäännöt: docs/tapahtumakaista.md.
const t = (avain: string) => TAPAHTUMAT.find((x) => x.avain === avain)!;

describe("tapahtumat: aineisto", () => {
  it("yksi merkki säädöstä kohden, vain akselin vuodet, avaimet yksilöllisiä", () => {
    expect(TAPAHTUMAT.filter((x) => x.kaista === "laki").length).toBe(raw.lait.length);
    expect(new Set(TAPAHTUMAT.map((x) => x.avain)).size).toBe(TAPAHTUMAT.length);
    expect(TAPAHTUMAT.every((x) => x.vuosi >= ALKU && x.vuosi <= LOPPU)).toBe(true);
    expect(TAPAHTUMAT.filter((x) => x.kaista === "paatos")).toHaveLength(6);
  });

  it("voimaantulo valitaan ennen antamista; pelkkä muutoksen voimaantulo jää pois", () => {
    expect(t("laki:1889/39-001").vuosi).toBe(1894);
    expect(t("laki:1963/365").vuosi).toBe(1964);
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

  it("pankkikriisit neljästä maasta (JST), avain maa:vuosi", () => {
    const k = TAPAHTUMAT.filter((x) => x.kaista === "kriisi");
    expect(k).toHaveLength(21);
    expect(t("kriisi:FIN:1991").nimi).toBe("Pankkikriisi alkaa: Suomi");
    expect(t("kriisi:SWE:1991").maa).toBe("SWE");
    expect(
      vuosittain("kriisi")
        .get(1931)
        ?.map((x) => x.maa),
    ).toEqual(["FIN", "SWE", "NOR"]);
  });

  it("vuosittain ryhmittely säilyttää kaikki", () => {
    expect([...vuosittain("laki").values()].flat()).toHaveLength(raw.lait.length);
  });
});
