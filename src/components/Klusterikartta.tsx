import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  ALKU,
  KLUSTERIT,
  KLUSTERI_DOC,
  MITTARIT,
  OLETUS,
  VUODET,
  ero,
  jakso,
  klusteriArvo,
  mittariArvo,
  osuus,
  otsikko,
  ruudukko,
  sama,
  verrokki,
  type Klusteri,
  type KlusteriArvo,
  type Mittari,
  type Ruudukko,
  type Verrokki,
} from "@/lib/klusterit";
import { tummuus } from "@/lib/raitakartta";
import { Tapahtumakaista, TapahtumaKortti, type IkkunaIdx } from "./Tapahtumakaista";
import { TAPAHTUMAT as KAISTAN_TAPAHTUMAT, hallitus } from "@/lib/tapahtumakaista";

// Kiinteät värit, jotta merkitys pysyy samana molemmissa teemoissa; sekoitetaan sivun taustaan.
const VARI = {
  hyva: "oklch(0.5 0.13 250)",
  huono: "oklch(0.6 0.16 42)",
  korkea: "oklch(0.55 0.1 195)",
  matala: "oklch(0.5 0.13 315)",
};
const PUUTTUU = "transparent";
// Puuttuva havainto näkyy läpinäkyvän värin alta viivoituksena.
const VIIVOITUS = "repeating-linear-gradient(135deg, var(--muted) 0 3px, transparent 3px 6px)";
const KAIKKI: Verrokki[] = ["SWE", "DNK", "NOR"];
const NIMI: Record<Verrokki, { nimi: string; lyhyt: string }> = {
  SWE: { nimi: "Ruotsi", lyhyt: "SE" },
  DNK: { nimi: "Tanska", lyhyt: "DK" },
  NOR: { nimi: "Norja", lyhyt: "NO" },
};
const TAPAHTUMAT: [number, string, string][] = [
  [1918, "sisällissota", "1918"],
  [1942, "sodat", "sodat"],
  [1991, "lama", "lama"],
  [2009, "finanssikriisi", "2008"],
];
const N = VUODET.length;

const sekoita = (c: string, a: number) =>
  `color-mix(in oklab, ${c} ${Math.round(100 * a)}%, var(--background))`;

function mittariVari(x: Mittari, v: number | null | undefined, q: number) {
  if (v == null) return PUUTTUU;
  const c = x.suunta ? (v > 0 ? VARI.hyva : VARI.huono) : v > 0 ? VARI.korkea : VARI.matala;
  return sekoita(c, tummuus(v, q));
}
function klusteriVari(a: KlusteriArvo | null) {
  if (!a) return PUUTTUU;
  const t = a.tyyppi === "osuus" ? 2 * a.arvo - 1 : a.arvo;
  const c =
    a.tyyppi === "osuus" ? (t > 0 ? VARI.hyva : VARI.huono) : t > 0 ? VARI.korkea : VARI.matala;
  // docs/klusterinakyma.md, muutos 14.12.2026: tummuus painotetaan arvotettujen havaintojen määrällä
  const paino = a.tyyppi === "osuus" ? Math.min(1, a.n / 3) : 1;
  return sekoita(c, Math.min(1, Math.abs(t)) ** 0.8 * paino);
}
/** Vuosivärit liukuväriksi; peräkkäiset samat värit yhdistetään. */
function liuku(varit: string[]) {
  const osat: string[] = [];
  let alku = 0;
  for (let j = 1; j <= varit.length; j++) {
    if (j === varit.length || varit[j] !== varit[alku]) {
      osat.push(
        `${varit[alku]} ${((100 * alku) / varit.length).toFixed(3)}% ${((100 * j) / varit.length).toFixed(3)}%`,
      );
      alku = j;
    }
  }
  return `linear-gradient(to right, ${osat.join(", ")})`;
}

const fi = (x: number, d = 1) => {
  const r = Math.round(x * 10 ** d) / 10 ** d;
  return (r === 0 ? 0 : r)
    .toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d })
    .replace("-", "−");
};
const merkki = (x: number, d = 1) => (Math.round(x * 10 ** d) > 0 ? "+" : "") + fi(x, d);
const pros = (x: number | null) => (x === null ? "–" : `${Math.round(100 * x)} %`);

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.max(200, Math.round(el.getBoundingClientRect().width)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function Raita({
  varit,
  sel,
  korkeus,
  onValitse,
  ohut = false,
  ikkuna,
}: {
  varit: string[][];
  sel: number;
  korkeus: number;
  onValitse: (j: number) => void;
  ohut?: boolean;
  ikkuna?: IkkunaIdx | null;
}) {
  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const j = Math.floor(((e.clientX - b.left) / b.width) * N);
    if (j >= 0 && j < N) onValitse(j);
  };
  return (
    <div
      className={`relative ${ohut ? "opacity-80" : ""} cursor-crosshair touch-pan-y`}
      onPointerDown={pick}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" || e.buttons) pick(e);
      }}
    >
      {ikkuna &&
        (
          [
            [ikkuna.a, ikkuna.t - 1],
            [ikkuna.t + 1, ikkuna.b],
          ] as const
        ).map(([a, b]) => (
          <div
            key={a}
            aria-hidden
            className="pointer-events-none absolute -inset-y-1 rounded-sm border border-dashed border-foreground/70"
            style={{
              left: `${(100 * Math.max(0, a)) / N}%`,
              width: `${(100 * (Math.min(N - 1, b) - Math.max(0, a) + 1)) / N}%`,
            }}
          />
        ))}
      {varit.map((v, k) => (
        <div
          key={k}
          className="mb-px"
          style={{ height: korkeus, background: `${liuku(v)}, ${VIIVOITUS}` }}
        />
      ))}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-y-0.5 border-x-2 border-foreground"
        style={{ left: `calc(${(100 * sel) / N}% - 1px)`, width: `calc(${100 / N}% + 2px)` }}
      />
    </div>
  );
}

function Osuusviiva({ R, valitut, sel }: { R: Ruudukko; valitut: Set<string>; sel: number }) {
  const [ref, W] = useWidth();
  const H = 56;
  const DASH = ["", "6 3", "2 3"];
  return (
    <div ref={ref}>
      <svg width={W} height={H + 22} className="block overflow-visible" aria-hidden>
        <rect x={0} y={0} width={W} height={H} fill="none" className="stroke-border" />
        <line
          x1={0}
          x2={W}
          y1={H / 2}
          y2={H / 2}
          strokeDasharray="3 4"
          className="stroke-muted-foreground"
          opacity={0.6}
        />
        {R.vertailut.map((_, k) => {
          const seg: string[][] = [];
          let pts: string[] = [];
          for (let j = 0; j < N; j++) {
            const o = osuus(R, k, valitut, j);
            if (o)
              pts.push(`${(((j + 0.5) / N) * W).toFixed(1)},${(H - (H * o.p) / o.n).toFixed(1)}`);
            else if (pts.length) {
              seg.push(pts);
              pts = [];
            }
          }
          if (pts.length) seg.push(pts);
          return seg.map((p, s) => (
            <polyline
              key={`${k}-${s}`}
              points={p.join(" ")}
              fill="none"
              strokeWidth={1.7}
              strokeDasharray={DASH[k]}
              strokeLinejoin="round"
              className="stroke-foreground"
            />
          ));
        })}
        <text x={4} y={12} fontSize={11} className="fill-muted-foreground">
          kaikki
        </text>
        <text x={4} y={H - 4} fontSize={11} className="fill-muted-foreground">
          ei mikään
        </text>
        <rect
          x={(sel / N) * W - 1}
          y={-2}
          width={W / N + 2}
          height={H + 4}
          fill="none"
          strokeWidth={2}
          className="stroke-foreground"
        />
        {VUODET.filter((v) => (v - ALKU) % (W < 500 ? 30 : 10) === 0).map((v) => (
          <text
            key={v}
            x={((v - ALKU) / N) * W}
            y={H + 17}
            textAnchor={v === ALKU ? "start" : "middle"}
            fontSize={12}
            className="fill-muted-foreground"
          >
            {v}
          </text>
        ))}
      </svg>
    </div>
  );
}

export function Klusterikartta({ onAvaa }: { onAvaa?: (mittari: string) => void }) {
  const [verrokit, setVerrokit] = useState<Verrokki[]>(["SWE", "DNK"]);
  const [erikseen, setErikseen] = useState(false);
  const [valitut, setValitut] = useState<Set<string>>(() => new Set(OLETUS));
  const [auki, setAuki] = useState<Set<string>>(() => new Set());
  const [sel, setSel] = useState(N - 1);
  const [tapahtuma, setTapahtuma] = useState<string | null>(null);
  const valittuT = KAISTAN_TAPAHTUMAT.find((t) => t.avain === tapahtuma) ?? null;
  const ikkunaIdx: IkkunaIdx | null = valittuT
    ? { a: valittuT.vuosi - ALKU - 5, t: valittuT.vuosi - ALKU, b: valittuT.vuosi - ALKU + 5 }
    : null;
  const kytketty = (id: string) => !!valittuT?.klusterit.includes(id);
  const valitseTapahtuma = (avain: string | null) => {
    setTapahtuma(avain);
    const t = KAISTAN_TAPAHTUMAT.find((x) => x.avain === avain);
    if (t) setSel(t.vuosi - ALKU);
  };
  const R = useMemo(() => ruudukko(verrokit, erikseen), [verrokit, erikseen]);
  const K = R.vertailut.length;
  const vuosi = ALKU + sel;
  const valitse = (j: number) => setSel(Math.max(0, Math.min(N - 1, j)));
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowLeft") valitse(sel - d);
    else if (e.key === "ArrowRight") valitse(sel + d);
    else return;
    e.preventDefault();
  };
  const toggleVerrokki = (v: Verrokki) => {
    const n = KAIKKI.filter((x) => (x === v ? !verrokit.includes(x) : verrokit.includes(x)));
    if (n.length) setVerrokit(n);
  };
  const toggleMittari = (id: string) => {
    const n = new Set(valitut);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setValitut(n);
  };
  const palauta = (kl: Klusteri) => {
    const n = new Set(valitut);
    kl.mittarit.forEach((x) => n.add(x.id));
    setValitut(n);
  };
  const toggleAuki = (id: string) => {
    const n = new Set(auki);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setAuki(n);
  };
  const kaikkiAuki = auki.size === KLUSTERIT.length;
  const muokattu = (kl: Klusteri) => kl.mittarit.some((x) => !valitut.has(x.id));
  const klVarit = (kl: Klusteri, v: Set<string>) =>
    R.vertailut.map((_, k) => VUODET.map((_, j) => klusteriVari(klusteriArvo(R, k, kl, v, j))));
  const mVarit = (x: Mittari) =>
    R.vertailut.map((_, k) =>
      VUODET.map((_, j) => mittariVari(x, R.g[k]?.[x.id]?.[j], R.q[x.id] ?? 1)),
    );
  const korkeus = K > 1 ? 7 : 14;
  const nimiV = (k: number) => (K > 1 ? NIMI[verrokit[k]!].nimi : null);

  return (
    <section aria-labelledby="klusteri-h" className="mb-10">
      <h2 id="klusteri-h" className="max-w-3xl font-display text-3xl leading-tight sm:text-4xl">
        {otsikko(R, verrokit, valitut)}
      </h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Yhdeksän klusteria, {MITTARIT.length} mittaria. Klusterin raita näyttää, kuinka suurella
        osalla sen arvotetuista mittareista Suomi oli sinä vuonna verrokkia paremmin: sininen =
        useimmilla, oranssi = harvoilla. Avaa klusteri nähdäksesi mittarit ja valitse, mitkä niistä
        lasketaan mukaan.
      </p>
      <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-3">
        {R.vertailut.map((v, k) => (
          <div key={v.join("-")}>
            <p className="font-display text-4xl leading-none">
              {pros(jakso(R, k, valitut, 1970, 1989))} →{" "}
              <span style={{ color: VARI.huono }}>{pros(jakso(R, k, valitut, 2015, 2024))}</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Verrokki {v.map((m) => NIMI[m as Verrokki].nimi).join(" + ")}
              {v.length > 1 ? " (keskiarvo)" : ""}: osuus valituista arvotetuista mittareista,
              joilla Suomi oli paremmin, 1970–1989 → 2015–2024
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="float-left mr-2 text-sm font-semibold text-muted-foreground">
            Verrokit
          </legend>
          {KAIKKI.map((v) => (
            <label
              key={v}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${verrokit.includes(v) ? "border-foreground" : ""}`}
            >
              <input
                type="checkbox"
                id={`kl-${v}`}
                className="size-4 accent-foreground"
                checked={verrokit.includes(v)}
                onChange={() => toggleVerrokki(v)}
              />
              {NIMI[v].nimi}
            </label>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="float-left mr-2 text-sm font-semibold text-muted-foreground">
            Ero
          </legend>
          {(
            [
              [false, "Keskiarvoon"],
              [true, "Kuhunkin erikseen"],
            ] as const
          ).map(([v, t]) => (
            <label
              key={t}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${erikseen === v ? "border-foreground" : ""}`}
            >
              <input
                type="radio"
                name="kl-tila"
                id={`kl-tila-${v ? "erikseen" : "ka"}`}
                className="size-4 accent-foreground"
                checked={erikseen === v}
                onChange={() => setErikseen(v)}
              />
              {t}
            </label>
          ))}
        </fieldset>
        <button
          className="min-h-11 rounded-full border px-4 text-sm"
          onClick={() => setAuki(kaikkiAuki ? new Set() : new Set(KLUSTERIT.map((k) => k.id)))}
        >
          {kaikkiAuki ? "Sulje kaikki klusterit" : "Avaa kaikki klusterit"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <i
            className="inline-block h-3 w-9 rounded-sm"
            style={{
              background: `linear-gradient(90deg, ${VARI.huono}, var(--background), ${VARI.hyva})`,
            }}
          />
          Suomi huonommin – paremmin
        </span>
        <span className="inline-flex items-center gap-2">
          <i
            className="inline-block h-3 w-9 rounded-sm"
            style={{
              background: `linear-gradient(90deg, ${VARI.matala}, var(--background), ${VARI.korkea})`,
            }}
          />
          ei arvoteta: Suomi matalampi – korkeampi
        </span>
        {K > 1 && <span>Raidat ylhäältä: {verrokit.map((v) => NIMI[v].lyhyt).join(", ")}</span>}
        <span>
          Valitse vuosi napauttamalla raitaa tai nuolinäppäimillä (vaihto + nuoli = 10 v).
        </span>
      </div>

      <div
        tabIndex={0}
        role="group"
        aria-label={`Klusterikartta 1870–2024, valittu vuosi ${vuosi}. Nuolinäppäimet vaihtavat vuotta.`}
        onKeyDown={key}
        className="mt-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-[15.5rem_minmax(0,1fr)]">
          <div className="hidden sm:block" />
          <div className="relative h-5 text-xs text-muted-foreground" aria-hidden>
            {TAPAHTUMAT.map(([y, t, lyhyt]) => (
              <span
                key={y}
                className="absolute -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${((y - ALKU + 0.5) / N) * 100}%` }}
              >
                <span className="sm:hidden">{lyhyt}</span>
                <span className="hidden sm:inline">{t}</span>
              </span>
            ))}
          </div>
          {KLUSTERIT.map((kl) => {
            const on = auki.has(kl.id);
            const mod = muokattu(kl);
            return (
              <div key={kl.id} className="contents">
                <div className="mt-2 flex items-center gap-1 sm:justify-end">
                  <button
                    aria-expanded={on}
                    className="inline-flex min-h-9 items-center gap-1 text-left font-semibold"
                    onClick={() => toggleAuki(kl.id)}
                  >
                    <span aria-hidden className="inline-block w-3 text-muted-foreground">
                      {on ? "▾" : "▸"}
                    </span>
                    <span
                      className={kytketty(kl.id) ? "underline decoration-2 underline-offset-4" : ""}
                    >
                      {kl.nimi}
                    </span>
                  </button>
                  {mod && (
                    <button
                      className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs"
                      onClick={() => palauta(kl)}
                      title="Palauta oletuskoostumus"
                    >
                      muokattu ↺
                    </button>
                  )}
                </div>
                <div className="sm:mt-2 sm:self-center">
                  <Raita
                    varit={klVarit(kl, valitut)}
                    sel={sel}
                    korkeus={korkeus + 6}
                    onValitse={valitse}
                    ikkuna={kytketty(kl.id) ? ikkunaIdx : null}
                  />
                  {mod && (
                    <div title="Oletuskoostumus">
                      <Raita
                        varit={klVarit(kl, OLETUS)}
                        sel={sel}
                        korkeus={3}
                        onValitse={valitse}
                        ohut
                      />
                    </div>
                  )}
                </div>
                {on &&
                  kl.mittarit.map((x) => (
                    <div key={x.id} className="contents">
                      <label className="flex min-h-8 cursor-pointer items-center gap-2 pl-4 text-sm sm:justify-end sm:pl-0">
                        <input
                          type="checkbox"
                          id={`kl-m-${x.id}`}
                          className="size-4 accent-foreground sm:order-2"
                          checked={valitut.has(x.id)}
                          onChange={() => toggleMittari(x.id)}
                        />
                        <span
                          className={valitut.has(x.id) ? "" : "text-muted-foreground line-through"}
                        >
                          {x.nimi}
                          {x.suunta === 0 && (
                            <span className="ml-1 text-xs text-muted-foreground">
                              (ei arvoteta)
                            </span>
                          )}
                        </span>
                      </label>
                      <div className={`self-center ${valitut.has(x.id) ? "" : "opacity-40"}`}>
                        <Raita
                          varit={mVarit(x)}
                          sel={sel}
                          korkeus={korkeus - 4}
                          onValitse={valitse}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            );
          })}
          <Tapahtumakaista
            sel={sel}
            valittu={tapahtuma}
            onValitse={valitseTapahtuma}
            onVuosi={valitse}
          />
          <div className="mt-4 text-sm font-semibold sm:self-start sm:pt-4 sm:text-right">
            Paremmin, osuus kaikista
          </div>
          <div className="mt-4">
            <Osuusviiva R={R} valitut={valitut} sel={sel} />
            {K > 1 && (
              <p className="text-xs text-muted-foreground">
                {verrokit
                  .map((v, k) => `${NIMI[v].lyhyt} ${["———", "– – –", "· · ·"][k]}`)
                  .join("   ")}
              </p>
            )}
          </div>
        </div>
      </div>

      {valittuT && (
        <TapahtumaKortti
          tapahtuma={valittuT}
          R={R}
          valitut={valitut}
          nimet={R.vertailut.map((v) => v.map((m) => NIMI[m as Verrokki].nimi).join(" + "))}
          onValitse={valitseTapahtuma}
        />
      )}
      <div aria-live="polite" className="mt-4 rounded-xl border bg-card p-4 sm:p-6">
        <h3 className="flex flex-wrap items-baseline gap-3 font-display text-2xl">
          {vuosi}
          {hallitus(vuosi) && (
            <span className="font-sans text-sm text-muted-foreground">{hallitus(vuosi)!.nimi}</span>
          )}
          <small className="font-sans text-sm text-muted-foreground">
            {R.vertailut
              .map((_, k) => {
                const o = osuus(R, k, valitut, sel);
                return (
                  (K > 1 ? `${nimiV(k)}: ` : "") +
                  (o
                    ? `Suomi paremmin ${o.p} / ${o.n} arvotetulla mittarilla`
                    : "liian vähän mittareita")
                );
              })
              .join(" · ")}
          </small>
        </h3>
        <div className="mt-3 grid gap-x-8 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          {KLUSTERIT.map((kl) => (
            <div key={kl.id}>
              <h4 className="border-b pb-1 font-semibold">
                {kl.nimi}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  {R.vertailut
                    .map((_, k) => {
                      const a = klusteriArvo(R, k, kl, valitut, sel);
                      const pre = K > 1 ? `${NIMI[verrokit[k]!].lyhyt} ` : "";
                      if (!a) return `${pre}–`;
                      return a.tyyppi === "osuus"
                        ? `${pre}paremmin ${a.p}/${a.n}`
                        : `${pre}${a.arvo > 0 ? "korkeampi" : "matalampi"}`;
                    })
                    .join(" · ")}
                </span>
              </h4>
              {kl.mittarit
                .filter((x) => valitut.has(x.id))
                .map((x) => {
                  const f = mittariArvo(x, "FIN", vuosi);
                  const log = x.muunnos === "log";
                  const aT = (v: number | null) =>
                    v === null ? "–" : log ? Math.round(v).toLocaleString("fi-FI") : fi(v);
                  const eT = (e: number | null) =>
                    e === null
                      ? "–"
                      : log
                        ? `${merkki(100 * (Math.exp(e / 100) - 1), 0)} %`
                        : `${merkki(e)} ${x.muunnos === "kasvu10" ? "pp" : x.yksikko.startsWith("%") ? "pp" : ""}`.trim();
                  return (
                    <div
                      key={x.id}
                      className="grid grid-cols-[12px_minmax(0,1fr)_auto] items-baseline gap-x-2 py-1 text-sm"
                    >
                      <i
                        className="size-3 self-center rounded-sm"
                        style={{
                          background:
                            K === 1
                              ? mittariVari(x, R.g[0]?.[x.id]?.[sel], R.q[x.id] ?? 1)
                              : "transparent",
                        }}
                      />
                      <span>
                        {x.nimi}
                        {x.peili && onAvaa && (
                          <button
                            className="ml-1 text-xs text-muted-foreground underline"
                            onClick={() => onAvaa(x.peili!)}
                          >
                            aikasarja ↓
                          </button>
                        )}
                        <span className="block text-xs text-muted-foreground">
                          Suomi {aT(f)}
                          {K === 1 &&
                            ` · ${verrokit.length > 1 ? "keskiarvo" : NIMI[verrokit[0]!].nimi.toLowerCase()} ${aT(verrokki(x, R.vertailut[0]!, vuosi))}`}{" "}
                          · {x.yksikko}
                        </span>
                        {K > 1 && (
                          <span className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                            {R.vertailut.map((v, k) => (
                              <span
                                key={k}
                                className="inline-flex items-center gap-1 whitespace-nowrap"
                              >
                                <i
                                  className="inline-block size-2.5 rounded-sm"
                                  style={{
                                    background: mittariVari(
                                      x,
                                      R.g[k]?.[x.id]?.[sel],
                                      R.q[x.id] ?? 1,
                                    ),
                                  }}
                                />
                                {NIMI[v[0] as Verrokki].lyhyt} {aT(mittariArvo(x, v[0]!, vuosi))}{" "}
                                <b className="text-foreground">{eT(ero(x, v, vuosi))}</b>
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                      {K === 1 && (
                        <strong className="whitespace-nowrap tabular-nums">
                          {eT(ero(x, R.vertailut[0]!, vuosi))}
                        </strong>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
      <details className="mt-3 text-sm text-muted-foreground">
        <summary className="cursor-pointer py-2">Mitä klusterikartta ei kerro</summary>
        <ul className="mt-1 max-w-3xl list-disc space-y-1 pl-5">
          <li>
            <strong className="text-foreground">Parempi on arvovalinta.</strong> Vain 12 mittaria
            arvotetaan ({KLUSTERI_DOC}); muut näkyvät omalla värillään eivätkä vaikuta osuuksiin.
            Klustereista neljä (kysyntä, ulkoinen tasapaino, tulonjako ja osin rahoitus) on siksi
            kokonaan arvottamattomia.
          </li>
          <li>
            <strong className="text-foreground">Valinta muuttaa kuvaa.</strong> Kun klusterin
            koostumusta muutetaan, rivissä lukee "muokattu" ja oletuskoostumus näkyy ohuena raitana
            sen alla.
          </li>
          <li>
            <strong className="text-foreground">Tummuus on mittarikohtainen</strong> (90.
            persentiili). Klusteriraidan tummuus kertoo osuuden, ei eron suuruutta.
          </li>
          <li>
            Mittarit alkavat eri vuosina: tulonjako vasta 1980, elinajanodote 1980, Penn World Table
            1950–2023, luotot ja reaalipalkat 1870–2020. Tyhjä ruutu = tieto puuttuu.
          </li>
          <li>
            Kuva näyttää, milloin ja millä mittareilla erot syntyivät, ei sitä, mikä ne aiheutti.
          </li>
          <li>
            <strong className="text-foreground">Tapahtumakaista ei todista syytä.</strong> Lait,
            päätökset ja sokit on kytketty klustereihin nimen sanoista tai käsin (tulkinta), ja
            ennen/jälkeen-luvut kertovat vain, mitä raidassa tapahtui samaan aikaan. Lakivalikoima
            on Turson lakikartan otos, ei kattava luettelo.
          </li>
        </ul>
      </details>
      <p className="mt-2 text-xs text-muted-foreground">
        Lähteet: Global Macro Database 2026_09; Long-Term Productivity Database v2.7 (Bergeaud,
        Cette &amp; Lecat); Penn World Table 11.0; Jordà–Schularick–Taylor Macrohistory Database R6
        (CC BY-NC-SA 4.0); World Inequality Database; Nordic Statistics; Eurostat. Kuvaus:
        docs/pohjoismaat-taydennys.md. Tapahtumat: Turson lakikartta- ja selitysatlas-taulut
        (docs/tapahtumakaista.md).
      </p>
    </section>
  );
}
