import { arvo, type Maa } from "./pohjoismaat-macro";

// Säännöt: docs/raitakartta.md. Muutokset sinne ensin.
export const RAITA_DOC = "docs/raitakartta.md";
export const ALKU = 1870;
export const LOPPU = 2024;
export const VUODET = Array.from({ length: LOPPU - ALKU + 1 }, (_, i) => ALKU + i);

export type Rivi = {
  id: string;
  nimi: string;
  sarja: string;
  /** +1 suurempi parempi, −1 pienempi parempi, 0 ei arvoteta */
  suunta: 1 | -1 | 0;
  yksikko: string;
  ero: "pp" | "log";
  /** Peilin aikasarjan mittari, jos sellainen on */
  peili?: string;
};

export const RIVIT: Rivi[] = [
  {
    id: "kasvu",
    nimi: "Kasvu",
    sarja: "rGDP_pc",
    suunta: 1,
    yksikko: "% vuodessa, 10 v ka.",
    ero: "pp",
    peili: "rGDP_pc",
  },
  {
    id: "taso",
    nimi: "Tulotaso",
    sarja: "rGDP_pc_USD",
    suunta: 1,
    yksikko: "USD/asukas",
    ero: "log",
  },
  {
    id: "tyo",
    nimi: "Työttömyys",
    sarja: "unemp",
    suunta: -1,
    yksikko: "%",
    ero: "pp",
    peili: "unemp",
  },
  {
    id: "velka",
    nimi: "Julkinen velka",
    sarja: "govdebt_GDP",
    suunta: -1,
    yksikko: "% BKT:sta",
    ero: "pp",
    peili: "gen_govdebt_GDP",
  },
  {
    id: "rahoitus",
    nimi: "Julkinen rahoitusasema",
    sarja: "govdef_GDP",
    suunta: 1,
    yksikko: "% BKT:sta",
    ero: "pp",
    peili: "gen_govdef_GDP",
  },
  { id: "korko", nimi: "Pitkä korko", sarja: "ltrate", suunta: -1, yksikko: "%", ero: "pp" },
  { id: "infl", nimi: "Inflaatio", sarja: "infl", suunta: 0, yksikko: "% vuodessa", ero: "pp" },
  {
    id: "inv",
    nimi: "Investoinnit",
    sarja: "inv_GDP",
    suunta: 0,
    yksikko: "% BKT:sta",
    ero: "pp",
    peili: "inv_GDP",
  },
  {
    id: "vienti",
    nimi: "Vienti",
    sarja: "exports_GDP",
    suunta: 0,
    yksikko: "% BKT:sta",
    ero: "pp",
    peili: "exports_GDP",
  },
  { id: "vaihto", nimi: "Vaihtotase", sarja: "CA_GDP", suunta: 0, yksikko: "% BKT:sta", ero: "pp" },
  {
    id: "menot",
    nimi: "Julkiset menot",
    sarja: "govexp_GDP",
    suunta: 0,
    yksikko: "% BKT:sta",
    ero: "pp",
  },
];
export const ARVOTETUT = RIVIT.filter((r) => r.suunta !== 0).length;

export const VERROKKI_NIMET: Record<
  Exclude<Maa, "FIN">,
  { nimi: string; part: string; lyhyt: string }
> = {
  SWE: { nimi: "Ruotsi", part: "Ruotsia", lyhyt: "SE" },
  DNK: { nimi: "Tanska", part: "Tanskaa", lyhyt: "DK" },
  NOR: { nimi: "Norja", part: "Norjaa", lyhyt: "NO" },
};
export type Verrokki = keyof typeof VERROKKI_NIMET;

/** Rivin arvo maalle ja vuodelle. Kasvu on kymmenen vuoden keskimääräinen log-muutos. */
export function riviArvo(r: Rivi, maa: Maa, vuosi: number): number | null {
  if (r.id === "kasvu") {
    const a = arvo(maa, r.sarja, vuosi);
    const b = arvo(maa, r.sarja, vuosi - 10);
    return a !== null && b !== null && a > 0 && b > 0 ? (100 * Math.log(a / b)) / 10 : null;
  }
  return arvo(maa, r.sarja, vuosi);
}

export function verrokkiArvo(r: Rivi, maat: Maa[], vuosi: number): number | null {
  let s = 0;
  for (const m of maat) {
    const x = riviArvo(r, m, vuosi);
    if (x === null) return null;
    s += x;
  }
  return maat.length ? s / maat.length : null;
}

/** Suomi − verrokki (log-rivillä 100·ln-suhde). Etumerkki raakana, ei suunnalla kerrottuna. */
export function ero(r: Rivi, maat: Maa[], vuosi: number): number | null {
  const f = riviArvo(r, "FIN", vuosi);
  const m = verrokkiArvo(r, maat, vuosi);
  if (f === null || m === null) return null;
  if (r.ero === "log") return f > 0 && m > 0 ? 100 * Math.log(f / m) : null;
  return f - m;
}

/** Suunnalla kerrottu ero: arvotetulla rivillä positiivinen = Suomi paremmin. */
export function suunnattu(r: Rivi, maat: Maa[], vuosi: number): number | null {
  const e = ero(r, maat, vuosi);
  return e === null ? null : (r.suunta || 1) * e;
}

export type Ruudukko = {
  /** vertailut: keskiarvotilassa yksi, erillistilassa yksi per maa */
  vertailut: Maa[][];
  /** [vertailu][rivi][vuosi-indeksi] */
  g: (number | null)[][][];
  /** rivikohtainen asteikko */
  q: number[];
};

export function persentiili90(xs: number[]): number {
  const a = xs.map(Math.abs).sort((x, y) => x - y);
  if (!a.length) return 1;
  return a[Math.floor(0.9 * (a.length - 1))] || 1;
}

export function ruudukko(verrokit: Verrokki[], erikseen: boolean): Ruudukko {
  const vertailut: Maa[][] = erikseen ? verrokit.map((m) => [m]) : [verrokit];
  const g = vertailut.map((v) => RIVIT.map((r) => VUODET.map((y) => suunnattu(r, v, y))));
  const q = RIVIT.map((_, i) =>
    persentiili90(g.flatMap((k) => k[i] ?? []).filter((x): x is number => x !== null)),
  );
  return { vertailut, g, q };
}

/** Tummuus 0…1 värin sekoitukseen. */
export function tummuus(x: number, q: number): number {
  return Math.min(1, Math.abs(x) / q) ** 0.8;
}

/** Arvotetut rivit, joilla Suomi paremmin; null jos arvoja alle neljällä rivillä. */
export function osuus(r: Ruudukko, k: number, j: number): { p: number; n: number } | null {
  let p = 0;
  let n = 0;
  RIVIT.forEach((row, i) => {
    const x = r.g[k]?.[i]?.[j];
    if (row.suunta === 0 || x === null || x === undefined) return;
    n++;
    if (x > 0) p++;
  });
  return n >= 4 ? { p, n } : null;
}

export function jakso(r: Ruudukko, k: number, a: number, b: number): number | null {
  let s = 0;
  let n = 0;
  for (let y = a; y <= b; y++) {
    const o = osuus(r, k, y - ALKU);
    if (o) {
      s += o.p / o.n;
      n++;
    }
  }
  return n ? s / n : null;
}

const lista = (a: string[]) =>
  a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ja ${a[a.length - 1]}`;

/** Otsikko docs/raitakartta.md:n säännöllä. */
export function otsikko(r: Ruudukko, verrokit: Verrokki[]): string {
  const K = r.vertailut.length;
  const p70 = r.vertailut.map((_, k) => jakso(r, k, 1970, 1989) ?? 0);
  const p15 = r.vertailut.map((_, k) => jakso(r, k, 2015, 2024) ?? 0);
  let a: string;
  if (K === 1) {
    const who = lista(verrokit.map((m) => VERROKKI_NIMET[m].part));
    a =
      (p70[0] ?? 0) >= 0.5
        ? `Suomi kulki ${who} edellä 1970–1990.`
        : `Suomi oli ${who} jäljessä jo 1970–1990.`;
  } else {
    const ed = verrokit.filter((_, k) => (p70[k] ?? 0) >= 0.5).map((m) => VERROKKI_NIMET[m].part);
    const ja = verrokit.filter((_, k) => (p70[k] ?? 0) < 0.5).map((m) => VERROKKI_NIMET[m].part);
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
