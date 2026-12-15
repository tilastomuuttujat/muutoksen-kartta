import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ALKU, LOPPU, VUODET, type Verrokki } from "@/lib/klusterit";
import {
  IKKUNA,
  KAYRAT,
  POIKKEAMA_DOC,
  lahella,
  otsikko,
  poikkeamat,
  sarjaMuistista,
  tavallisesti,
  type Jakso,
} from "@/lib/poikkeamakayrat";
import { HALLITUKSET, TAPAHTUMAT, hallitus } from "@/lib/tapahtumakaista";

// Säännöt: docs/poikkeamakayrat.md. Näkymä ei kytke tapahtumia käyriin.
const N = VUODET.length;
const VARI: Record<string, string> = {
  yht: "var(--foreground)",
  kasvu: "oklch(0.52 0.1 200)",
  tuottavuus: "oklch(0.52 0.16 270)",
  tyo: "oklch(0.55 0.19 5)",
  kysynta: "oklch(0.62 0.14 70)",
  ulkoinen: "oklch(0.58 0.14 130)",
  julkinen: "oklch(0.52 0.16 310)",
  rahoitus: "oklch(0.6 0.17 40)",
  tulonjako: "oklch(0.55 0.1 165)",
  vaesto: "oklch(0.55 0.07 75)",
  ymparisto: "oklch(0.5 0.08 140)",
};
const HYVA = "oklch(0.5 0.13 250)";
const HUONO = "oklch(0.6 0.16 42)";
const KRIISIRIVI = ["FIN", "SWE", "DNK", "NOR"] as const;
type Tila = "sedk" | "kaikki" | "erikseen";
const MAAT: Record<Verrokki, [string, string]> = {
  SWE: ["Ruotsi", ""],
  DNK: ["Tanska", "7 4"],
  NOR: ["Norja", "2 3"],
};
const vertailut = (t: Tila): Verrokki[][] =>
  t === "sedk"
    ? [["SWE", "DNK"]]
    : t === "kaikki"
      ? [["SWE", "DNK", "NOR"]]
      : [["SWE"], ["DNK"], ["NOR"]];

const fi = (x: number, d = 2) => {
  const r = Math.round(x * 10 ** d) / 10 ** d;
  return (r === 0 ? 0 : r)
    .toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d })
    .replace("-", "−");
};
const sg = (x: number) => (Math.round(x * 100) > 0 ? "+" : "") + fi(x);
const etaisyys = (d: number) => (d > 0 ? "+" : d < 0 ? "−" : "±") + Math.abs(d) + " v";
const jaksoT = (j: Jakso) => (j.alku === j.loppu ? `${j.alku}` : `${j.alku}–${j.loppu}`);

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);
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

const murto = (pvm: string) => {
  const [y, m, d] = pvm.split("-").map(Number);
  return (y ?? 0) + ((m ?? 1) - 1) / 12 + ((d ?? 1) - 1) / 365;
};

export function Poikkeamakayrat() {
  const [tila, setTila] = useState<Tila>("sedk");
  const [nak, setNak] = useState<Set<string>>(
    () => new Set(["yht", "tuottavuus", "tyo", "julkinen"]),
  );
  const [y, setY] = useState(1991);
  const [ref, W] = useWidth();
  const vt = vertailut(tila);
  const kayrat = KAYRAT.filter((k) => nak.has(k.id));
  const data = useMemo(
    () =>
      KAYRAT.filter((k) => nak.has(k.id)).flatMap((k) =>
        vertailut(tila).map((maat) => {
          const s = sarjaMuistista(k, maat);
          return { k, maat, s, p: poikkeamat(s) };
        }),
      ),
    [tila, nak],
  );

  const narrow = W < 560;
  const pl = narrow ? 30 : 44;
  const pr = 8;
  const top = 24;
  const PH = narrow ? 280 : 380;
  const evT = top + PH + 28;
  const yL = evT;
  const yP = evT + 34;
  const yK = evT + 64;
  const yH = yK + 46;
  const H = yH + 40;
  const X = (v: number) => pl + ((v - ALKU + 0.5) / N) * (W - pl - pr);
  const Y = (v: number) => top + ((1 - v) / 2) * PH;
  const vuodet = VUODET.filter((v) => (v - 1880) % (narrow ? 20 : 10) === 0);

  const valitse = (v: number) => setY(Math.max(ALKU, Math.min(LOPPU, v)));
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    valitse(Math.round(ALKU - 0.5 + ((e.clientX - b.left - pl) / (W - pl - pr)) * N));
  };
  const key = (e: KeyboardEvent<SVGSVGElement>) => {
    const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!d) return;
    e.preventDefault();
    valitse(y + d * (e.shiftKey ? 10 : 1));
  };
  const toggle = (id: string) => {
    const n = new Set(nak);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setNak(n);
  };
  const near = lahella(y).sort((a, b) => a.vuosi - b.vuosi);
  const h = hallitus(y);

  const polku = (s: (number | null)[]) => {
    let d = "";
    let pen = false;
    s.forEach((v, j) => {
      if (v == null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${X(ALKU + j).toFixed(1)},${Y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };

  return (
    <section aria-labelledby="poikkeama-h" className="mb-12 border-t pt-8">
      <h2 id="poikkeama-h" className="max-w-3xl font-display text-3xl leading-tight sm:text-4xl">
        {otsikko(vt[0]!.length === 1 ? ["SWE", "DNK"] : vt[0]!)}
      </h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Nolla on verrokin taso: alle nollan Suomi oli jäljessä, yli nollan edellä. Jokainen mittari
        on suhteutettu omaan tyypilliseen eroonsa, joten kokonaiskäyrä ja klusterit ovat samalla
        asteikolla. Pallo merkitsee poikkeuksellisen nopeaa muutosta. Valitse vuosi: alle kootaan
        sen vuoden arvot, lähellä olevat poikkeamat ja tapahtumat sekä vertailukohta.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="float-left mr-2 text-sm font-semibold text-muted-foreground">
            Verrokki
          </legend>
          {(
            [
              ["sedk", "Ruotsi + Tanska"],
              ["kaikki", "Kaikki kolme"],
              ["erikseen", "Kuhunkin erikseen"],
            ] as const
          ).map(([v, t]) => (
            <label
              key={v}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${tila === v ? "border-foreground" : ""}`}
            >
              <input
                type="radio"
                name="pk-tila"
                id={`pk-tila-${v}`}
                className="size-4 accent-foreground"
                checked={tila === v}
                onChange={() => setTila(v)}
              />
              {t}
            </label>
          ))}
        </fieldset>
      </div>
      <fieldset className="mt-3 flex flex-wrap items-center gap-2">
        <legend className="float-left mr-2 text-sm font-semibold text-muted-foreground">
          Käyrät
        </legend>
        {KAYRAT.map((k) => (
          <label
            key={k.id}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${nak.has(k.id) ? "border-foreground" : "text-muted-foreground"}`}
          >
            <input
              type="checkbox"
              id={`pk-k-${k.id}`}
              className="size-4 accent-foreground"
              checked={nak.has(k.id)}
              onChange={() => toggle(k.id)}
            />
            <i
              aria-hidden
              className="inline-block h-1 w-4 rounded-full"
              style={{ background: VARI[k.id], opacity: nak.has(k.id) ? 1 : 0.4 }}
            />
            {k.nimi}
            {!k.arvotettu && <span className="text-xs">(ei arvoteta)</span>}
          </label>
        ))}
      </fieldset>
      {tila === "erikseen" && (
        <p className="mt-2 text-sm text-muted-foreground">
          Viivat:{" "}
          {(Object.keys(MAAT) as Verrokki[])
            .map((m) => `${MAAT[m][0]} ${["———", "– – –", "· · ·"][Object.keys(MAAT).indexOf(m)]}`)
            .join("   ")}
        </p>
      )}

      <div ref={ref} className="mt-4">
        <svg
          width={W}
          height={H}
          tabIndex={0}
          role="img"
          aria-label={`Suomen ero verrokkeihin ${ALKU}–${LOPPU}. Valittu vuosi ${y}. Nuolinäppäimet vaihtavat vuotta.`}
          className="block cursor-crosshair touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onPointerDown={pick}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || e.buttons) pick(e);
          }}
          onKeyDown={key}
        >
          <rect
            x={X(y - IKKUNA - 0.5)}
            y={top - 16}
            width={X(y + IKKUNA + 0.5) - X(y - IKKUNA - 0.5)}
            height={H - top - 8}
            className="fill-muted"
            opacity={0.6}
          />
          {[-1, -0.5, 0, 0.5, 1].map((v) => (
            <g key={v}>
              <line
                x1={pl}
                x2={W - pr}
                y1={Y(v)}
                y2={Y(v)}
                className={v === 0 ? "stroke-foreground" : "stroke-border"}
                strokeWidth={v === 0 ? 1.5 : 1}
              />
              <text
                x={pl - 6}
                y={Y(v) + 4}
                textAnchor="end"
                fontSize={12}
                className="fill-muted-foreground"
              >
                {v === 0 ? "0" : (v > 0 ? "+" : "−") + String(Math.abs(v)).replace(".", ",")}
              </text>
            </g>
          ))}
          <text x={pl + 6} y={Y(1) + 15} fontSize={13} fontWeight={600} fill={HYVA}>
            Suomi edellä ↑
          </text>
          <text x={pl + 6} y={Y(-1) - 7} fontSize={13} fontWeight={600} fill={HUONO}>
            Suomi jäljessä ↓
          </text>
          <text
            x={W - pr - 4}
            y={Y(0) - 6}
            textAnchor="end"
            fontSize={12}
            className="fill-muted-foreground"
          >
            verrokin taso
          </text>
          {data.map(({ k, maat, s }) => (
            <path
              key={`${k.id}-${maat.join()}`}
              d={polku(s)}
              fill="none"
              stroke={VARI[k.id]}
              strokeWidth={k.id === "yht" ? 3 : 1.8}
              strokeDasharray={tila === "erikseen" ? MAAT[maat[0]!][1] : undefined}
              strokeLinejoin="round"
              opacity={k.arvotettu ? 1 : 0.8}
            />
          ))}
          {data.flatMap(({ k, maat, s, p }) =>
            p.map((j) => (
              <circle
                key={`${k.id}-${maat.join()}-${j.alku}`}
                cx={X(j.huippu.t)}
                cy={Y(s[j.huippu.t - ALKU] ?? 0)}
                r={3.5 + 6 * Math.max(0, (j.harvinaisuus - 0.9) / 0.1)}
                className="fill-background"
                stroke={VARI[k.id]}
                strokeWidth={2.2}
              />
            )),
          )}
          <text x={pl} y={yL - 4} fontSize={12} className="fill-muted-foreground">
            Lait
          </text>
          <text x={pl} y={yP - 3} fontSize={12} className="fill-muted-foreground">
            Päätökset ja sokit
          </text>
          <text x={pl} y={yK - 3} fontSize={12} className="fill-muted-foreground">
            {narrow
              ? "Pankkikriisit: FI, SE, DK, NO"
              : "Pankkikriisit, rivit ylhäältä: Suomi, Ruotsi, Tanska, Norja"}
          </text>
          {KRIISIRIVI.map((m, i) => (
            <line
              key={m}
              x1={X(ALKU - 0.5)}
              x2={X(LOPPU + 0.5)}
              y1={yK + 3 + i * 7}
              y2={yK + 3 + i * 7}
              className="stroke-border"
            />
          ))}
          <text x={pl} y={yH - 2} fontSize={12} className="fill-muted-foreground">
            Hallitukset
          </text>
          {TAPAHTUMAT.map((t) => {
            const lahi = Math.abs(t.vuosi - y) <= IKKUNA;
            const x = X(t.vuosi);
            const cls = lahi ? "fill-foreground" : "fill-muted-foreground";
            if (t.kaista === "kriisi") {
              const i = KRIISIRIVI.indexOf(t.maa!);
              return (
                <rect
                  key={t.avain}
                  x={x - 2.5}
                  y={yK + i * 7}
                  width={5}
                  height={6}
                  className={t.maa === "FIN" ? cls : "fill-muted-foreground"}
                  opacity={lahi ? 1 : t.maa === "FIN" ? 0.7 : 0.45}
                />
              );
            }
            return t.kaista === "laki" ? (
              <rect
                key={t.avain}
                x={x - 1}
                y={yL}
                width={2}
                height={16}
                className={cls}
                opacity={lahi ? 1 : 0.5}
              />
            ) : (
              <path
                key={t.avain}
                d={`M${x},${yP}l6,7l-6,7l-6,-7z`}
                className={cls}
                opacity={lahi ? 1 : 0.5}
              />
            );
          })}
          {HALLITUKSET.map((g, i) => {
            const a = Math.max(ALKU, murto(g.alku));
            const b = Math.min(LOPPU + 1, g.loppu ? murto(g.loppu) : LOPPU + 1);
            return b > ALKU ? (
              <rect
                key={g.nro}
                x={X(a - 0.5)}
                y={yH + 2}
                width={Math.max(0.5, X(b - 0.5) - X(a - 0.5) - 0.5)}
                height={8}
                className="fill-muted-foreground"
                opacity={i % 2 ? 0.55 : 0.3}
              />
            ) : null;
          })}
          {vuodet.map((v) => (
            <text
              key={v}
              x={X(v)}
              y={H - 6}
              textAnchor="middle"
              fontSize={12}
              className="fill-muted-foreground"
            >
              {v}
            </text>
          ))}
          <line
            x1={X(y)}
            x2={X(y)}
            y1={top - 16}
            y2={H - 22}
            className="stroke-foreground"
            strokeWidth={1.5}
          />
          <text
            x={X(y)}
            y={top - 5}
            textAnchor={y > LOPPU - 8 ? "end" : y < ALKU + 8 ? "start" : "middle"}
            fontSize={13}
            fontWeight={700}
            className="fill-foreground"
          >
            {y}
          </text>
        </svg>
      </div>

      <div
        aria-live="polite"
        className="mt-4 grid gap-x-10 gap-y-6 rounded-xl border bg-card p-4 sm:p-6 md:grid-cols-2"
      >
        <div>
          <h3 className="flex flex-wrap items-baseline gap-3 font-display text-2xl">
            {y}
            {h && <span className="font-sans text-sm text-muted-foreground">{h.nimi}</span>}
          </h3>
          <p className="mt-2 text-sm font-semibold text-muted-foreground">Ero verrokkiin (−1…+1)</p>
          <ul className="mt-1">
            {!kayrat.length && <li className="text-sm text-muted-foreground">Valitse käyrä.</li>}
            {kayrat.map((k) => {
              const rivit = data.filter((d) => d.k.id === k.id);
              const pk = rivit.flatMap((d) =>
                d.p
                  .filter((j) => Math.abs(j.huippu.t - y) <= IKKUNA)
                  .map((j) => ({ j, maa: d.maat })),
              );
              return (
                <li
                  key={k.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 border-b py-2 text-sm"
                >
                  <span>
                    <i
                      aria-hidden
                      className="mr-2 inline-block h-1 w-4 rounded-full align-middle"
                      style={{ background: VARI[k.id] }}
                    />
                    <strong>{k.nimi}</strong>
                    {pk.map(({ j, maa }) => (
                      <span
                        key={`${maa.join()}-${j.alku}`}
                        className="block text-xs text-muted-foreground"
                      >
                        Poikkeama {jaksoT(j)}
                        {tila === "erikseen" ? ` (${MAAT[maa[0]!][0]})` : ""}: {sg(j.huippu.ennen)}{" "}
                        → {sg(j.huippu.jalkeen)}, nopeampi kuin {Math.round(100 * j.harvinaisuus)} %
                        muutoksista
                      </span>
                    ))}
                  </span>
                  <span className="text-right tabular-nums">
                    {rivit.map((d) => {
                      const v = d.s[y - ALKU];
                      return (
                        <span key={d.maat.join()} className="block">
                          {tila === "erikseen" ? `${MAAT[d.maat[0]!][0].slice(0, 2)} ` : ""}
                          {v == null ? "–" : sg(v)}
                        </span>
                      );
                    })}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">
            Poikkeama näytetään, jos sen suurin muutos osuu ±{IKKUNA} v sisälle.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-muted-foreground">
            Tapahtumat ±{IKKUNA} v ({near.length})
          </p>
          {near.length ? (
            <ul className="mt-1">
              {near.map((t) => (
                <li
                  key={t.avain}
                  className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-2 border-b py-2 text-sm"
                >
                  <b className="tabular-nums">{etaisyys(t.vuosi - y)}</b>
                  <span>
                    {t.nimi}
                    <span className="block text-xs text-muted-foreground">{t.tyyppi}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">Ei tapahtumia aineistossa.</p>
          )}
          <p
            className="mt-3 border-l-4 bg-muted/50 px-3 py-2 text-sm"
            style={{ borderColor: HYVA }}
          >
            Vertailukohta: minkä tahansa vuoden ±{IKKUNA} v sisällä on näinä vuosikymmeninä
            keskimäärin <b>{fi(tavallisesti(y), 1)}</b> tapahtumaa.
          </p>
        </div>
      </div>
      <details className="mt-3 text-sm text-muted-foreground">
        <summary className="cursor-pointer py-2">Miten asteikko ja poikkeama lasketaan</summary>
        <ul className="mt-1 max-w-3xl list-disc space-y-1 pl-5">
          <li>
            Mittarin ero verrokkiin jaetaan sen tyypillisellä erolla: suunnattujen erojen 90.
            persentiilillä, kun Suomea verrataan Ruotsiin, Tanskaan ja Norjaan erikseen. Tulos
            rajataan välille −1…1. Huonompi pienempänä -mittarit (työttömyys, velka, korko)
            käännetään, joten ylöspäin on aina Suomelle parempi.
          </li>
          <li>
            Kokonaiskäyrä on {KAYRAT[0]!.mittarit.length} arvotetun mittarin keskiarvo,
            klusterikäyrä klusterin arvotettujen mittarien keskiarvo. Kysynnässä, ulkoisessa
            tasapainossa, tulonjaossa sekä ympäristössä ja energiassa ei ole arvotettuja mittareita,
            joten ylöspäin tarkoittaa niissä vain "Suomessa korkeampi". Rahoituksessa on yksi
            arvotettu mittari (pitkä korko).
          </li>
          <li>
            Poikkeama: viiden vuoden keskiarvo jälkeen miinus viiden vuoden keskiarvo ennen. Jos
            muutos on suurempi kuin 90 % saman käyrän muutoksista, vuosi merkitään; peräkkäiset
            vuodet yhdistetään ja pallo on suurimman muutoksen kohdalla.
          </li>
          <li>
            Tapahtumia ei kytketä käyriin. Lähes minkä tahansa vuoden lähellä on jokin laki tai
            päätös, joten vertailukohta näytetään aina. Lakivalikoima on Turson lakikartan otos, ei
            kattava luettelo. Pankkikriisit ovat Jordà–Schularick–Taylor-aineiston (R6) kriisien
            alkuvuodet neljälle maalle vuoteen 2020; muiden maiden kriisit ovat mukana, koska käyrä
            on ero juuri niihin.
          </li>
          <li>Säännöt: {POIKKEAMA_DOC} ja docs/tapahtumakaista.md.</li>
        </ul>
      </details>
    </section>
  );
}
