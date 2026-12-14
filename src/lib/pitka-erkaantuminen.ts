// Pitkä erkaantuminen 1860–2024: ennakkorekisteröidyn analyysin tulokset sivustolle.
// Rekisteröinti, täsmennykset ja tulokset: docs/pitka-erkaantuminen.md.
// Data: src/data/pitka-erkaantuminen.json (scripts/gmd-pohjoismaat/pitka-erkaantuminen.py).
import raw from "@/data/pitka-erkaantuminen.json";

export const PITKA_DOC =
  "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/pitka-erkaantuminen.md";

export type Luokka = "tukee" | "kumoaa" | "ei ratkea" | "ei testattavissa";

type Paa = {
  E1: {
    W: number;
    n: number;
    sijoitus: number;
    p10: number;
    pienimmat: { alku: number; W: number }[];
    luokka: Luokka;
  };
  E1_10v: { W: number; n: number; sijoitus: number; p10: number };
  E2: {
    nFI: number;
    nMuut: number;
    mediaaniFI: number;
    mediaaniMuut: number;
    p: number;
    luokka: Luokka;
    jaksot: { maa: string; t: number; S: number; L: number; R: number; Q: number | null }[];
  };
  E3: {
    tapahtumat: number[];
    D: number;
    p: number;
    siirtoja: number;
    luokka: Luokka;
    dJalkeen: Record<string, number>;
  };
  E4: {
    katkosvuodet: number[];
    vaiheet: { alku: number; loppu: number; kulmakerroin_pp: number }[];
    sovite: Record<string, number>;
    jaksokeskiarvot: { alku: number; loppu: number; d_pp: number }[];
  };
  G: Record<string, number>;
  omaKasvu_2008_2024: Record<string, number>;
};

type Herkkyys = {
  "1_norja": {
    E1: { luokka: Luokka };
    E2: { luokka: Luokka };
    E3: { luokka: Luokka; p: number };
    E4: { katkosvuodet: number[] };
  };
  "2_kokonaisBKT": {
    E1: { luokka: Luokka };
    E2: { luokka: Luokka };
    E3: { luokka: Luokka; p: number };
  };
  "3_E3_ilman_lamanpohjia": { luokka: Luokka; p: number; poistetut: number[] };
  "4_E1_sotavuodet_mukana": { sijoitus: number; n: number };
  "5_E2_palautus_t8": { luokka: Luokka };
};

const DATA = raw as unknown as { paa: Paa; herkkyys: Herkkyys };
export const PE = DATA.paa;
export const PE_HERK = DATA.herkkyys;

/** Kumulatiivinen kasvuero G(t), prosentteina (100 × log-ero). */
export function gapSeries(): [number, number][] {
  return Object.entries(PE.G).map(([y, v]) => [Number(y), 100 * v] as [number, number]);
}

export function fitSeries(): [number, number][] {
  return Object.entries(PE.E4.sovite).map(([y, v]) => [Number(y), 100 * v] as [number, number]);
}

/** Suomen ja vertailumaiden oma kasvu 2008–2024, prosentteina (ln × 100). */
export function ownGrowth() {
  const g = PE.omaKasvu_2008_2024;
  return { FIN: 100 * g["FIN"]!, SWE: 100 * g["SWE"]!, DNK: 100 * g["DNK"]! };
}

export type Kortti = { id: string; kysymys: string; luokka: Luokka; teksti: string[] };

const fi = (v: number, d = 1) => {
  const t = Math.abs(v).toLocaleString("fi-FI", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
  return v < 0 ? `−${t}` : t;
};
const sg = (v: number, d = 1) => (v > 0 ? `+${fi(v, d)}` : fi(v, d));

/** Kolmen testin kortit. Luvut tulevat JSON-tiedostosta; luokat ennakkoon kirjatuilla säännöillä. */
export function cards(): Kortti[] {
  const e1 = PE.E1,
    e2 = PE.E2,
    e3 = PE.E3;
  const own = ownGrowth();
  const worst = e1.pienimmat[0]!;
  const fiQ = e2.jaksot.filter((j) => j.maa === "FIN" && j.Q !== null);
  const neg = fiQ.filter((j) => (j.Q ?? 0) < 0).map((j) => j.t);
  const q1989 = fiQ.find((j) => j.t === 1989)?.Q ?? 0;
  const last = e3.tapahtumat[e3.tapahtumat.length - 1]!;
  return [
    {
      id: "E1",
      kysymys: "Onko vuodesta 2008 alkanut jälkeen jääminen rauhan ajan pahin?",
      luokka: e1.luokka,
      teksti: [
        `Vuosina 2008–2024 Suomen BKT asukasta kohden muuttui ${sg(own.FIN)} %, Ruotsin ${sg(own.SWE)} % ja Tanskan ${sg(own.DNK)} %. Ero kertyi ${fi(-100 * e1.W)} prosenttiyksikköön.`,
        `Jakso on ${e1.sijoitus}. heikoin ${e1.n} rauhan ajan 16 vuoden jaksosta vuodesta 1860. Heikompi oli vain ${worst.alku}–${worst.alku + 16} (${fi(100 * worst.W)} %-yks.). Väite kumoutuisi, jos jakso ei kuuluisi heikoimpaan kymmenykseen, ja se tukisi väitettä vain, jos jakso olisi heikoin.`,
        `Pelkkä 2014–2024 ei olisi poikkeuksellinen (${PE.E1_10v.sijoitus}. ${PE.E1_10v.n}:sta). Suuri osa jälkeen jäämisestä kertyi vuosina 2008–2014.`,
      ],
    },
    {
      id: "E2",
      kysymys: "Jääkö kriisissä menetetty etumatka pysyväksi?",
      luokka: e2.luokka,
      teksti: [
        `Suomen ${e2.nFI} taantumassa palautusosuuden mediaani oli ${fi(100 * e2.mediaaniFI, 0)} %, Ruotsin ja Tanskan ${e2.nMuut} vertailujaksossa ${fi(100 * e2.mediaaniMuut, 0)} %.`,
        `Vuoden 1989 lamasta Suomi palautti ${fi(100 * q1989, 0)} % menetyksestään. Taantumien ${neg.join(", ")} jälkeen se menetti vielä lisää.`,
        `Ero on väitteen suuntainen, mutta sitä ei voi erottaa sattumasta (p = ${fi(e2.p, 2)}). Vertailujaksoja on vain ${e2.nMuut}.`,
      ],
    },
    {
      id: "E3",
      kysymys: "Kuroiko Suomi muita kiinni reaalisen devalvaation jälkeen?",
      luokka: e3.luokka,
      teksti: [
        `Markka heikkeni reaalisesti vähintään 10 % kahdessa vuodessa ${e3.tapahtumat.length} kertaa (${e3.tapahtumat.join(", ")}). Kolmena seuraavana vuotena Suomen kasvu oli keskimäärin ${sg(100 * e3.D)} %-yks. vuodessa vertailumaita nopeampaa.`,
        `Tulos jäi niukasti merkitsevyysrajan alle (p = ${fi(e3.p, 3)}, raja 0,05). Vuoden ${last} jälkeen kurotusta ei näkynyt (${sg(100 * (e3.dJalkeen[String(last)] ?? 0))} %-yks.).`,
        `Devalvaatio osui usein laman pohjalle, jolloin kasvu kiihtyy joka tapauksessa. Tulos ei siksi osoita, että devalvaatio aiheutti kurotuksen.`,
      ],
    },
  ];
}

/** Vaiheet E4: kulmakerroin %-yks. vuodessa. */
export function phases() {
  return PE.E4.vaiheet.map((v) => ({ ...v, slope: v.kulmakerroin_pp }));
}

export const WAR_BANDS: [number, number][] = [
  [1914, 1919],
  [1939, 1947],
];
