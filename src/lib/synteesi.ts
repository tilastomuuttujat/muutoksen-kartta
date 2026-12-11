/**
 * /synteesi: synteesipilotin vastakokeet (kysymykset 1 ja 4) lukijalle.
 * Data: src/data/synteesi-pilotti.json (scripts/synteesi/build.py), säännöt docs/synteesi-pilotti.md.
 * Kaikki sivun tekstin luvut tulevat tästä tiedostosta, ja synteesi.test.ts tarkistaa ne.
 */
import data from "@/data/synteesi-pilotti.json";

export type Pt = [number, number];
type Corr = {
  k: number;
  n: number;
  r: number | null;
  p2: number | null;
  p1: number | null;
  ika?: string;
  q?: number;
};

export const Q1 = data.q1;
export const Q4 = data.q4;

/** Muotoilu suomalaisittain: desimaalipilkku ja miinusmerkki. */
export const num = (v: number, d = 0) =>
  v
    .toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d })
    .replace("-", "−");
/** Suhdeluku (0,123) prosentteina. */
export const pct = (v: number, d = 0) => num(v * 100, d) + " %";
/** Log-muutos likimääräisinä prosentteina (exp − 1). */
export const logPct = (v: number, d = 0) => (v > 0 ? "+" : "") + pct(Math.exp(v) - 1, d);

export const pts = (rows: number[][]): Pt[] => rows.map(([y, v]) => [y!, v!]);

/** Kysymys 1: eriytymisen kaksi osaa ja niiden osuudet (summa = d). */
export function q1Parts() {
  const v = Q1.V1;
  return [
    {
      id: "osuus",
      label: "Kotitalouksien tulon osuus BKT:sta kasvoi",
      value: v.tulo_osuus_termi,
      share: v.tulo_osuus_termi / v.eriytyminen_d,
    },
    {
      id: "hinta",
      label: "Hintaero (BKT:n hinnat vs. elinkustannukset)",
      value: v.hintaero_termi,
      share: v.hintaero_termi / v.eriytyminen_d,
    },
  ];
}

/** Kysymys 1: tulolajien panokset nimelliseen kasvuun, suurimmasta pienimpään itseisarvoltaan. */
export const INCOME_LABEL: Record<string, string> = {
  palkat: "Palkat",
  etuudet: "Sosiaalietuudet",
  verot: "Välittömät verot",
  muu: "Muu (omaisuustulot ym.)",
};
export function q1Contrib() {
  return Object.entries(Q1.V2.panokset)
    .map(([k, v]) => ({ id: k, label: INCOME_LABEL[k] ?? k, value: v as number }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
}

/** Kysymys 4: viivekorrelaatiot ikäryhmittäin (k < 0 = syntyvyys edeltää tuloa). */
export function lagRows(ika: "25_29" | "30_34") {
  const fwd = (Q4.V4_paa as Corr[]).filter((t) => t.ika === ika);
  const rev = (Q4.V5_kaanteinen as Corr[]).filter((t) => t.ika === ika);
  return [...rev, ...fwd].sort((a, b) => a.k - b.k);
}

/** Tanskan viiveet samalla menetelmällä (kuvaileva; vain valittu viive on testi). */
export function dkLagRows(ika: "25_29" | "30_34") {
  return (Q4.tanska_kaikki_kuvaileva as Corr[])
    .filter((t) => t.ika === ika)
    .sort((a, b) => a.k - b.k);
}

export const lagLabel = (k: number) =>
  k === 0 ? "samana vuonna" : k > 0 ? `tulo ${k} v edellä` : `syntyvyys ${-k} v edellä`;

/** TFR-muutos 2010→2024 maittain. */
export function tfrChange() {
  return (["FI", "SE", "NO", "DK"] as const).map((g) => {
    const v = Q4.V7[g];
    return {
      geo: g,
      from: v.tfr[0]!,
      to: v.tfr[1]!,
      income: v.nuorten_tulo_muutos as number | null,
    };
  });
}
