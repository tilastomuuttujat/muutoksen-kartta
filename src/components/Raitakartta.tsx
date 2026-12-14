import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  ALKU,
  ARVOTETUT,
  RAITA_DOC,
  RIVIT,
  VERROKKI_NIMET,
  VUODET,
  ero,
  jakso,
  osuus,
  otsikko,
  riviArvo,
  ruudukko,
  tummuus,
  verrokkiArvo,
  type Rivi,
  type Verrokki,
} from "@/lib/raitakartta";

// Kiinteät värit, jotta merkitys pysyy samana molemmissa teemoissa; sekoitetaan sivun taustaan.
const VARI = {
  hyva: "oklch(0.5 0.13 250)",
  huono: "oklch(0.6 0.16 42)",
  korkea: "oklch(0.55 0.1 195)",
  matala: "oklch(0.5 0.13 315)",
};
const KAIKKI: Verrokki[] = ["SWE", "DNK", "NOR"];
const TAPAHTUMAT: [number, string, string][] = [
  [1918, "sisällissota", "1918"],
  [1942, "sodat", "sodat"],
  [1991, "lama", "lama"],
  [2009, "finanssikriisi", "2008"],
];

const fi = (x: number, d = 1) => {
  const r = Math.round(x * 10 ** d) / 10 ** d;
  return (r === 0 ? 0 : r)
    .toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d })
    .replace("-", "−");
};
const merkki = (x: number, d = 1) => (Math.round(x * 10 ** d) > 0 ? "+" : "") + fi(x, d);

function vari(r: Rivi, x: number | null | undefined, q: number) {
  if (x === null || x === undefined) return "var(--muted)";
  const c = r.suunta ? (x > 0 ? VARI.hyva : VARI.huono) : x > 0 ? VARI.korkea : VARI.matala;
  return `color-mix(in oklab, ${c} ${Math.round(100 * tummuus(x, q))}%, var(--background))`;
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1000);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.max(280, Math.round(el.getBoundingClientRect().width)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function Raitakartta({ onAvaa }: { onAvaa?: (mittari: string) => void }) {
  const [verrokit, setVerrokit] = useState<Verrokki[]>(["SWE", "DNK"]);
  const [erikseen, setErikseen] = useState(false);
  const [sel, setSel] = useState(VUODET.length - 1);
  const [ref, W] = useWidth();
  const R = useMemo(() => ruudukko(verrokit, erikseen), [verrokit, erikseen]);
  const K = R.vertailut.length;
  const N = VUODET.length;

  const narrow = W < 620;
  const L = narrow ? 0 : 178;
  const X0 = L + (K > 1 && !narrow ? 26 : 0);
  const cw = (W - X0 - 2) / N;
  const rh = K > 1 ? (narrow ? 8 : 9) : narrow ? 14 : 22;
  const top = 26;

  // Pystysijoittelu
  let y = top;
  const osiot: { y: number; t: string }[] = [];
  const rivit: { y: number; label: number }[] = [];
  osiot.push({ y, t: "Arvotetut mittarit" });
  y += 18;
  RIVIT.forEach((_, i) => {
    if (i === ARVOTETUT) {
      y += 10;
      osiot.push({ y, t: "Ei arvotettu: Suomi korkeampi tai matalampi" });
      y += 18;
    }
    const label = y;
    if (narrow) y += 16;
    rivit.push({ y, label });
    y += K * rh + (K - 1) + 6;
  });
  y += 16;
  const sh = narrow ? 48 : 64;
  const by = y + (narrow ? 2 : 0);
  const loppu = by + sh;
  const ty = loppu + (K > 1 ? 52 : 36);
  const H = ty + 8;

  const valitse = (j: number) => setSel(Math.max(0, Math.min(N - 1, j)));
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const j = Math.floor((e.clientX - b.left - X0) / cw);
    if (j >= 0 && j < N) setSel(j);
  };
  const key = (e: KeyboardEvent<SVGSVGElement>) => {
    const d = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowLeft") valitse(sel - d);
    else if (e.key === "ArrowRight") valitse(sel + d);
    else return;
    e.preventDefault();
  };
  const toggle = (m: Verrokki) => {
    const n = KAIKKI.filter((x) => (x === m ? !verrokit.includes(x) : verrokit.includes(x)));
    if (n.length) setVerrokit(n);
  };

  const viivat = R.vertailut.map((_, k) => {
    const seg: string[][] = [];
    let pts: string[] = [];
    for (let j = 0; j < N; j++) {
      const o = osuus(R, k, j);
      if (o)
        pts.push(`${(X0 + (j + 0.5) * cw).toFixed(1)},${(by + sh - (sh * o.p) / o.n).toFixed(1)}`);
      else if (pts.length) {
        seg.push(pts);
        pts = [];
      }
    }
    if (pts.length) seg.push(pts);
    return seg;
  });
  const DASH = ["", "6 3", "2 3"];
  const vuosi = ALKU + sel;
  const sx = X0 + sel * cw;
  const nimi = (k: number) =>
    K > 1
      ? VERROKKI_NIMET[verrokit[k]!].nimi
      : verrokit.length > 1
        ? "keskiarvo"
        : VERROKKI_NIMET[verrokit[0]!].nimi.toLowerCase();

  return (
    <section aria-labelledby="raita-h" className="mb-10">
      <h2 id="raita-h" className="max-w-3xl font-display text-3xl leading-tight sm:text-4xl">
        {otsikko(R, verrokit)}
      </h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Jokainen pystyraita on yksi vuosi, jokainen rivi yksi mittari. Sininen: Suomi oli sinä
        vuonna paremmin kuin verrokki, oranssi: huonommin. Mitä tummempi, sitä suurempi ero.
      </p>
      <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-3">
        {R.vertailut.map((v, k) => {
          const a = jakso(R, k, 1970, 1989);
          const b = jakso(R, k, 2015, 2024);
          return (
            <div key={v.join("-")}>
              <p className="font-display text-4xl leading-none">
                {a === null ? "–" : fi(a * ARVOTETUT)} →{" "}
                <span style={{ color: VARI.huono }}>{b === null ? "–" : fi(b * ARVOTETUT)}</span> /{" "}
                {ARVOTETUT}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Verrokki {v.map((m) => VERROKKI_NIMET[m as Verrokki].nimi).join(" + ")}
                {v.length > 1 ? " (keskiarvo)" : ""}: Suomi paremmin keskimäärin näin monella
                arvotetulla mittarilla 1970–1989 → 2015–2024
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="float-left mr-2 text-sm font-semibold text-muted-foreground">
            Verrokit
          </legend>
          {KAIKKI.map((m) => (
            <label
              key={m}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${verrokit.includes(m) ? "border-foreground" : ""}`}
            >
              <input
                type="checkbox"
                id={`raita-${m}`}
                className="size-4 accent-foreground"
                checked={verrokit.includes(m)}
                onChange={() => toggle(m)}
              />
              {VERROKKI_NIMET[m].nimi}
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
                name="raita-tila"
                id={`raita-tila-${v ? "erikseen" : "ka"}`}
                className="size-4 accent-foreground"
                checked={erikseen === v}
                onChange={() => setErikseen(v)}
              />
              {t}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <i
            className="inline-block h-3 w-9 rounded-sm"
            style={{
              background: `linear-gradient(90deg, ${VARI.huono}, var(--background), ${VARI.hyva})`,
            }}
          />
          ylärivit: Suomi huonommin – paremmin
        </span>
        <span className="inline-flex items-center gap-2">
          <i
            className="inline-block h-3 w-9 rounded-sm"
            style={{
              background: `linear-gradient(90deg, ${VARI.matala}, var(--background), ${VARI.korkea})`,
            }}
          />
          alarivit: Suomi matalampi – korkeampi
        </span>
        <span>Valitse vuosi napauttamalla kuvaa tai nuolinäppäimillä (vaihto + nuoli = 10 v).</span>
      </div>

      <div ref={ref} className="mt-3">
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Raitakartta: Suomen ero verrokkeihin mittareittain 1870–2024. Valittu vuosi ${vuosi}.`}
          tabIndex={0}
          className="block cursor-crosshair touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onPointerDown={(e) => {
            pick(e);
            e.currentTarget.focus({ preventScroll: true });
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || e.buttons) pick(e);
          }}
          onKeyDown={key}
        >
          {TAPAHTUMAT.map(([yr, pitka, lyhyt]) => {
            const x = X0 + (yr - ALKU + 0.5) * cw;
            return (
              <g key={yr}>
                <text
                  x={x}
                  y={14}
                  textAnchor="middle"
                  fontSize={12}
                  className="fill-muted-foreground"
                >
                  {narrow ? lyhyt : pitka}
                </text>
                <line x1={x} x2={x} y1={18} y2={top + 16} className="stroke-muted-foreground" />
              </g>
            );
          })}
          {osiot.map((o) => (
            <text
              key={o.t}
              x={narrow ? 0 : X0}
              y={o.y + 12}
              fontSize={13}
              fontWeight={600}
              className="fill-muted-foreground"
            >
              {o.t}
            </text>
          ))}
          {RIVIT.map((r, i) => {
            const ry = rivit[i]!;
            const hh = K * rh + (K - 1);
            return (
              <g key={r.id}>
                {narrow ? (
                  <text x={0} y={ry.label + 12} fontSize={13} className="fill-foreground">
                    {r.nimi}
                    {K > 1 && (
                      <tspan className="fill-muted-foreground">
                        {" "}
                        ({verrokit.map((m) => VERROKKI_NIMET[m].lyhyt).join(" / ")})
                      </tspan>
                    )}
                  </text>
                ) : (
                  <text
                    x={L - 10}
                    y={ry.y + hh / 2 + 5}
                    textAnchor="end"
                    fontSize={15}
                    className="fill-foreground"
                  >
                    {r.nimi}
                  </text>
                )}
                {R.vertailut.map((_, k) => {
                  const yy = ry.y + k * (rh + 1);
                  return (
                    <g key={k}>
                      {K > 1 && !narrow && (
                        <text
                          x={X0 - 4}
                          y={yy + rh - 1}
                          textAnchor="end"
                          fontSize={10}
                          className="fill-muted-foreground"
                        >
                          {VERROKKI_NIMET[verrokit[k]!].lyhyt}
                        </text>
                      )}
                      {VUODET.map((_, j) => (
                        <rect
                          key={j}
                          x={X0 + j * cw}
                          y={yy}
                          width={cw + 0.6}
                          height={rh}
                          style={{ fill: vari(r, R.g[k]?.[i]?.[j], R.q[i] ?? 1) }}
                        />
                      ))}
                    </g>
                  );
                })}
              </g>
            );
          })}
          <text
            x={narrow ? 0 : L - 10}
            y={narrow ? by - 6 : by + sh / 2 + 5}
            textAnchor={narrow ? "start" : "end"}
            fontSize={13}
            fontWeight={600}
            className="fill-foreground"
          >
            Paremmin, osuus
          </text>
          <rect
            x={X0}
            y={by}
            width={W - X0 - 2}
            height={sh}
            fill="none"
            className="stroke-border"
          />
          <line
            x1={X0}
            x2={W - 2}
            y1={by + sh / 2}
            y2={by + sh / 2}
            strokeDasharray="3 4"
            className="stroke-muted-foreground"
            opacity={0.6}
          />
          {viivat.map((seg, k) =>
            seg.map((p, s) => (
              <polyline
                key={`${k}-${s}`}
                points={p.join(" ")}
                fill="none"
                strokeWidth={1.7}
                strokeDasharray={DASH[k]}
                strokeLinejoin="round"
                className="stroke-foreground"
              />
            )),
          )}
          <text x={X0 + 4} y={by + 12} fontSize={11} className="fill-muted-foreground">
            kaikki
          </text>
          <text x={X0 + 4} y={by + sh - 4} fontSize={11} className="fill-muted-foreground">
            ei mikään
          </text>
          {VUODET.filter((v) => (v - ALKU) % (narrow ? 30 : 10) === 0).map((v) => {
            const x = X0 + (v - ALKU) * cw;
            return (
              <g key={v}>
                <line
                  x1={x}
                  x2={x}
                  y1={top + 18}
                  y2={loppu}
                  className="stroke-background"
                  opacity={0.55}
                />
                <text
                  x={x}
                  y={loppu + 18}
                  textAnchor={v === ALKU ? "start" : "middle"}
                  fontSize={13}
                  className="fill-muted-foreground"
                >
                  {v}
                </text>
              </g>
            );
          })}
          {K > 1 && (
            <text
              x={narrow ? 0 : X0}
              y={loppu + 40}
              fontSize={12}
              className="fill-muted-foreground"
            >
              {verrokit
                .map((m, k) => `${VERROKKI_NIMET[m].lyhyt} ${["———", "– – –", "· · ·"][k]}`)
                .join("   ")}
            </text>
          )}
          <rect
            x={sx - 1.5}
            y={top + 18}
            width={cw + 3}
            height={loppu - top - 18}
            fill="none"
            strokeWidth={2}
            className="stroke-foreground"
          />
          <text
            x={Math.min(W - 30, Math.max(X0 + 20, sx + cw / 2))}
            y={ty}
            textAnchor="middle"
            fontSize={15}
            fontWeight={600}
            className="fill-foreground"
          >
            {vuosi}
          </text>
        </svg>
      </div>

      <div aria-live="polite" className="mt-4 rounded-xl border bg-card p-4 sm:p-6">
        <h3 className="flex flex-wrap items-baseline gap-3 font-display text-2xl">
          {vuosi}
          <small className="font-sans text-sm text-muted-foreground">
            {R.vertailut
              .map((_, k) => {
                const o = osuus(R, k, sel);
                const pre = K > 1 ? `${nimi(k)}: ` : "";
                return pre + (o ? `Suomi paremmin ${o.p} / ${o.n}` : "liian vähän mittareita");
              })
              .join(" · ")}
          </small>
        </h3>
        <div className="mt-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {RIVIT.map((r, i) => {
            const f = riviArvo(r, "FIN", vuosi);
            const d = r.ero === "log" ? 0 : 1;
            const arvoT = (x: number | null) =>
              x === null ? "–" : r.ero === "log" ? Math.round(x).toLocaleString("fi-FI") : fi(x);
            const eroT = (e: number | null) =>
              e === null
                ? "–"
                : r.ero === "log"
                  ? `${merkki(100 * (Math.exp(e / 100) - 1), 0)} %`
                  : `${merkki(e, d)} pp`;
            return (
              <div
                key={r.id}
                className="grid grid-cols-[14px_minmax(0,1fr)_auto] items-baseline gap-x-3 border-b py-2"
              >
                <i
                  className="size-3.5 self-center rounded-sm"
                  style={{
                    background: K === 1 ? vari(r, R.g[0]?.[i]?.[sel], R.q[i] ?? 1) : "transparent",
                  }}
                />
                <span>
                  {r.nimi}
                  {r.peili && onAvaa && (
                    <button
                      className="ml-2 text-xs text-muted-foreground underline"
                      onClick={() => onAvaa(r.peili!)}
                    >
                      aikasarja ↓
                    </button>
                  )}
                  <span className="block text-sm text-muted-foreground">
                    Suomi {arvoT(f)}
                    {K === 1 &&
                      ` · ${nimi(0)} ${arvoT(verrokkiArvo(r, R.vertailut[0]!, vuosi))}`} ·{" "}
                    {r.yksikko}
                  </span>
                  {K > 1 && (
                    <span className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                      {R.vertailut.map((v, k) => (
                        <span key={k} className="inline-flex items-center gap-1 whitespace-nowrap">
                          <i
                            className="inline-block size-2.5 rounded-sm"
                            style={{ background: vari(r, R.g[k]?.[i]?.[sel], R.q[i] ?? 1) }}
                          />
                          {VERROKKI_NIMET[v[0] as Verrokki].lyhyt}{" "}
                          {arvoT(riviArvo(r, v[0]!, vuosi))}{" "}
                          <b className="text-foreground">{eroT(ero(r, v, vuosi))}</b>
                        </span>
                      ))}
                    </span>
                  )}
                </span>
                {K === 1 && (
                  <strong className="whitespace-nowrap tabular-nums">
                    {eroT(ero(r, R.vertailut[0]!, vuosi))}
                  </strong>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <details className="mt-3 text-sm text-muted-foreground">
        <summary className="cursor-pointer py-2">Mitä raitakartta ei kerro</summary>
        <ul className="mt-1 max-w-3xl list-disc space-y-1 pl-5">
          <li>
            <strong className="text-foreground">Parempi on arvovalinta.</strong> Ylärivien suunta on
            sovittu ({RAITA_DOC}). Alarivejä ei arvoteta: matala inflaatio, korkeat investoinnit tai
            suuri vienti eivät ole aina hyviä. Ne eivät ole mukana osuusluvussa.
          </li>
          <li>
            <strong className="text-foreground">Tummuus on rivikohtainen</strong> (90. persentiili).
            Yhtä tummat ruudut eri riveillä eivät ole yhtä suuria eroja. Erillistilassa maat ovat
            samalla asteikolla.
          </li>
          <li>
            <strong className="text-foreground">Tulotaso dollareina</strong> sisältää valuutta- ja
            hintatasomuunnosten epävarmuuden; rivi kertoo kuromisen suunnan paremmin kuin tason.
          </li>
          <li>
            Julkisen talouden rivit käyttävät pisimpiä sarjoja; alla olevan aikasarjan
            julkisyhteisösarjat voivat poiketa hieman.
          </li>
          <li>
            Kuva näyttää, milloin ja millä mittareilla erot syntyivät, ei sitä, mikä ne aiheutti.
            Jaksot 1970–1989 ja 2015–2024 valittiin kuvan perusteella; ne kuvaavat, eivät testaa.
          </li>
        </ul>
      </details>
    </section>
  );
}
