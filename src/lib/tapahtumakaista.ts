// Tapahtumakaista klusterikartan alle. Säännöt: docs/tapahtumakaista.md (muutokset sinne ensin).
// Aineisto: src/data/tapahtumat.json (scripts/tapahtumakaista/build.py, Turso, vain luku).
import raw from "@/data/tapahtumat.json";
import { ALKU, KLUSTERIT, LOPPU, klusteriArvo, type Ruudukko } from "./klusterit";

export const TAPAHTUMA_DOC = "docs/tapahtumakaista.md";

type Laki = {
  id: string;
  vuosi: number;
  pvm: string | null;
  laji: "voimaan" | "annettu";
  tyyppi: string;
  nimi: string;
  huom: string;
};
type Paatos = {
  id: string;
  vuosi: number;
  laji: "päätös" | "ulkoinen";
  nimi: string;
  kuvaus: string;
  naytto: string;
  tulos: string | null;
};
export type Hallitus = { nro: number; nimi: string; alku: string; loppu: string | null };

export type Kaista = "laki" | "paatos";
export type Tapahtuma = {
  /** yksilöllinen avain: kaista:id */
  avain: string;
  kaista: Kaista;
  vuosi: number;
  nimi: string;
  /** lyhyt kuvaus tyypistä, esim. "voimaan 1.1.1972" */
  tyyppi: string;
  teksti: string;
  klusterit: string[];
  /** kytkennän peruste: osunut sana tai "käsin" */
  peruste: string[];
};

const D = raw as { lahde: string; lait: Laki[]; paatokset: Paatos[]; hallitukset: Hallitus[] };
export const T_LAHDE = D.lahde;

/** Lakien sanasäännöt (docs/tapahtumakaista.md, taulukko). Kaikki osumat kytketään. */
export const SANAT: Record<string, string[]> = {
  tyo: ["työ", "vuosiloma", "irtolai", "palkkaus", "palkollis"],
  tuottavuus: ["koulu", "oppivelvollis", "ammatilli", "ammattioppil"],
  vaesto: [
    "äitiys",
    "neuvol",
    "kansanterveys",
    "terveydenhuol",
    "sairaala",
    "lääkärinhoi",
    "lapsilisä",
    "päivähoi",
    "varhaiskasvatus",
    "avioliitto",
    "isyys",
    "lastensuojelu",
    "sairausvakuutus",
  ],
  tulonjako: [
    "eläke",
    "huoltoapu",
    "sosiaalihuolto",
    "perustulo",
    "vaivais",
    "työttömyy",
    "tapaturmavakuutus",
    "vammais",
  ],
  julkinen: ["vero", "kehysmenettely", "rahoituksesta"],
  rahoitus: ["konkurssi", "ulosotto", "asuntolain"],
  kasvu: ["elinkeino", "kauppa", "saha", "maanhankinta", "vuokra-alue"],
};

/** Päätösten ja sokkien käsin tehty kytkentä. */
export const KASIN: Record<string, string[]> = {
  D01: ["vaesto"],
  D02: ["julkinen"],
  D03: ["tuottavuus"],
  D04: ["ulkoinen"],
  X01: ["ulkoinen", "kasvu"],
  X02: ["rahoitus", "kasvu"],
};

const JARJ = KLUSTERIT.map((k) => k.id);

export function kytke(nimi: string): { klusterit: string[]; peruste: string[] } {
  const n = nimi.toLowerCase();
  const klusterit: string[] = [];
  const peruste: string[] = [];
  for (const id of JARJ) {
    const osu = (SANAT[id] ?? []).filter((s) => n.includes(s));
    if (osu.length) {
      klusterit.push(id);
      peruste.push(...osu.filter((s) => !peruste.includes(s)));
    }
  }
  return { klusterit, peruste };
}

const pvm = (s: string | null) => {
  if (!s) return "";
  const [y, m, d] = s.split("-").map(Number);
  return ` ${d}.${m}.${y}`;
};

export const TAPAHTUMAT: Tapahtuma[] = [
  ...D.lait.map((l): Tapahtuma => {
    const k = kytke(l.nimi);
    return {
      avain: `laki:${l.id}`,
      kaista: "laki",
      vuosi: l.vuosi,
      nimi: l.nimi,
      tyyppi: `${l.laji === "voimaan" ? "voimaan" : "annettu"}${l.pvm ? pvm(l.pvm) : ` ${l.vuosi}`} · ${l.id}`,
      teksti: l.huom,
      ...k,
    };
  }),
  ...D.paatokset.map((p): Tapahtuma => ({
    avain: `paatos:${p.id}`,
    kaista: "paatos",
    vuosi: p.vuosi,
    nimi: p.nimi,
    tyyppi: `${p.laji === "päätös" ? "päätös" : "ulkoinen sokki"} ${p.vuosi} · ${p.id}`,
    teksti: p.kuvaus,
    klusterit: KASIN[p.id] ?? [],
    peruste: KASIN[p.id] ? ["käsin"] : [],
  })),
].filter((t) => t.vuosi >= ALKU && t.vuosi <= LOPPU);

/** Tapahtumat vuosittain kaistalla. */
export function vuosittain(kaista: Kaista): Map<number, Tapahtuma[]> {
  const m = new Map<number, Tapahtuma[]>();
  for (const t of TAPAHTUMAT.filter((x) => x.kaista === kaista)) {
    const a = m.get(t.vuosi) ?? [];
    a.push(t);
    m.set(t.vuosi, a);
  }
  return m;
}

export const HALLITUKSET: Hallitus[] = D.hallitukset;

/** Hallitus, joka istui vuoden puolivälissä (1.7.). */
export function hallitus(vuosi: number): Hallitus | null {
  const p = `${vuosi}-07-01`;
  return HALLITUKSET.find((h) => h.alku <= p && (h.loppu === null || p < h.loppu)) ?? null;
}

// ---- Ikkuna ja perustaso ----------------------------------------------------

export const IKKUNA = 5;
export const MIN_VUODET = 3;

function arvo(R: Ruudukko, k: number, kl: string, valitut: Set<string>, j: number) {
  const klusteri = KLUSTERIT.find((x) => x.id === kl);
  if (!klusteri || j < 0 || j > LOPPU - ALKU) return null;
  return klusteriArvo(R, k, klusteri, valitut, j);
}

function ka(R: Ruudukko, k: number, kl: string, valitut: Set<string>, a: number, b: number) {
  const xs: number[] = [];
  let tyyppi: "osuus" | "neutraali" | null = null;
  for (let y = a; y <= b; y++) {
    const v = arvo(R, k, kl, valitut, y - ALKU);
    if (v) {
      xs.push(v.arvo);
      tyyppi = v.tyyppi;
    }
  }
  return xs.length >= MIN_VUODET ? { ka: xs.reduce((s, x) => s + x, 0) / xs.length, tyyppi } : null;
}

export type Ikkuna = {
  ennen: number;
  jalkeen: number;
  delta: number;
  tyyppi: "osuus" | "neutraali";
  /** osuus kaikista ikkunoista, joissa |Δ| oli pienempi */
  persentiili: number;
  /** vertailuikkunoiden määrä */
  n: number;
};

export function muutos(R: Ruudukko, k: number, kl: string, valitut: Set<string>, t: number) {
  const e = ka(R, k, kl, valitut, t - IKKUNA, t - 1);
  const j = ka(R, k, kl, valitut, t + 1, t + IKKUNA);
  if (!e || !j || e.tyyppi !== j.tyyppi || !j.tyyppi) return null;
  return { ennen: e.ka, jalkeen: j.ka, delta: j.ka - e.ka, tyyppi: j.tyyppi };
}

/** Kaikkien vuosien Δ samasta klusterista ja vertailusta (perustaso). */
export function perustaso(R: Ruudukko, k: number, kl: string, valitut: Set<string>): number[] {
  const out: number[] = [];
  for (let s = ALKU; s <= LOPPU; s++) {
    const m = muutos(R, k, kl, valitut, s);
    if (m) out.push(m.delta);
  }
  return out;
}

export function ikkuna(
  R: Ruudukko,
  k: number,
  kl: string,
  valitut: Set<string>,
  t: number,
): Ikkuna | null {
  const m = muutos(R, k, kl, valitut, t);
  if (!m) return null;
  const kaikki = perustaso(R, k, kl, valitut);
  const pienempi = kaikki.filter((d) => Math.abs(d) < Math.abs(m.delta)).length;
  return { ...m, persentiili: pienempi / kaikki.length, n: kaikki.length };
}

export const TAVALLINEN = 0.8;
