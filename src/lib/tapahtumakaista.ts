// Tapahtumat (lait, päätökset ja sokit, pankkikriisit, hallitukset). Valinta: docs/tapahtumakaista.md;
// käyttö poikkeamakäyrissä: docs/poikkeamakayrat.md.
// Aineisto: src/data/tapahtumat.json (scripts/tapahtumakaista/build.py, Turso, vain luku).
import raw from "@/data/tapahtumat.json";
import { ALKU, LOPPU } from "./klusterit";
import { T_KRIISIT } from "./pohjoismaat-taydennys";
import type { Maa } from "./pohjoismaat-macro";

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

export type Kaista = "laki" | "paatos" | "kriisi";
export type Tapahtuma = {
  /** yksilöllinen avain: kaista:id */
  avain: string;
  kaista: Kaista;
  vuosi: number;
  nimi: string;
  /** lyhyt kuvaus tyypistä, esim. "voimaan 1.1.1972" */
  tyyppi: string;
  teksti: string;
  /** vain kriiseillä: maa */
  maa?: Maa;
};

const D = raw as { lahde: string; lait: Laki[]; paatokset: Paatos[]; hallitukset: Hallitus[] };
export const T_LAHDE = D.lahde;

const pvm = (s: string | null) => {
  if (!s) return "";
  const [y, m, d] = s.split("-").map(Number);
  return ` ${d}.${m}.${y}`;
};

const MAANIMI: Record<Maa, string> = { FIN: "Suomi", SWE: "Ruotsi", DNK: "Tanska", NOR: "Norja" };

export const TAPAHTUMAT: Tapahtuma[] = [
  ...D.lait.map((l): Tapahtuma => ({
    avain: `laki:${l.id}`,
    kaista: "laki",
    vuosi: l.vuosi,
    nimi: l.nimi,
    tyyppi: `${l.laji === "voimaan" ? "voimaan" : "annettu"}${l.pvm ? pvm(l.pvm) : ` ${l.vuosi}`} · ${l.id}`,
    teksti: l.huom,
  })),
  ...D.paatokset.map((p): Tapahtuma => ({
    avain: `paatos:${p.id}`,
    kaista: "paatos",
    vuosi: p.vuosi,
    nimi: p.nimi,
    tyyppi: `${p.laji === "päätös" ? "päätös" : "ulkoinen sokki"} ${p.vuosi} · ${p.id}`,
    teksti: p.kuvaus,
  })),
  ...(Object.entries(T_KRIISIT) as [Maa, number[]][]).flatMap(([maa, vs]) =>
    vs.map((v): Tapahtuma => ({
      avain: `kriisi:${maa}:${v}`,
      kaista: "kriisi",
      vuosi: v,
      nimi: `Pankkikriisi alkaa: ${MAANIMI[maa]}`,
      tyyppi: `pankkikriisi ${v} · ${MAANIMI[maa]} · JST`,
      teksti: "",
      maa,
    })),
  ),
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
