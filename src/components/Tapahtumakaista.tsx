import { useMemo } from "react";
import { ALKU, KLUSTERIT, LOPPU, VUODET, type Ruudukko } from "@/lib/klusterit";
import {
  HALLITUKSET,
  IKKUNA,
  TAPAHTUMA_DOC,
  TAPAHTUMAT,
  TAVALLINEN,
  ikkuna,
  vuosittain,
  type Kaista,
  type Tapahtuma,
} from "@/lib/tapahtumakaista";

// Säännöt: docs/tapahtumakaista.md. Kaista kuvaa samanaikaisuutta, ei vaikutusta.
const N = VUODET.length;
export type IkkunaIdx = { a: number; t: number; b: number };

const KAISTAT: [Kaista, string, string][] = [
  ["laki", "Lait", "voimaantulo tai antaminen"],
  ["paatos", "Päätökset ja sokit", "päätökset ja ulkoiset sokit"],
];

const murto = (pvm: string) => {
  const [y, m, d] = pvm.split("-").map(Number);
  return (y ?? 0) + ((m ?? 1) - 1) / 12 + ((d ?? 1) - 1) / 365;
};
const x = (v: number) => `${(100 * (v - ALKU)) / N}%`;

export function Tapahtumakaista({
  sel,
  valittu,
  onValitse,
  onVuosi,
}: {
  sel: number;
  valittu: string | null;
  onValitse: (avain: string | null) => void;
  onVuosi: (j: number) => void;
}) {
  const ryhmat = useMemo(
    () => Object.fromEntries(KAISTAT.map(([k]) => [k, [...vuosittain(k).entries()]])),
    [],
  );
  const valittuT = TAPAHTUMAT.find((t) => t.avain === valittu);
  const hallitukset = HALLITUKSET.filter(
    (h) => (h.loppu ?? `${LOPPU + 1}`) >= `${ALKU}` && h.alku <= `${LOPPU + 1}`,
  );

  return (
    <>
      <div className="mt-5 border-t pt-3 text-sm font-semibold sm:col-span-2">
        Tapahtumat{" "}
        <span className="font-normal text-muted-foreground">
          · valitse merkki: kytketyt klusterit alleviivataan ja ±{IKKUNA} vuoden ikkunat
          kehystetään. Tumma merkki = kytketty johonkin klusteriin.
        </span>
      </div>
      {KAISTAT.map(([k, nimi, kuvaus]) => (
        <div key={k} className="contents">
          <div className="mt-2 text-sm sm:mt-1 sm:self-center sm:text-right">
            {nimi} <span className="block text-xs text-muted-foreground">{kuvaus}</span>
          </div>
          <div
            className="relative h-7 cursor-pointer sm:mt-1 sm:self-center"
            role="group"
            aria-label={`${nimi}, tapahtumat ${ALKU}–${LOPPU}`}
            onClick={(e) => {
              // Merkit ovat vuoden levyisiä; osoitin valitsee lähimmän tapahtumavuoden (±3 v).
              const r = e.currentTarget.getBoundingClientRect();
              const v = ALKU + ((e.clientX - r.left) / r.width) * N - 0.5;
              const ls = (ryhmat[k] ?? []).map(([y, ts]) => [Math.abs(y - v), ts] as const);
              const [d, ts] = ls.reduce((m, x) => (x[0] < m[0] ? x : m), [Infinity, []] as const);
              if (d > 3 || !ts.length) return;
              const on = valittuT?.kaista === k && valittuT.vuosi === ts[0]!.vuosi;
              onValitse(on ? null : ts[0]!.avain);
            }}
          >
            <div aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-border" />
            {(ryhmat[k] ?? []).map(([vuosi, ts]) => {
              const on = valittuT?.kaista === k && valittuT.vuosi === vuosi;
              const kyt = ts.some((t) => t.klusterit.length);
              return (
                <button
                  key={vuosi}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${vuosi}: ${ts.map((t) => t.nimi).join("; ")}`}
                  title={`${vuosi}: ${ts.map((t) => t.nimi).join("; ")}`}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" && e.key !== " ") return;
                    e.preventDefault();
                    e.stopPropagation();
                    onValitse(on ? null : ts[0]!.avain);
                  }}
                  className="group pointer-events-none absolute inset-y-0 flex items-center justify-center outline-none"
                  style={{ left: `${(100 * (vuosi - ALKU)) / N}%`, width: `${100 / N}%` }}
                >
                  <span
                    aria-hidden
                    className={`block rounded-full transition-[height] group-focus-visible:ring-2 group-focus-visible:ring-ring ${
                      kyt ? "bg-foreground" : "bg-muted-foreground/50"
                    } ${on ? "h-7 w-1.5 ring-2 ring-foreground ring-offset-2 ring-offset-background" : ts.length > 1 ? "h-5 w-1" : "h-4 w-0.5"}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="mt-2 text-sm sm:mt-1 sm:self-center sm:text-right">
        Hallitukset{" "}
        <span className="block text-xs text-muted-foreground">
          {(() => {
            const v = ALKU + sel;
            const h = HALLITUKSET.find(
              (h) => h.alku <= `${v}-07-01` && (!h.loppu || `${v}-07-01` < h.loppu),
            );
            return h ? `${v}: ${h.nimi}` : "1917 alkaen";
          })()}
        </span>
      </div>
      <div className="relative h-3 overflow-hidden rounded-sm sm:mt-1 sm:self-center">
        {hallitukset.map((h, i) => {
          const a = Math.max(ALKU, murto(h.alku));
          const b = Math.min(LOPPU + 1, h.loppu ? murto(h.loppu) : LOPPU + 1);
          return (
            <button
              key={h.nro}
              type="button"
              tabIndex={-1}
              title={`${h.nimi} ${h.alku.slice(0, 4)}–${h.loppu ? h.loppu.slice(0, 4) : ""}`}
              aria-label={h.nimi}
              onClick={() => onVuosi(Math.floor(a) - ALKU)}
              className={`absolute inset-y-0 border-r border-background ${i % 2 ? "bg-muted-foreground/45" : "bg-muted-foreground/25"}`}
              style={{ left: x(a), width: `${(100 * (b - a)) / N}%` }}
            />
          );
        })}
      </div>
    </>
  );
}

const pp = (v: number) => `${Math.round(100 * v)} %`;
const luku = (v: number) =>
  (Math.round(v * 100) / 100)
    .toLocaleString("fi-FI", { minimumFractionDigits: 2 })
    .replace("-", "−");

export function TapahtumaKortti({
  tapahtuma: t,
  R,
  valitut,
  nimet,
  onValitse,
}: {
  tapahtuma: Tapahtuma;
  R: Ruudukko;
  valitut: Set<string>;
  nimet: string[];
  onValitse: (avain: string | null) => void;
}) {
  const samat = TAPAHTUMAT.filter((x) => x.kaista === t.kaista && x.vuosi === t.vuosi);
  const K = R.vertailut.length;
  return (
    <div
      aria-live="polite"
      className="mt-4 rounded-xl border-2 border-foreground/70 bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {t.tyyppi} · lähteen varassa
          </p>
          <h3 className="mt-1 font-display text-2xl leading-tight">{t.nimi}</h3>
        </div>
        <button
          type="button"
          className="min-h-11 rounded-full border px-4 text-sm"
          onClick={() => onValitse(null)}
        >
          Poista valinta
        </button>
      </div>
      {samat.length > 1 && (
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <span className="self-center text-muted-foreground">Samana vuonna:</span>
          {samat.map((x) => (
            <button
              key={x.avain}
              type="button"
              aria-pressed={x.avain === t.avain}
              onClick={() => onValitse(x.avain)}
              className={`rounded-full border px-3 py-1 text-left ${x.avain === t.avain ? "border-foreground" : "text-muted-foreground"}`}
            >
              {x.nimi.length > 60 ? `${x.nimi.slice(0, 58)}…` : x.nimi}
            </button>
          ))}
        </div>
      )}
      {t.teksti && <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{t.teksti}</p>}

      <h4 className="mt-4 font-semibold">
        Kytketyt klusterit{" "}
        <span className="text-sm font-normal text-muted-foreground">
          tulkinta
          {t.peruste.length
            ? t.peruste[0] === "käsin"
              ? ", käsin tehty kytkentä"
              : `, nimessä: ${t.peruste.map((p) => `”${p}”`).join(", ")}`
            : ""}
        </span>
      </h4>
      {!t.klusterit.length ? (
        <p className="mt-1 text-sm text-muted-foreground">
          Ei kytketty mihinkään klusteriin: nimessä ei ole sääntöjen sanoja ({TAPAHTUMA_DOC}).
        </p>
      ) : (
        <ul className="mt-2 grid gap-x-8 gap-y-3 md:grid-cols-2">
          {t.klusterit.map((id) => {
            const kl = KLUSTERIT.find((k) => k.id === id)!;
            return (
              <li key={id} className="text-sm">
                <strong>{kl.nimi}</strong>
                {R.vertailut.map((_, k) => {
                  const i = ikkuna(R, k, id, valitut, t.vuosi);
                  const pre = K > 1 ? `${nimet[k]}: ` : "";
                  if (!i)
                    return (
                      <span key={k} className="block text-muted-foreground">
                        {pre}ei laskettavissa (klusterilla liian vähän arvoja ikkunoissa
                        {t.vuosi + IKKUNA > LOPPU ? " tai ikkuna ulottuu aineiston yli" : ""})
                      </span>
                    );
                  const os = i.tyyppi === "osuus";
                  const d = i.jalkeen - i.ennen;
                  return (
                    <span key={k} className="block">
                      {pre}
                      {os ? "paremmin " : "suhteellinen ero "}
                      <span className="tabular-nums">
                        {os ? pp(i.ennen) : luku(i.ennen)} → {os ? pp(i.jalkeen) : luku(i.jalkeen)}
                      </span>{" "}
                      <span className="text-muted-foreground">
                        ({t.vuosi - IKKUNA}–{t.vuosi - 1} → {t.vuosi + 1}–{t.vuosi + IKKUNA})
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {Math.abs(d) < 1e-9
                          ? "Ei muutosta."
                          : `Muutos suurempi kuin ${Math.round(100 * i.persentiili)} %:ssa kaikista ${i.n} kymmenen vuoden ikkunasta${
                              i.persentiili < TAVALLINEN ? " – tavallista vaihtelua." : "."
                            }`}
                      </span>
                    </span>
                  );
                })}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-4 text-xs text-muted-foreground">
        <strong className="text-foreground">Samanaikaisuus, ei vaikutusarvio.</strong> Ikkuna ±
        {IKKUNA} v ilman tapahtumavuotta; vertailukohtana kaikki saman klusterin ikkunat. Monien
        lakien vaikutus näkyisi vasta vuosikymmenten päästä, jos ollenkaan. Säännöt: {TAPAHTUMA_DOC}
        .
      </p>
    </div>
  );
}
