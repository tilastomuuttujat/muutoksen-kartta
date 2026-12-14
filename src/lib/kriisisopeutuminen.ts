// Kriisien jälkeinen sopeutuminen Pohjoismaissa 1921–2024: ennakkorekisteröidyn analyysin tulokset sivustolle.
// Rekisteröinti, täsmennykset ja tulokset: docs/kriisisopeutuminen.md (H75:n jatko, docs/naytto-rekisteri.md).
// Data: src/data/kriisisopeutuminen.json (scripts/gmd-pohjoismaat/kriisisopeutuminen.py).
import raw from "@/data/kriisisopeutuminen.json";

export const SOPEUTUMINEN_DOC =
  "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/kriisisopeutuminen.md";

export type Luokka = "tukee" | "kumoaa" | "ei ratkea" | "ei testattavissa";
export type Arvio = "tukee" | "kaatuu" | "kesken";

export type Jakso = {
  maa: "FIN" | "SWE" | "DNK" | "NOR";
  t: number;
  S: number;
  J: number;
  M_B: number | null;
  M_Bv: number | null;
  V8: number | null;
  X8: number | null;
};

type Testi = {
  nFI: number;
  nMuut: number;
  mediaaniFI: number | null;
  mediaaniMuut: number | null;
  ero?: number;
  p?: number;
  luokka: Luokka;
};

type Data = {
  jaksot: Jakso[];
  paa: {
    testit: Record<"S1_B" | "S1_Bv" | "S2_B" | "S2_Bv" | "S3" | "S4", Testi>;
    luokat: Record<"S1" | "S2" | "S3" | "S4", Luokka>;
    kokonaisarvio: Arvio;
  };
  herkkyys: {
    "1_kasvun_vaikutus": {
      M_B: Testi & { a: number; b: number };
      M_Bv: Testi & { a: number; b: number };
      S1: Luokka;
    };
    "2_norja_kaikki": { luokat: Record<string, Luokka>; kokonaisarvio: Arvio };
    "3_taso_t4_t6": { kokonaisarvio: Arvio };
    "4_ei_syvyysrajaa": { kokonaisarvio: Arvio };
    "5_sodanjalkeiset": { luokat: Record<string, Luokka> };
  };
  pandemia2020: {
    maa: string;
    B_2017_2019: number;
    B_2023_2024: number;
    V_2019: number;
    V_2024: number;
  }[];
};

export const KS = raw as unknown as Data;

export const MAA: Record<string, string> = {
  FIN: "Suomi",
  SWE: "Ruotsi",
  DNK: "Tanska",
  NOR: "Norja",
};

export type Rivi = {
  id: string;
  nimi: string;
  fi: number | null;
  muut: number | null;
  ero: number | null;
  p: number | null;
  luokka: Luokka;
  yks: string;
};

/** Ennusterivit taulukkoon; S1 ja S2 kahdella mittarilla. */
export function rows(): Rivi[] {
  const t = KS.paa.testit;
  const r = (id: string, nimi: string, x: Testi, luokka: Luokka, yks: string): Rivi => ({
    id,
    nimi,
    fi: x.mediaaniFI,
    muut: x.mediaaniMuut,
    ero: x.ero ?? null,
    p: x.p ?? null,
    luokka,
    yks,
  });
  return [
    r(
      "S1_B",
      "Rahoitusjäämä t+6…t+8 vs. ennen kriisiä (julkisyhteisöt)",
      t.S1_B,
      t.S1_B.luokka,
      "%-yks.",
    ),
    r("S1_Bv", "Sama, valtio (ilman työeläkerahastoja)", t.S1_Bv, t.S1_Bv.luokka, "%-yks."),
    r("S3", "Velkasuhteen nousu t−1 → t+8", t.S3, KS.paa.luokat.S3, "%-yks."),
    r("S4", "Menosuhteen nousu", t.S4, KS.paa.luokat.S4, "%-yks."),
  ];
}

/** Herkkyys 1: M = a + b × J kaikista jaksoista. */
export function growthFit() {
  const h = KS.herkkyys["1_kasvun_vaikutus"];
  return {
    a: h.M_B.a,
    b: h.M_B.b,
    resFI: h.M_B.mediaaniFI!,
    resMuut: h.M_B.mediaaniMuut!,
    resFIv: h.M_Bv.mediaaniFI!,
    resMuutv: h.M_Bv.mediaaniMuut!,
    luokka: h.S1,
  };
}

export function finnishEpisodes() {
  return KS.jaksot.filter((j) => j.maa === "FIN").map((j) => j.t);
}
