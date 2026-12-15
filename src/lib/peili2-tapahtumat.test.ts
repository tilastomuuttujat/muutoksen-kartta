import { describe, expect, it } from "vitest";
import { maatOf, teemaKayrat } from "./peili2";
import {
  IKKUNA,
  KAANNE_VALI,
  KAKSOISKAPPALEET,
  TAPAHTUMAT,
  ajurit,
  hallitus,
  jarjesta,
  kaanteet,
  kaynnissa,
  lahella,
  lahiTapahtumat,
  muutos,
  perustaso,
  tavallisuus,
  type Tapahtuma,
} from "./peili2-tapahtumat";

const t = (o: Partial<Tapahtuma>): Tapahtuma => ({
  avain: "x",
  kaista: "paatos",
  vuosi: 1990,
  loppu: 1990,
  nimi: "x",
  laji: "",
  teksti: "",
  seuraus: "",
  paino: 3,
  teemat: [],
  lahde: "kartta",
  ...o,
});

describe("tapahtumat käyrien alla", () => {
  it("lähellä = alkuvuosi ±3 v; vain kriisi on lähellä myös ollessaan käynnissä", () => {
    expect(IKKUNA).toBe(3);
    expect(lahella(t({ vuosi: 1987 }), 1990)).toBe(true);
    expect(lahella(t({ vuosi: 1986 }), 1990)).toBe(false);
    expect(lahella(t({ vuosi: 1994 }), 1990)).toBe(false);
    const kriisi = t({ kaista: "kriisi", vuosi: 1973, loppu: 1979 });
    expect(lahella(kriisi, 1979)).toBe(true);
    expect(kaynnissa(kriisi, 1979)).toBe(true);
    expect(lahella(kriisi, 1980)).toBe(false);
    expect(lahella(t({ kaista: "muutos", vuosi: 1973, loppu: 2000 }), 1979)).toBe(false);
  });

  it("muutos = keskiarvo t+1…t+5 miinus t−5…t−1, tapahtumavuosi pois, vähintään 3 havaintoa", () => {
    const a = [0, 0, 0, 0, 0, 9, 1, 1, 1, 1, 1];
    expect(muutos(a, 5, 0)).toEqual({ ennen: 0, jalkeen: 1, d: 1 });
    expect(muutos([0, 0, null, null, null, 9, 1, 1, 1, 1, 1], 5, 0)).toBeNull();
    expect(muutos(a, 1, 0)).toBeNull();
  });

  it("tavallisuus on niiden vuosien osuus, joilla muutos on pienempi", () => {
    const a = [...Array(20).fill(0), ...Array(20).fill(1)] as number[];
    expect(tavallisuus(a, 20, 0)).toBeGreaterThan(0.7);
    expect(tavallisuus(a, 10, 0)).toBe(0);
  });

  it("suurimmat muutokset ovat vähintään 8 vuoden päässä toisistaan eivätkä tavallista vaihtelua", () => {
    const ks = teemaKayrat(maatOf("se-dk"));
    const k = kaanteet(ks, 1950);
    expect(k.length).toBeGreaterThan(0);
    expect(k.length).toBeLessThanOrEqual(6);
    k.forEach((a, i) => {
      expect(a.vuosi).toBeGreaterThanOrEqual(1950);
      expect(a.tav).toBeGreaterThanOrEqual(0.8);
      if (i) expect(a.vuosi - k[i - 1]!.vuosi).toBeGreaterThanOrEqual(KAANNE_VALI);
    });
  });

  it("aineisto: kaksoiskappaleet pois, tulevaisuusskenaariot pois, luvut kuten dokumentissa", () => {
    expect(TAPAHTUMAT.some((x) => KAKSOISKAPPALEET.some((id) => x.avain === `paatos:${id}`))).toBe(false);
    expect(TAPAHTUMAT.some((x) => x.laji === "tulevaisuusskenaario")).toBe(false);
    expect(TAPAHTUMAT.every((x) => x.vuosi >= 1850 && x.vuosi <= 2024)).toBe(true);
    const n = (k: string) => TAPAHTUMAT.filter((x) => x.kaista === k).length;
    expect([TAPAHTUMAT.length, n("kriisi"), n("paatos"), n("muutos"), n("laki")]).toEqual([319, 14, 106, 133, 66]);
    expect(TAPAHTUMAT.filter((x) => x.kaista === "kriisi").every((x) => x.loppu - x.vuosi <= 10)).toBe(true);
  });

  it("perustaso 1950–2024: keskimäärin 17 tapahtumaa ikkunassa, jokaisen vuoden lähellä jotain", () => {
    const p = perustaso(1950);
    expect(Math.round(p.keski)).toBe(17);
    expect(p.min).toBe(8);
    expect(p.osuus).toBe(1);
  });

  it("vuoden 1991 lähellä ovat lama, pankkikriisi ja idänkaupan romahdus", () => {
    const nimet = lahiTapahtumat(1991)
      .filter((x) => x.kaista === "kriisi")
      .map((x) => x.nimi);
    expect(nimet).toEqual(
      expect.arrayContaining(["1990-luvun lama", "Suomen pankkikriisi", "Neuvostoliiton hajoaminen ja idänkaupan romahdus"]),
    );
    expect(hallitus(1991)?.nimi).toContain("Aho");
  });

  it("sama aihepiiri järjestetään ensin, sitten tärkeys", () => {
    const a = t({ avain: "a", paino: 5, teemat: ["Energia"] });
    const b = t({ avain: "b", paino: 3, teemat: ["Työ"] });
    const c = t({ avain: "c", paino: 4, teemat: [] });
    expect(jarjesta([a, b, c], 1990, ["Työ"]).map((x) => x.avain)).toEqual(["b", "a", "c"]);
  });

  it("sarjat muutoksen takana: työn käyrän 1991 suurin muutos on työttömyysasteessa", () => {
    const maat = maatOf("se-dk");
    const tyo = teemaKayrat(maat).find((k) => k.id === "Työ")!;
    const a = ajurit(tyo.sarjat, maat, 1991);
    expect(a).toHaveLength(3);
    expect(a[0]!.s.nimi).toBe("Työttömyysaste");
    expect(a[0]!.d).toBeGreaterThan(0);
    expect(tavallisuus(tyo.arvot, 1991)).toBeGreaterThan(0.9);
  });
});
