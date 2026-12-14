// Seisminen profiili: Pohjoismaiden kriisit tapahtuma-ajassa t−3…t+10.
// Säännöt kirjattu ennen laskentaa: docs/seisminen-profiili.md. Tutkiva näkymä, ei ennalta rekisteröity testi.
import { arvo, type Maa } from "./pohjoismaat-macro";

export const SEISMINEN_DOC =
  "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/seisminen-profiili.md";

export type Suunta = "lasku" | "nousu" | "ei";
export type Mittari = {
  id: string;
  nimi: string;
  lyhyt: string;
  esitys: "indeksi" | "muutos";
  haitta: Suunta;
  yksikko: string;
};

export const MITTARIT: Mittari[] = [
  {
    id: "rGDP_pc",
    nimi: "BKT asukasta kohden",
    lyhyt: "Kasvu",
    esitys: "indeksi",
    haitta: "lasku",
    yksikko: "indeksi, t−1 = 100",
  },
  {
    id: "unemp",
    nimi: "Työttömyysaste",
    lyhyt: "Työttömyys",
    esitys: "muutos",
    haitta: "nousu",
    yksikko: "%-yks.",
  },
  {
    id: "inv_GDP",
    nimi: "Investoinnit / BKT",
    lyhyt: "Investoinnit",
    esitys: "muutos",
    haitta: "lasku",
    yksikko: "%-yks. BKT:sta",
  },
  {
    id: "exports_GDP",
    nimi: "Vienti / BKT",
    lyhyt: "Vienti",
    esitys: "muutos",
    haitta: "lasku",
    yksikko: "%-yks. BKT:sta",
  },
  {
    id: "gen_govdebt_GDP",
    nimi: "Julkinen velka / BKT",
    lyhyt: "Velka",
    esitys: "muutos",
    haitta: "nousu",
    yksikko: "%-yks. BKT:sta",
  },
  {
    id: "ltrate",
    nimi: "Pitkä korko",
    lyhyt: "Korko",
    esitys: "muutos",
    haitta: "ei",
    yksikko: "%-yks.",
  },
];

export type Kriisi = {
  id: string;
  nimi: string;
  t0: number;
  viimeinen: number;
  trendiAlku: number;
};

/** Viimeinen seurantavuosi: t+10, mutta ennen sotavuosia ja enintään 2024. */
export const KRIISIT: Kriisi[] = [
  { id: "1930", nimi: "1930-luvun lama", t0: 1930, viimeinen: 1938, trendiAlku: 1920 },
  { id: "1974", nimi: "Öljykriisi", t0: 1974, viimeinen: 1984, trendiAlku: 1963 },
  { id: "1990", nimi: "1990-luvun pankkikriisi", t0: 1990, viimeinen: 2000, trendiAlku: 1979 },
  { id: "2008", nimi: "Finanssikriisi", t0: 2008, viimeinen: 2018, trendiAlku: 1997 },
  { id: "2020", nimi: "Pandemia", t0: 2020, viimeinen: 2024, trendiAlku: 2009 },
];

export const MAAT: { id: Maa; nimi: string }[] = [
  { id: "FIN", nimi: "Suomi" },
  { id: "SWE", nimi: "Ruotsi" },
  { id: "DNK", nimi: "Tanska" },
  { id: "NOR", nimi: "Norja" },
];

export const OFFSETS = Array.from({ length: 14 }, (_, i) => i - 3); // −3…+10

export const VAIHEET = [
  { nimi: "Sokkivaihe", alku: 0, loppu: 2 },
  { nimi: "Pohjakosketus", alku: 3, loppu: 5 },
  { nimi: "Jälkiaalto", alku: 5, loppu: 10 },
];

function vuosimuutos(maa: Maa, m: Mittari, y: number): number | null {
  const a = arvo(maa, m.id, y),
    b = arvo(maa, m.id, y - 1);
  if (a === null || b === null) return null;
  if (m.esitys === "indeksi") return a > 0 && b > 0 ? 100 * Math.log(a / b) : null;
  return a - b;
}

/** Tavallinen vuosimuutos τ: vuosimuutoksen itseisarvon mediaani 1950–2024. */
export function tau(maa: Maa, m: Mittari): number | null {
  const v: number[] = [];
  for (let y = 1950; y <= 2024; y++) {
    const d = vuosimuutos(maa, m, y);
    if (d !== null) v.push(Math.abs(d));
  }
  if (v.length < 10) return null;
  v.sort((a, b) => a - b);
  const i = Math.floor(v.length / 2);
  return v.length % 2 ? v[i]! : (v[i - 1]! + v[i]!) / 2;
}

/** Esitysarvo: indeksi (t−1 = 100) tai muutos t−1:stä. */
export function esitys(maa: Maa, m: Mittari, k: Kriisi, off: number): number | null {
  const y = k.t0 + off;
  if (y > k.viimeinen) return null;
  const base = arvo(maa, m.id, k.t0 - 1),
    v = arvo(maa, m.id, y);
  if (base === null || v === null) return null;
  if (m.esitys === "indeksi") return base > 0 ? (100 * v) / base : null;
  return v - base;
}

/** Haitallinen poikkeama lähtövuodesta (positiivinen = haitallinen). Indeksillä %-yksiköinä. */
export function haitta(maa: Maa, m: Mittari, k: Kriisi, off: number): number | null {
  const e = esitys(maa, m, k, off);
  if (e === null) return null;
  const d = m.esitys === "indeksi" ? e - 100 : e;
  if (m.haitta === "lasku") return -d;
  if (m.haitta === "nousu") return d;
  return Math.abs(d);
}

/** Seismogrammi: haitallinen poikkeama tavallisina vuosimuutoksina. */
export function seismo(maa: Maa, m: Mittari, k: Kriisi, off: number): number | null {
  const h = haitta(maa, m, k, off),
    t = tau(maa, m);
  if (h === null || t === null || t === 0) return null;
  return h / t;
}

/** Reaktiovuosi: ensimmäinen t0…t+5, jona haitallinen poikkeama > 2τ. null = ei reagoinut, undefined = ei dataa. */
export function reaktio(maa: Maa, m: Mittari, k: Kriisi): number | null | undefined {
  const t = tau(maa, m);
  if (t === null) return undefined;
  let any = false;
  for (let off = 0; off <= 5; off++) {
    const h = haitta(maa, m, k, off);
    if (h === null) continue;
    any = true;
    if (h > 2 * t) return off;
  }
  return any ? null : undefined;
}

/** Palautuminen vuonna t+k (k = 5 tai 10). null = ei dataa. Korkoa ei lasketa. */
export function palautui(maa: Maa, m: Mittari, k: Kriisi, off: number): boolean | null {
  if (m.haitta === "ei") return null;
  if (m.esitys === "indeksi") {
    const e = esitys(maa, m, k, off);
    return e === null ? null : e >= 100;
  }
  const h = haitta(maa, m, k, off),
    t = tau(maa, m);
  if (h === null || t === null) return null;
  return h <= t;
}

export function palautumisaste(maa: Maa, k: Kriisi, off: number) {
  const r = MITTARIT.filter((m) => m.haitta !== "ei").map((m) => ({
    id: m.id,
    ok: palautui(maa, m, k, off),
  }));
  const known = r.filter((x) => x.ok !== null);
  return {
    palautui: known.filter((x) => x.ok).length,
    n: known.length,
    puuttuu: r.filter((x) => x.ok === null).map((x) => x.id),
  };
}

/** Kasvun ero kriisiä edeltäneestä urasta vuonna t+off, %-yks. (100 × log-ero). */
export function uraero(maa: Maa, k: Kriisi, off: number): number | null {
  const y = k.t0 + off;
  if (y > k.viimeinen) return null;
  const base = arvo(maa, "rGDP_pc", k.t0 - 1),
    first = arvo(maa, "rGDP_pc", k.trendiAlku),
    v = arvo(maa, "rGDP_pc", y);
  if (base === null || first === null || v === null) return null;
  const g = Math.log(base / first) / (k.t0 - 1 - k.trendiAlku);
  return 100 * (Math.log(v / base) - (off + 1) * g);
}

/** Kriisiä edeltävän uran jatke indeksinä (t−1 = 100), kasvupaneelin katkoviivaksi. */
export function ura(maa: Maa, k: Kriisi, off: number): number | null {
  const base = arvo(maa, "rGDP_pc", k.t0 - 1),
    first = arvo(maa, "rGDP_pc", k.trendiAlku);
  if (base === null || first === null || k.t0 + off > k.viimeinen) return null;
  const g = Math.log(base / first) / (k.t0 - 1 - k.trendiAlku);
  return 100 * Math.exp((off + 1) * g);
}

/** Maan oma BKT-huippu kriisin ympärillä (t−2…t+1): viimeinen vuosi ennen laskua. */
export function omaHuippu(maa: Maa, k: Kriisi): number | null {
  for (let y = k.t0 - 2; y <= k.t0 + 1; y++) {
    const a = arvo(maa, "rGDP_pc", y),
      b = arvo(maa, "rGDP_pc", y + 1);
    if (a !== null && b !== null && b < a) return y;
  }
  return null;
}

/** Reaktiojärjestys: mittarit reaktiovuoden mukaan (reagoimattomat loppuun). */
export function jarjestys(maa: Maa, k: Kriisi) {
  return MITTARIT.map((m) => ({ m, r: reaktio(maa, m, k) }))
    .filter((x) => x.r !== undefined)
    .sort((a, b) => (a.r ?? 99) - (b.r ?? 99));
}
