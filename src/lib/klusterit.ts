import { arvo, type Maa } from "./pohjoismaat-macro";
import { tArvo } from "./pohjoismaat-taydennys";
import { persentiili90 } from "./raitakartta";

// Säännöt: docs/klusterinakyma.md. Muutokset sinne ensin.
export const KLUSTERI_DOC = "docs/klusterinakyma.md";
export const ALKU = 1870;
export const LOPPU = 2024;
export const VUODET = Array.from({ length: LOPPU - ALKU + 1 }, (_, i) => ALKU + i);

export type Muunnos = "taso" | "log" | "kasvu10";
export type Mittari = {
  id: string;
  nimi: string;
  lahde: "gmd" | "tayd";
  sarja: string;
  muunnos: Muunnos;
  /** +1 suurempi parempi, −1 pienempi parempi, 0 ei arvoteta */
  suunta: 1 | -1 | 0;
  yksikko: string;
  /** Peilin aikasarjan mittari, jos sellainen on */
  peili?: string;
};
export type Klusteri = { id: string; nimi: string; mittarit: Mittari[] };

const m = (
  id: string,
  nimi: string,
  lahde: Mittari["lahde"],
  sarja: string,
  muunnos: Muunnos,
  suunta: Mittari["suunta"],
  yksikko: string,
  peili?: string,
): Mittari => ({ id, nimi, lahde, sarja, muunnos, suunta, yksikko, ...(peili ? { peili } : {}) });

const PROS = "% BKT:sta";
const KASVU = "% vuodessa, 10 v ka.";

export const KLUSTERIT: Klusteri[] = [
  {
    id: "kasvu",
    nimi: "Kasvu ja elintaso",
    mittarit: [
      m("kasvu", "Kasvu", "gmd", "rGDP_pc", "kasvu10", 1, KASVU, "rGDP_pc"),
      m("taso", "Tulotaso", "gmd", "rGDP_pc_USD", "log", 1, "USD/asukas"),
      m("vaesto", "Väestönkasvu", "gmd", "pop", "kasvu10", 0, KASVU),
    ],
  },
  {
    id: "tuottavuus",
    nimi: "Tuottavuus ja osaaminen",
    mittarit: [
      m("lp", "Tuntituottavuus", "tayd", "ltp_lp", "log", 1, "USD 2010 PPP / tunti"),
      m("tfp", "Kokonaistuottavuuden kasvu", "tayd", "ltp_tfp", "kasvu10", 1, KASVU),
      m("hc", "Inhimillinen pääoma", "tayd", "pwt_hc", "taso", 1, "indeksi"),
    ],
  },
  {
    id: "tyo",
    nimi: "Työ",
    mittarit: [
      m("tyo", "Työttömyys", "gmd", "unemp", "taso", -1, "%", "unemp"),
      m("emp", "Työllisten osuus väestöstä", "tayd", "pwt_emp_pop", "taso", 1, "% väestöstä"),
      m("palkka", "Reaalipalkkojen kasvu", "tayd", "jst_rpalkka", "kasvu10", 1, KASVU),
      m("avh", "Vuosityötunnit per työllinen", "tayd", "pwt_avh", "taso", 0, "tuntia"),
      m("hpc", "Työtunnit asukasta kohden", "tayd", "ltp_h_pc", "taso", 0, "tuntia"),
      m(
        "tud",
        "Ammattiliittojen järjestäytymisaste",
        "tayd",
        "oecd_tud",
        "taso",
        0,
        "% palkansaajista",
      ),
    ],
  },
  {
    id: "kysynta",
    nimi: "Investoinnit ja kysyntä",
    mittarit: [
      m("inv", "Investoinnit", "gmd", "inv_GDP", "taso", 0, PROS, "inv_GDP"),
      m("hcons", "Yksityinen kulutus", "gmd", "hcons_GDP", "taso", 0, PROS),
      m("gcons", "Julkinen kulutus", "gmd", "gcons_GDP", "taso", 0, PROS),
    ],
  },
  {
    id: "ulkoinen",
    nimi: "Ulkoinen tasapaino",
    mittarit: [
      m("vienti", "Vienti", "gmd", "exports_GDP", "taso", 0, PROS, "exports_GDP"),
      m("tuonti", "Tuonti", "gmd", "imports_GDP", "taso", 0, PROS),
      m("vaihto", "Vaihtotase", "gmd", "CA_GDP", "taso", 0, PROS),
      m("reer", "Reaalinen valuuttakurssi, muutos", "gmd", "REER", "kasvu10", 0, KASVU),
    ],
  },
  {
    id: "julkinen",
    nimi: "Julkinen talous",
    mittarit: [
      m("velka", "Julkinen velka", "gmd", "govdebt_GDP", "taso", -1, PROS, "gen_govdebt_GDP"),
      m(
        "rahoitus",
        "Julkinen rahoitusasema",
        "gmd",
        "govdef_GDP",
        "taso",
        1,
        PROS,
        "gen_govdef_GDP",
      ),
      m("menot", "Julkiset menot", "gmd", "govexp_GDP", "taso", 0, PROS),
      m("tulot", "Julkiset tulot", "gmd", "govrev_GDP", "taso", 0, PROS),
      m("verot", "Verotulot", "gmd", "govtax_GDP", "taso", 0, PROS),
    ],
  },
  {
    id: "rahoitus",
    nimi: "Rahoitus, korot ja hinnat",
    mittarit: [
      m("korko", "Pitkä korko", "gmd", "ltrate", "taso", -1, "%"),
      m("lkorko", "Lyhyt korko", "gmd", "strate", "taso", 0, "%"),
      m("infl", "Inflaatio", "gmd", "infl", "taso", 0, "% vuodessa"),
      m("asunto", "Asuntojen reaalihintojen kasvu", "gmd", "rHPI", "kasvu10", 0, KASVU),
      m("luotto", "Yksityinen luotto", "tayd", "jst_luotto", "taso", 0, PROS),
      m("kotit", "Kotitalouksien luotto", "tayd", "jst_kotit", "taso", 0, PROS),
      m("ltd", "Lainat / talletukset", "tayd", "jst_ltd", "taso", 0, "%"),
    ],
  },
  {
    id: "tulonjako",
    nimi: "Tulonjako",
    mittarit: [
      m("top10", "Ylimmän 10 %:n tulo-osuus", "tayd", "wid_top10", "taso", 0, "%"),
      m("top1", "Ylimmän 1 %:n tulo-osuus", "tayd", "wid_top1", "taso", 0, "%"),
      m("bot50", "Alimman 50 %:n tulo-osuus", "tayd", "wid_bot50", "taso", 0, "%"),
      m("w10", "Ylimmän 10 %:n varallisuusosuus", "tayd", "wid_w10", "taso", 0, "%"),
      m("labsh", "Työn tulo-osuus", "tayd", "pwt_labsh", "taso", 0, PROS),
    ],
  },
  {
    id: "vaesto",
    nimi: "Väestö ja terveys",
    mittarit: [
      m("elinaika", "Elinajanodote", "tayd", "gm_elinaika", "taso", 1, "vuotta"),
      m(
        "lapsikuol",
        "Alle 5-vuotiaiden kuolleisuus",
        "tayd",
        "gm_lapsikuol",
        "log",
        -1,
        "/ 1 000 syntynyttä",
      ),
      m("tfr", "Kokonaishedelmällisyys", "tayd", "gm_tfr", "taso", 0, "lasta / nainen"),
      m("ika65", "65 vuotta täyttäneiden osuus", "tayd", "ika65", "taso", 0, "% väestöstä"),
      m("muutto", "Nettomuutto", "tayd", "nettomuutto", "taso", 0, "‰"),
    ],
  },
  {
    id: "ymparisto",
    nimi: "Ympäristö ja energia",
    mittarit: [
      m("co2", "Hiilidioksidipäästöt asukasta kohden", "tayd", "owid_co2", "taso", 0, "t / asukas"),
      m(
        "energia",
        "Energiankulutus asukasta kohden",
        "tayd",
        "owid_energia",
        "taso",
        0,
        "kWh / asukas",
      ),
    ],
  },
];
export const MITTARIT: Mittari[] = KLUSTERIT.flatMap((k) => k.mittarit);
export const OLETUS = new Set(MITTARIT.map((x) => x.id));

function raaka(x: Mittari, maa: Maa, vuosi: number): number | null {
  return x.lahde === "gmd" ? arvo(maa, x.sarja, vuosi) : tArvo(maa, x.sarja, vuosi);
}

/** Mittarin arvo maalle ja vuodelle muunnoksen jälkeen (log-muunnos tehdään vasta erossa). */
export function mittariArvo(x: Mittari, maa: Maa, vuosi: number): number | null {
  if (x.muunnos !== "kasvu10") return raaka(x, maa, vuosi);
  const a = raaka(x, maa, vuosi);
  const b = raaka(x, maa, vuosi - 10);
  return a !== null && b !== null && a > 0 && b > 0 ? (100 * Math.log(a / b)) / 10 : null;
}

export function verrokki(x: Mittari, maat: Maa[], vuosi: number): number | null {
  let s = 0;
  for (const maa of maat) {
    const v = mittariArvo(x, maa, vuosi);
    if (v === null) return null;
    s += v;
  }
  return maat.length ? s / maat.length : null;
}

/** Suomi − verrokki; log-muunnoksella 100·ln(Suomi/verrokki). */
export function ero(x: Mittari, maat: Maa[], vuosi: number): number | null {
  const f = mittariArvo(x, "FIN", vuosi);
  const v = verrokki(x, maat, vuosi);
  if (f === null || v === null) return null;
  if (x.muunnos === "log") return f > 0 && v > 0 ? 100 * Math.log(f / v) : null;
  return f - v;
}

/** Arvotetulla mittarilla positiivinen = Suomi paremmin; arvottamattomalla positiivinen = Suomi korkeampi. */
export function suunnattu(x: Mittari, maat: Maa[], vuosi: number): number | null {
  const e = ero(x, maat, vuosi);
  return e === null ? null : (x.suunta || 1) * e;
}

export type Verrokki = "SWE" | "DNK" | "NOR";
export type Ruudukko = {
  vertailut: Maa[][];
  /** g[vertailu][mittari-id][vuosi-indeksi] */
  g: Record<string, (number | null)[]>[];
  /** rivikohtainen asteikko */
  q: Record<string, number>;
};

export function ruudukko(verrokit: Verrokki[], erikseen: boolean): Ruudukko {
  const vertailut: Maa[][] = erikseen ? verrokit.map((v) => [v]) : [verrokit];
  const g = vertailut.map((v) =>
    Object.fromEntries(MITTARIT.map((x) => [x.id, VUODET.map((y) => suunnattu(x, v, y))])),
  );
  const q = Object.fromEntries(
    MITTARIT.map((x) => [
      x.id,
      persentiili90(g.flatMap((k) => k[x.id] ?? []).filter((v): v is number => v !== null)),
    ]),
  );
  return { vertailut, g, q };
}

export type KlusteriArvo =
  | { tyyppi: "osuus"; p: number; n: number; arvo: number }
  | { tyyppi: "neutraali"; n: number; arvo: number };

/** Klusterin arvo vuoden indeksillä j valituista mittareista (docs/klusterinakyma.md, Klusteririvi). */
export function klusteriArvo(
  R: Ruudukko,
  k: number,
  klusteri: Klusteri,
  valitut: Set<string>,
  j: number,
): KlusteriArvo | null {
  const val = klusteri.mittarit.filter((x) => valitut.has(x.id));
  if (!val.length) return null;
  const arvotetut = val.filter((x) => x.suunta !== 0);
  if (arvotetut.length) {
    const xs = arvotetut.map((x) => R.g[k]?.[x.id]?.[j]).filter((v): v is number => v != null);
    if (xs.length < Math.ceil(arvotetut.length / 2)) return null;
    const p = xs.filter((v) => v > 0).length;
    return { tyyppi: "osuus", p, n: xs.length, arvo: p / xs.length };
  }
  const xs = val
    .map((x) => {
      const v = R.g[k]?.[x.id]?.[j];
      return v == null ? null : Math.max(-1, Math.min(1, v / (R.q[x.id] || 1)));
    })
    .filter((v): v is number => v !== null);
  if (xs.length < Math.ceil(val.length / 2)) return null;
  return { tyyppi: "neutraali", n: xs.length, arvo: xs.reduce((a, b) => a + b, 0) / xs.length };
}

/** Kaikkien valittujen arvotettujen mittarien osuus, joilla Suomi paremmin; vähintään neljä havaintoa. */
export function osuus(R: Ruudukko, k: number, valitut: Set<string>, j: number) {
  const xs = MITTARIT.filter((x) => x.suunta !== 0 && valitut.has(x.id))
    .map((x) => R.g[k]?.[x.id]?.[j])
    .filter((v): v is number => v != null);
  return xs.length >= 4 ? { p: xs.filter((v) => v > 0).length, n: xs.length } : null;
}

export function jakso(R: Ruudukko, k: number, valitut: Set<string>, a: number, b: number) {
  let s = 0;
  let n = 0;
  for (let y = a; y <= b; y++) {
    const o = osuus(R, k, valitut, y - ALKU);
    if (o) {
      s += o.p / o.n;
      n++;
    }
  }
  return n ? s / n : null;
}

const PART: Record<Verrokki, string> = { SWE: "Ruotsia", DNK: "Tanskaa", NOR: "Norjaa" };
const lista = (a: string[]) =>
  a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ja ${a[a.length - 1]}`;

/** Otsikko raitakartan kynnyksillä, kaikista valituista arvotetuista mittareista. */
export function otsikko(R: Ruudukko, verrokit: Verrokki[], valitut: Set<string>): string {
  const K = R.vertailut.length;
  const p70 = R.vertailut.map((_, k) => jakso(R, k, valitut, 1970, 1989) ?? 0);
  const p15 = R.vertailut.map((_, k) => jakso(R, k, valitut, 2015, 2024) ?? 0);
  let a: string;
  if (K === 1) {
    const who = lista(verrokit.map((v) => PART[v]));
    a =
      (p70[0] ?? 0) >= 0.5
        ? `Suomi kulki ${who} edellä 1970–1990.`
        : `Suomi oli ${who} jäljessä jo 1970–1990.`;
  } else {
    const ed = verrokit.filter((_, k) => (p70[k] ?? 0) >= 0.5).map((v) => PART[v]);
    const ja = verrokit.filter((_, k) => (p70[k] ?? 0) < 0.5).map((v) => PART[v]);
    a = !ja.length
      ? `Suomi kulki ${lista(ed)} edellä 1970–1990.`
      : !ed.length
        ? `Suomi oli ${lista(ja)} jäljessä jo 1970–1990.`
        : `Suomi kulki ${lista(ed)} edellä 1970–1990, ${lista(ja)} ei.`;
  }
  const mx = Math.max(...p15);
  const mn = Math.min(...p15);
  const b =
    mx < 0.2
      ? " Nyt se on jäljessä lähes kaikessa."
      : mx < 0.5
        ? mn < 0.2 && K > 1
          ? " Nyt se on jäljessä useimmissa tai lähes kaikessa."
          : " Nyt se on jäljessä useimmissa."
        : " Nyt se on edellä ainakin yhtä verrokkia useimmissa.";
  return a + b;
}

export const sama = (a: Set<string>, b: Set<string>) =>
  a.size === b.size && [...a].every((x) => b.has(x));
