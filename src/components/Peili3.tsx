// Pohjoismainen peili 3: koko näytön lukunäkymä. Säännöt: docs/pohjoismainen-peili-3.md.
// Laskenta tulee peili 2:n kirjastoista; tämä tiedosto vain kokoaa ja piirtää.
import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Maa } from "@/lib/pohjoismaat-macro";
import {
  ALKU,
  LOPPU,
  erottuvimmat,
  ryhmaKayrat,
  tasoita,
  teemaKayrat,
  viimeisin,
  type Erokayra,
  type Merkkipaalu,
} from "@/lib/peili2";
import {
  HALLITUKSET,
  IKKUNA,
  KAISTAT,
  SIIVU,
  TAVALLINEN,
  ajurit,
  hallitus,
  jarjesta,
  kaanteet,
  kaynnissa,
  muutos,
  murto,
  tavallisuus,
  type Kaista,
  type Tapahtuma,
} from "@/lib/peili2-tapahtumat";
import {
  JAKSOT,
  KAIKKI_TAPAHTUMAT,
  LAHENTYMINEN,
  MERKIT,
  etaisyys,
  lahentyminen,
  alkuvuosi,
  jaksonKayrat,
  VERROKKI_NIMI,
  VERROKKI_VIIVA,
  erikseen,
  karki,
  lahella3,
  lyhytHallitus,
  merkkiLahella,
  perustaso3,
  poikkeamat,
  selitteet,
  type Tapahtuma3,
} from "@/lib/peili3";
import {
  EI_ARVOTETA,
  EI_ARVOTETA_MUU,
  SUUNTA_LAUSE,
  TULOS_TEKSTI,
  linssi as linssiMerkinnat,
  viitteet,
} from "@/lib/suunta";
import { monotonePath } from "@/lib/curve";
import { ALA, YLA, sg } from "@/components/Peili2Kartta";

export type Tila = {
  maat: Maa[];
  erikseen: boolean;
  alku: number;
  kayrat: "teemat" | "ryhmat";
  tasoitus: boolean;
  linssi: boolean;
  valitut: string[] | null;
  vuosi: number | null;
};

const vari0 = (i: number) =>
  `oklch(${i % 2 ? 0.62 : 0.46} 0.15 ${Math.round((250 + i * 137.5) % 360)})`;
const KRIISIMAAT: Maa[] = ["FIN", "SWE", "DNK", "NOR"];

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [koko, setKoko] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setKoko({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setKoko({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  return [ref, koko] as const;
}

function kaari(
  arvot: (number | null)[],
  x: (v: number) => number,
  y: (v: number) => number,
  alku: number,
) {
  const osat: { x: number; y: number }[][] = [];
  let cur: { x: number; y: number }[] | null = null;
  arvot.forEach((v, i) => {
    const vuosi = ALKU + i;
    if (v == null || vuosi < alku) cur = null;
    else {
      if (!cur) osat.push((cur = []));
      cur.push({ x: x(vuosi), y: y(v) });
    }
  });
  return osat.map(monotonePath).join(" ");
}

function Nappi({
  on,
  children,
  onClick,
  title,
}: {
  on: boolean;
  children: React.ReactNode;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      aria-pressed={on}
      title={title}
      onClick={onClick}
      className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs ${on ? "border-foreground bg-foreground text-background" : "bg-background hover:border-foreground"}`}
    >
      {children}
    </button>
  );
}

export function Peili3({ tila, aseta }: { tila: Tila; aseta: (p: Partial<Tila>) => void }) {
  const { maat, alku, kayrat: moodi, tasoitus } = tila;
  const verrokit = maat.filter((m) => m !== "FIN");
  const erikseenOn = tila.erikseen && moodi === "teemat";
  const maaAvain = maat.join();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const raaka = useMemo(
    () => (moodi === "ryhmat" ? ryhmaKayrat(maat) : teemaKayrat(maat)),
    [moodi, maaAvain],
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const parit = useMemo(() => (erikseenOn ? erikseen(verrokit) : []), [erikseenOn, maaAvain]);
  const nayta = (a: (number | null)[]) => (tasoitus ? tasoita(a) : a);
  const vari = (id: string) => vari0(raaka.findIndex((k) => k.id === id));
  // Luettelossa käyrät, jotka alkavat ennen seuraavan Alkaen-painikkeen vuotta.
  const ehdokkaat = jaksonKayrat(raaka, alku);
  const nak = tila.valitut ?? erottuvimmat(ehdokkaat);
  const nakyvat = raaka.filter((k) => nak.includes(k.id));
  const raja = JAKSOT.find((v) => v > alku);
  const jarjestetty = [...ehdokkaat, ...nakyvat.filter((k) => !ehdokkaat.includes(k))].sort(
    (a, b) => Math.abs(viimeisin(b.arvot)?.v ?? 0) - Math.abs(viimeisin(a.arvot)?.v ?? 0),
  );
  const toggle = (id: string) =>
    aseta({ valitut: nak.includes(id) ? nak.filter((x) => x !== id) : [...nak, id] });

  const vika = Math.max(alku, ...raaka.map((k) => viimeisin(k.arvot)?.vuosi ?? alku));
  const rajaa = (v: number) => Math.min(vika, Math.max(alku, v));
  const pikat = kaanteet(nakyvat, alku);
  // Oletusvuosi: suurin poikkeuksellinen muutos, jotta paneelissa on heti luettavaa.
  const oletus = pikat.reduce<(typeof pikat)[number] | null>(
    (a, p) => (!a || Math.abs(p.d) > Math.abs(a.d) ? p : a),
    null,
  );
  const vuosi = rajaa(tila.vuosi ?? oletus?.vuosi ?? vika);
  const setVuosi = (v: number) => aseta({ vuosi: rajaa(v) });
  const [hover, setHover] = useState<number | null>(null);
  const [valilehti, setValilehti] = useState<"kayrat" | "tapahtumat" | "lahentyminen" | "ohje">("kayrat");
  const [auki, setAuki] = useState<Partial<Record<string, boolean>>>({});

  const huippu = karki(ehdokkaat);
  const hal = hallitus(vuosi);
  const lahi = KAIKKI_TAPAHTUMAT.filter((t) => t.loppu >= alku && lahella3(t, vuosi));
  const lahiMerkit = MERKIT.filter((t) => t.v >= alku && merkkiLahella(t, vuosi));
  const pt = perustaso3(alku);
  const teemaNimet = moodi === "teemat" ? nak : [];

  // --- mitat
  const [ref, { w: w0, h: h0 }] = useSize<HTMLDivElement>();
  const w = Math.max(320, w0 || 720);
  const kapea = w < 560;
  const L = 34;
  const R = 10;
  const T = 22;
  const KAISTA = 24;
  const kaistat = [
    ...KAISTAT.map((k) => ({ id: k.id as string, nimi: k.nimi, h: KAISTA })),
    { id: "merkki", nimi: "Kulttuuri ja urheilu: merkkipaalut (Suomi, taustamerkintöjä)", h: KAISTA },
    { id: "jst", nimi: "Pankkikriisit (JST): Suomi, Ruotsi, Tanska, Norja", h: 40 },
    { id: "hallitus", nimi: "Hallitukset", h: 34 },
  ];
  const kaistatH = kaistat.reduce((a, k) => a + k.h, 0);
  const AKSELI = 20;
  const h = Math.max(kaistatH + AKSELI + T + 180, h0 || 560);
  const hp = h - kaistatH - AKSELI - T - 6;
  const x = (v: number) => L + ((v - alku) / (LOPPU - alku)) * (w - L - R);
  const xr = (v: number) => Math.min(w - R, Math.max(L, x(v)));
  const y = (v: number) => T + ((1 - v) / 2) * hp;
  let kY = T + hp + AKSELI;
  const kaistaY: Record<string, number> = {};
  for (const k of kaistat) {
    kaistaY[k.id] = kY;
    kY += k.h;
  }
  const askel = LOPPU - alku > 120 ? 25 : LOPPU - alku > 60 ? 10 : 5;
  const tikit: number[] = [];
  for (let v = Math.ceil(alku / askel) * askel; v <= LOPPU; v += askel) tikit.push(v);
  const vuosiPisteesta = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return rajaa(Math.round(alku + ((e.clientX - b.left - L) / (w - L - R)) * (LOPPU - alku)));
  };
  const nappain = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key];
    if (!d) return;
    e.preventDefault();
    setVuosi(vuosi + d);
  };
  const at = (a: (number | null)[], v: number) => a[v - ALKU] ?? null;
  const piirto = KAIKKI_TAPAHTUMAT.filter((t) => t.loppu >= alku);
  const kriisiAlueet = piirto.filter(
    (t) => t.kaista === "kriisi" && t.lahde !== "jst" && t.loppu > t.vuosi,
  );
  const nayttoVuosi = hover ?? vuosi;
  const hovHal = hallitus(nayttoVuosi);

  const rivit = nakyvat
    .map((k) => ({ k, m: muutos(k.arvot, vuosi), tav: tavallisuus(k.arvot, vuosi) }))
    .sort((a, b) => (b.m ? Math.abs(b.m.d) : -1) - (a.m ? Math.abs(a.m.d) : -1));

  return (
    <div className="flex min-h-dvh flex-col bg-background lg:h-dvh lg:overflow-hidden">
      {/* --- yläpalkki */}
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b px-3 py-2 sm:px-4">
        <div className="min-w-0">
          <Link to="/" className="text-xs text-muted-foreground hover:underline">
            ← Murrosmatriisi
          </Link>
          <h1 className="font-display text-xl leading-tight">Pohjoismainen peili 3</h1>
        </div>
        <p
          className="order-last w-full text-sm lg:truncate"
          title="Käyrä, jonka viimeisin ero on suurin"
        >
          {huippu ? (
            <>
              Kauimpana verrokeista nyt: <strong>{huippu.k.nimi}</strong>, Suomi{" "}
              <strong style={{ color: huippu.v > 0 ? YLA : ALA }}>
                {huippu.v > 0 ? "ylempänä" : "alempana"}
              </strong>{" "}
              ({huippu.vuosi}). Ylempänä ei tarkoita parempaa.
            </>
          ) : null}
        </p>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Verrokit">
          <span className="mr-1 text-xs text-muted-foreground">Verrokit</span>
          <Nappi
            on={maat.length === 3}
            onClick={() => aseta({ maat: ["FIN", "SWE", "DNK"], valitut: null })}
          >
            Ruotsi + Tanska
          </Nappi>
          <Nappi
            on={maat.length === 4}
            onClick={() => aseta({ maat: ["FIN", "SWE", "DNK", "NOR"], valitut: null })}
          >
            + Norja
          </Nappi>
          <Nappi
            on={erikseenOn}
            title={moodi === "ryhmat" ? "Vain teemakäyrille" : "Oma viiva kullekin verrokille"}
            onClick={() => aseta({ erikseen: !tila.erikseen, kayrat: "teemat" })}
          >
            Kuhunkin erikseen
          </Nappi>
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Aikajakso">
          <span className="mr-1 text-xs text-muted-foreground">Alkaen</span>
          {JAKSOT.map((a) => (
            <Nappi key={a} on={alku === a} onClick={() => aseta({ alku: a, vuosi: null })}>
              {a}
            </Nappi>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Viiva">
          <Nappi
            on={tasoitus}
            onClick={() => aseta({ tasoitus: !tasoitus })}
            title="Viiden vuoden keskitetty keskiarvo (vain piirto)"
          >
            Tasoitus 5 v
          </Nappi>
          <Nappi
            on={tila.linssi}
            onClick={() => aseta({ linssi: !tila.linssi })}
            title="Merkitsee sarjat, joiden suunnasta on laaja yksimielisyys (ei muuta käyriä)"
          >
            Suuntalinssi
          </Nappi>
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-[13rem_minmax(0,1fr)_21rem] xl:grid-cols-[15rem_minmax(0,1fr)_25rem]">
        {/* --- käyrien valinta */}
        <aside
          className="order-2 border-b p-3 lg:order-none lg:overflow-y-auto lg:border-b-0 lg:border-r"
          aria-label="Käyrät"
        >
          <div className="flex gap-1.5">
            <Nappi
              on={moodi === "teemat"}
              onClick={() => aseta({ kayrat: "teemat", valitut: null })}
            >
              Teemat
            </Nappi>
            <Nappi
              on={moodi === "ryhmat"}
              onClick={() => aseta({ kayrat: "ryhmat", valitut: null, erikseen: false })}
            >
              Yhdessä liikkuvat
            </Nappi>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {raja
              ? `Käyrät, jotka alkavat ennen vuotta ${raja} (${ehdokkaat.length}/${raaka.length}). `
              : ""}
            Järjestys: suurin ero nyt ensin. Palkki = viimeisin ero (−1…+1); luku = alkuvuosi.
          </p>
          <ul className="mt-2 grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
            {jarjestetty.map((k) => {
              const p = viimeisin(k.arvot);
              const on = nak.includes(k.id);
              return (
                <li key={k.id}>
                  <label
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-2 py-1 text-xs ${on ? "border-foreground" : "border-transparent text-muted-foreground hover:border-border"}`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={on}
                      onChange={() => toggle(k.id)}
                    />
                    <span
                      className="h-1 w-4 shrink-0 rounded-full"
                      style={{ background: on ? vari(k.id) : "var(--border)" }}
                    />
                    <span
                      className="min-w-0 flex-1 truncate"
                      title={`${k.nimi}: ${k.sarjat.length} sarjaa`}
                    >
                      {k.nimi}
                    </span>
                    <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                      {alkuvuosi(k.arvot)}
                    </span>
                    <svg width={36} height={8} aria-hidden className="shrink-0">
                      <line x1={18} x2={18} y1={0} y2={8} stroke="var(--border)" />
                      {p && (
                        <rect
                          x={p.v >= 0 ? 18 : +(18 + 18 * p.v).toFixed(2)}
                          y={1}
                          width={+Math.max(1, 18 * Math.abs(p.v)).toFixed(2)}
                          height={6}
                          fill={p.v >= 0 ? YLA : ALA}
                        />
                      )}
                    </svg>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="mt-2 flex gap-3 text-xs">
            <button
              className="underline underline-offset-4"
              onClick={() => aseta({ valitut: null })}
            >
              Erottuvimmat 4
            </button>
            <button className="underline underline-offset-4" onClick={() => aseta({ valitut: [] })}>
              Tyhjennä
            </button>
          </div>
          {pikat.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold">Suurimmat muutokset</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {pikat.map((p) => (
                  <button
                    key={`${p.id}-${p.vuosi}`}
                    aria-pressed={vuosi === p.vuosi}
                    onClick={() => setVuosi(p.vuosi)}
                    className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs ${vuosi === p.vuosi ? "bg-foreground text-background" : "bg-background hover:border-foreground"}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: vari(p.id) }} />
                    {p.vuosi} {p.d > 0 ? "↑" : "↓"}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* --- kuva */}
        <section
          className="order-1 flex min-h-[36rem] flex-col p-2 lg:order-none lg:min-h-0"
          aria-label="Erokäyrät ja tapahtumat"
        >
          <div ref={ref} className="relative min-h-0 flex-1">
            {w0 > 0 && (
              <svg
                width={w}
                height={h}
                role="img"
                aria-label={`Erokäyrät ${alku}–${LOPPU}: ${nakyvat.map((k) => k.nimi).join(", ")}. Tarkasteluvuosi ${vuosi}. Nuolinäppäimet vaihtavat vuotta.`}
                tabIndex={0}
                className="absolute inset-0 cursor-crosshair touch-pan-y select-none outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setVuosi(vuosiPisteesta(e));
                }}
                onPointerMove={(e) => {
                  const v = vuosiPisteesta(e);
                  if (e.buttons) setVuosi(v);
                  else if (e.pointerType === "mouse") setHover(v);
                }}
                onPointerLeave={() => setHover(null)}
                onKeyDown={nappain}
              >
                <rect
                  x={xr(vuosi - IKKUNA - 0.5)}
                  y={T}
                  width={xr(vuosi + IKKUNA + 0.5) - xr(vuosi - IKKUNA - 0.5)}
                  height={h - T}
                  fill="var(--muted)"
                  opacity={0.7}
                />
                {kriisiAlueet.map((t) => (
                  <rect
                    key={t.avain}
                    x={xr(t.vuosi - 0.5)}
                    y={T}
                    width={Math.max(1, xr(t.loppu + 0.5) - xr(t.vuosi - 0.5))}
                    height={hp}
                    fill="var(--foreground)"
                    opacity={0.05}
                  />
                ))}
                {[-1, -0.5, 0, 0.5, 1].map((v) => (
                  <g key={v}>
                    <line
                      x1={L}
                      x2={w - R}
                      y1={y(v)}
                      y2={y(v)}
                      stroke={v === 0 ? "var(--foreground)" : "var(--border)"}
                      strokeWidth={v === 0 ? 1.4 : 1}
                    />
                    <text
                      x={L - 5}
                      y={y(v) + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="var(--muted-foreground)"
                    >
                      {v === 0 ? "0" : sg(v, 1)}
                    </text>
                  </g>
                ))}
                <text x={L + 6} y={y(1) + 14} fontSize="12" fontWeight={600} fill={YLA}>
                  Suomi ylempänä ↑
                </text>
                <text x={L + 6} y={y(-1) - 6} fontSize="12" fontWeight={600} fill={ALA}>
                  Suomi alempana ↓
                </text>
                <text
                  x={w - R - 4}
                  y={y(0) - 5}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--muted-foreground)"
                >
                  {erikseenOn ? "verrokin taso" : "verrokkien taso"}
                </text>

                {/* käyrät */}
                {erikseenOn
                  ? parit.flatMap(({ maa, kayrat }) =>
                      kayrat
                        .filter((k) => nak.includes(k.id))
                        .map((k) => (
                          <path
                            key={`${maa}-${k.id}`}
                            d={kaari(nayta(k.arvot), x, y, alku)}
                            fill="none"
                            stroke={vari(k.id)}
                            strokeWidth={2}
                            strokeDasharray={VERROKKI_VIIVA[maa]}
                            strokeLinecap="round"
                          />
                        )),
                    )
                  : nakyvat.map((k) => (
                      <path
                        key={k.id}
                        d={kaari(nayta(k.arvot), x, y, alku)}
                        fill="none"
                        stroke={vari(k.id)}
                        strokeWidth={2.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                {!erikseenOn &&
                  nakyvat.flatMap((k) => {
                    const viiva = nayta(k.arvot);
                    return poikkeamat(k.arvot)
                      .filter((p) => p.huippu.vuosi >= alku)
                      .map((p) => {
                        const v = at(viiva, p.huippu.vuosi);
                        return v == null ? null : (
                          <circle
                            key={`${k.id}-${p.alku}`}
                            cx={x(p.huippu.vuosi)}
                            cy={y(v)}
                            r={3.5 + 6 * Math.max(0, (p.harvinaisuus - 0.9) / 0.1)}
                            fill="var(--background)"
                            stroke={vari(k.id)}
                            strokeWidth={2}
                          >
                            <title>
                              {k.nimi} {p.alku === p.loppu ? p.alku : `${p.alku}–${p.loppu}`}:
                              nopeampi muutos kuin {Math.round(100 * p.harvinaisuus)} % käyrän
                              muutoksista
                            </title>
                          </circle>
                        );
                      });
                  })}
                {/* valittu vuosi */}
                <line
                  x1={x(vuosi)}
                  x2={x(vuosi)}
                  y1={T}
                  y2={h}
                  stroke="var(--foreground)"
                  strokeWidth={1.5}
                />
                {(erikseenOn
                  ? parit.flatMap((p) => p.kayrat.filter((k) => nak.includes(k.id)))
                  : nakyvat
                ).map((k, i) => {
                  const v = at(nayta(k.arvot), vuosi);
                  return v == null ? null : (
                    <circle
                      key={`${k.id}-${i}`}
                      cx={x(vuosi)}
                      cy={y(v)}
                      r={4}
                      fill="var(--card)"
                      stroke={vari(k.id)}
                      strokeWidth={2.2}
                    />
                  );
                })}
                {hover !== null && hover !== vuosi && (
                  <line
                    x1={x(hover)}
                    x2={x(hover)}
                    y1={T}
                    y2={h}
                    stroke="var(--foreground)"
                    strokeDasharray="2 3"
                    opacity={0.6}
                  />
                )}
                <text
                  x={Math.min(w - R - 2, Math.max(L + 2, x(nayttoVuosi)))}
                  y={T - 7}
                  textAnchor={
                    x(nayttoVuosi) > w - 140 ? "end" : x(nayttoVuosi) < L + 140 ? "start" : "middle"
                  }
                  fontSize="12"
                  fontWeight={600}
                  fill="var(--foreground)"
                >
                  {nayttoVuosi}
                  {hovHal ? ` · ${hovHal.nimi}` : ""}
                </text>

                {/* aika-akseli */}
                {tikit.map((v) => (
                  <text
                    key={v}
                    x={x(v)}
                    y={T + hp + 14}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--muted-foreground)"
                  >
                    {v}
                  </text>
                ))}

                {/* kaistat */}
                {kaistat.map((k) => (
                  <text
                    key={k.id}
                    x={L}
                    y={kaistaY[k.id]! + 9}
                    fontSize="10.5"
                    fill="var(--muted-foreground)"
                  >
                    {kapea && k.id === "jst"
                      ? "Pankkikriisit FI · SE · DK · NO"
                      : kapea && k.id === "merkki"
                        ? "Kulttuuri ja urheilu"
                        : k.nimi}
                  </text>
                ))}
                {piirto.map((t) => {
                  const on = lahella3(t, vuosi);
                  const fill = on ? "var(--foreground)" : "var(--muted-foreground)";
                  const cx = x(t.vuosi);
                  if (t.lahde === "jst") {
                    const i = KRIISIMAAT.indexOf(t.maa!);
                    return (
                      <rect
                        key={t.avain}
                        x={cx - 2.5}
                        y={kaistaY["jst"]! + 13 + i * 6.5}
                        width={5}
                        height={5}
                        fill={t.maa === "FIN" ? fill : "var(--muted-foreground)"}
                        opacity={on ? 1 : 0.5}
                      >
                        <title>
                          {t.nimi} {t.vuosi}
                        </title>
                      </rect>
                    );
                  }
                  if (t.vuosi < alku && t.kaista !== "kriisi") return null;
                  const cy = kaistaY[t.kaista]! + 17;
                  if (t.kaista === "kriisi")
                    return (
                      <rect
                        key={t.avain}
                        x={xr(t.vuosi - 0.5)}
                        y={cy - 4}
                        width={Math.max(3, xr(t.loppu + 0.5) - xr(t.vuosi - 0.5))}
                        height={8}
                        rx={2}
                        fill={fill}
                        opacity={on ? 1 : 0.5}
                      >
                        <title>{t.nimi}</title>
                      </rect>
                    );
                  if (t.kaista === "paatos") {
                    const r = 2.5 + (t.paino - 3) * 1.3;
                    return (
                      <path
                        key={t.avain}
                        d={`M${cx},${cy - r}l${r},${r}l${-r},${r}l${-r},${-r}z`}
                        fill={fill}
                        opacity={on ? 1 : 0.45}
                      >
                        <title>{t.nimi}</title>
                      </path>
                    );
                  }
                  if (t.kaista === "muutos")
                    return (
                      <circle
                        key={t.avain}
                        cx={cx}
                        cy={cy}
                        r={1.5 + (t.paino - 3)}
                        fill={fill}
                        opacity={on ? 1 : 0.35}
                      >
                        <title>{t.nimi}</title>
                      </circle>
                    );
                  return (
                    <rect
                      key={t.avain}
                      x={cx - 1}
                      y={cy - 5}
                      width={2}
                      height={10}
                      fill={fill}
                      opacity={on ? 1 : 0.45}
                    />
                  );
                })}
                {MERKIT.filter((t) => t.v >= alku).map((t) => {
                  const on = merkkiLahella(t, vuosi);
                  const cx = x(t.v);
                  const cy = kaistaY["merkki"]! + 17;
                  const fill = on ? "var(--foreground)" : "var(--muted-foreground)";
                  return t.sp ? (
                    <path
                      key={`m:${t.v}:${t.t}`}
                      d={`M${cx},${cy - 4}l4,7h-8z`}
                      fill={fill}
                      opacity={on ? 1 : 0.45}
                    >
                      <title>
                        {t.v} {t.t} ({t.laji})
                      </title>
                    </path>
                  ) : (
                    <circle
                      key={`m:${t.v}:${t.t}`}
                      cx={cx}
                      cy={cy}
                      r={2.6}
                      fill="none"
                      stroke={fill}
                      strokeWidth={1.3}
                      opacity={on ? 1 : 0.45}
                    >
                      <title>
                        {t.v} {t.t} ({t.laji})
                      </title>
                    </circle>
                  );
                })}
                {HALLITUKSET.map((g, i) => {
                  const a = Math.max(alku - 0.5, murto(g.alku) - 0.5);
                  const b = Math.min(LOPPU + 0.5, (g.loppu ? murto(g.loppu) : LOPPU + 1) - 0.5);
                  if (b <= a) return null;
                  const valittu = hal?.nro === g.nro;
                  const leveys = Math.max(0.5, x(b) - x(a) - 0.5);
                  const nimi = lyhytHallitus(g.nimi);
                  const mahtuu = leveys > nimi.length * 5.6 + 6;
                  const gy = kaistaY["hallitus"]! + 13;
                  return (
                    <g key={g.nro}>
                      <rect
                        x={x(a)}
                        y={gy}
                        width={leveys}
                        height={16}
                        fill={valittu ? "var(--foreground)" : "var(--muted-foreground)"}
                        opacity={valittu ? 1 : i % 2 ? 0.32 : 0.18}
                      >
                        <title>{g.nimi}</title>
                      </rect>
                      {mahtuu && (
                        <text
                          x={x(a) + 3}
                          y={gy + 11.5}
                          fontSize="9.5"
                          fill={valittu ? "var(--background)" : "var(--foreground)"}
                          pointerEvents="none"
                        >
                          {nimi}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
          <p className="px-1 pt-1 text-[11px] leading-snug text-muted-foreground">
            Napauta tai vedä kuvaa · ← → vuosi, PgUp/PgDn 10 v. Pallo = poikkeuksellisen nopea
            muutos käyrän omaan historiaan nähden (suurempi pallo = harvinaisempi). Harmaa kaista =
            vuosi ±{IKKUNA} v.
            {erikseenOn && " Viivat: Ruotsi yhtenäinen, Tanska katkoviiva, Norja pisteviiva."}
          </p>
        </section>

        {/* --- tarkasteluvuoden paneeli */}
        <aside
          className="order-3 flex flex-col border-t lg:order-none lg:min-h-0 lg:border-l lg:border-t-0"
          aria-live="polite"
          aria-label={`Vuosi ${vuosi}`}
        >
          <div className="border-b px-4 pb-2 pt-3">
            <div className="flex items-baseline gap-3">
              <button
                aria-label="Edellinen vuosi"
                className="rounded border px-2 text-sm"
                onClick={() => setVuosi(vuosi - 1)}
              >
                ‹
              </button>
              <h2 className="font-display text-3xl tabular-nums">{vuosi}</h2>
              <button
                aria-label="Seuraava vuosi"
                className="rounded border px-2 text-sm"
                onClick={() => setVuosi(vuosi + 1)}
              >
                ›
              </button>
              <span className="min-w-0 truncate text-sm text-muted-foreground">
                {hal ? hal.nimi : "ei hallitusta aineistossa"}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-0.5" role="tablist">
              {(
                [
                  ["kayrat", "Käyrät"],
                  ["tapahtumat", `Tapahtumat ±${IKKUNA} v (${lahi.length})`],
                  ["lahentyminen", "Lähentyminen"],
                  ["ohje", "Lue näin"],
                ] as const
              ).map(([id, nimi]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={valilehti === id}
                  onClick={() => setValilehti(id)}
                  className={`rounded-t-md border-b-2 px-1.5 py-1 text-[13px] ${valilehti === id ? "border-foreground font-semibold" : "border-transparent text-muted-foreground"}`}
                >
                  {nimi}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3" role="tabpanel">
            {valilehti === "kayrat" &&
              (rivit.length ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    Muutos: {vuosi - SIIVU}–{vuosi - 1} → {vuosi + 1}–{vuosi + SIIVU},
                    vuosittaisista arvoista.
                  </p>
                  {tila.linssi && (
                    <p className="mt-1 text-xs">
                      <strong>Suuntalinssi:</strong> {SUUNTA_LAUSE} Käyriä ei arvoteta; merkinnät
                      koskevat yksittäisiä sarjoja ja vertaavat verrokkien keskiarvoon.
                    </p>
                  )}
                  <ul>
                    {rivit.map(({ k, m, tav }, i) => {
                      const v = at(k.arvot, vuosi);
                      const aj = m && i < 3 ? ajurit(k.sarjat, maat, vuosi) : [];
                      return (
                        <li key={k.id} className="border-b py-2.5 text-sm last:border-0">
                          <div className="flex items-baseline gap-2">
                            <span
                              className="inline-block h-1 w-4 shrink-0 rounded-full"
                              style={{ background: vari(k.id) }}
                            />
                            <strong className="min-w-0 flex-1 truncate">{k.nimi}</strong>
                            <span
                              className="tabular-nums"
                              style={{ color: v == null ? undefined : v > 0 ? YLA : ALA }}
                            >
                              {v == null ? "–" : sg(v, 2)}
                            </span>
                          </div>
                          {selitteet(k.id, maat).map((t) => (
                            <p key={t} className="mt-0.5 pl-6 text-xs text-muted-foreground">
                              {t}
                            </p>
                          ))}
                          {tila.linssi && (
                            <LinssiRivit sarjat={k.sarjat} id={k.id} maat={maat} vuosi={vuosi} />
                          )}
                          {erikseenOn && (
                            <p className="mt-0.5 pl-6 text-xs tabular-nums text-muted-foreground">
                              {parit
                                .map(({ maa, kayrat }) => {
                                  const a = at(
                                    kayrat.find((x) => x.id === k.id)?.arvot ?? [],
                                    vuosi,
                                  );
                                  return `${VERROKKI_NIMI[maa]} ${a == null ? "–" : sg(a, 2)}`;
                                })
                                .join(" · ")}
                            </p>
                          )}
                          {m ? (
                            <p className="mt-0.5 pl-6 text-xs">
                              <span className="tabular-nums">
                                {sg(m.ennen, 2)} → {sg(m.jalkeen, 2)}
                              </span>{" "}
                              {tav !== null && tav >= TAVALLINEN ? (
                                <strong>
                                  · nopeampi kuin {Math.round(100 * tav)} % käyrän muutoksista
                                </strong>
                              ) : (
                                <span className="text-muted-foreground">
                                  · tavallista vaihtelua
                                </span>
                              )}
                            </p>
                          ) : (
                            <p className="mt-0.5 pl-6 text-xs text-muted-foreground">
                              Muutosta ei voi laskea (liian vähän havaintoja).
                            </p>
                          )}
                          {aj.length > 0 && (
                            <ul className="mt-1 pl-6 text-xs">
                              {aj.map((a) => (
                                <li key={a.s.id} className="flex gap-2">
                                  <Link
                                    to="/pohjoismainen-peili-2"
                                    search={{ sarja: a.s.id } as never}
                                    hash="sarja"
                                    className="min-w-0 flex-1 truncate underline decoration-dotted underline-offset-4"
                                    title={`${a.s.nimi} – avaa sarja peili 2:ssa`}
                                  >
                                    {a.s.nimi}
                                  </Link>
                                  <span className="tabular-nums">
                                    {a.d > 0 ? "↑" : "↓"} {sg(Math.abs(a.d), 2).replace("+", "")}
                                  </span>
                                  {tila.linssi &&
                                    linssiMerkinnat([a.s], maat, vuosi).map((x) => (
                                      <span
                                        key="l"
                                        className={LINSSI_LUOKKA[x.tulos]}
                                        title={`${TULOS_TEKSTI[x.tulos]} (${x.peruste})`}
                                      >
                                        {TULOS_TEKSTI[x.tulos].split(" ")[0]}
                                      </span>
                                    ))}
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Valitse vähintään yksi käyrä.</p>
              ))}

            {valilehti === "tapahtumat" && (
              <>
                {[
                  ...KAISTAT.map((k) => ({ id: k.id as string, nimi: k.nimi })),
                  { id: "jst", nimi: "Pankkikriisit (JST)" },
                ].map((ka) => {
                  const lista = jarjesta(
                    lahi.filter((t) =>
                      ka.id === "jst"
                        ? t.lahde === "jst"
                        : t.lahde !== "jst" && t.kaista === (ka.id as Kaista),
                    ) as Tapahtuma[],
                    vuosi,
                    teemaNimet,
                  ) as Tapahtuma3[];
                  if (!lista.length) return null;
                  const nakyy = auki[ka.id] ? lista : lista.slice(0, 4);
                  return (
                    <div key={ka.id} className="mb-3">
                      <h3 className="text-sm font-semibold">
                        {ka.nimi}{" "}
                        <span className="font-normal text-muted-foreground">({lista.length})</span>
                      </h3>
                      <ul>
                        {nakyy.map((t) => (
                          <TapahtumaRivi key={t.avain} t={t} vuosi={vuosi} teemat={teemaNimet} />
                        ))}
                      </ul>
                      {lista.length > 4 && (
                        <button
                          className="text-xs underline underline-offset-4"
                          onClick={() => setAuki({ ...auki, [ka.id]: !auki[ka.id] })}
                        >
                          {auki[ka.id] ? "Näytä vähemmän" : `Näytä kaikki ${lista.length}`}
                        </button>
                      )}
                    </div>
                  );
                })}
                {lahiMerkit.length > 0 && (
                  <div className="mb-3">
                    <h3 className="text-sm font-semibold">
                      Kulttuuri ja urheilu: merkkipaalut{" "}
                      <span className="font-normal text-muted-foreground">
                        ({lahiMerkit.length})
                      </span>
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Taustamerkintöjä Suomen aikajanalle; eivät mukana tapahtumien laskennassa.
                    </p>
                    <ul>
                      {lahiMerkit.map((t) => (
                        <MerkkiRivi key={`${t.v}:${t.t}`} t={t} />
                      ))}
                    </ul>
                  </div>
                )}
                {!lahi.length && !lahiMerkit.length && (
                  <p className="text-sm text-muted-foreground">Ei kirjattuja tapahtumia.</p>
                )}
              </>
            )}

            {valilehti === "lahentyminen" && (
              <Lahentyminen kayrat={jarjestetty} maat={maat} vuosi={vuosi} alku={alku} vari={vari} />
            )}

            {valilehti === "ohje" && (
              <div className="space-y-2 text-sm">
                <p>
                  Jokainen käyrä on yhden teeman (tai yhdessä liikkuvan ryhmän) sarjojen
                  keskimääräinen ero verrokkeihin. Nolla on verrokkien taso; +1 ja −1 ovat sarjojen
                  oman historian suurimpia eroja. Ylhäällä Suomen luvut ovat suurempia – ei
                  parempia.
                </p>
                {nakyvat
                  .flatMap((k) => selitteet(k.id, maat).map((t) => ({ id: k.id, t })))
                  .map(({ id, t }) => (
                    <p key={id + t}>
                      <strong>{id}:</strong> {t}
                    </p>
                  ))}
                <p>
                  <strong>Suuntalinssi</strong> (painike yläpalkissa) merkitsee vain ne yksittäiset
                  sarjat, joiden suunnasta on laaja yksimielisyys kansainvälisissä mittaristoissa
                  (esimerkiksi työttömyys, elinajanodote, demokratia): ▲ Suomi edullisemmin tai ▼
                  Suomi epäedullisemmin kuin verrokkien keskiarvo. Muut sarjat jäävät arvottamatta,
                  ja syy kerrotaan. Julkiselle velalle ja alijäämälle näytetään EU:n viitearvot 60 % ja
                  3 % BKT:sta. Linssi ei muuta käyriä eikä laske kokonaisarvosanaa. {SUUNTA_LAUSE}
                </p>
                <p>
                  Teeman sisällä vastakkaisiin suuntiin poikkeavat sarjat kumoavat toisiaan: käyrä
                  lähellä nollaa ei tarkoita, ettei eroja ole. Yksittäiset sarjat näkyvät{" "}
                  <Link to="/pohjoismainen-peili-2" className="underline underline-offset-4">
                    peili 2:n
                  </Link>{" "}
                  kartassa.
                </p>
                <p>
                  Pallo merkitsee jaksoa, jossa käyrä muuttui nopeammin kuin 90 %:ssa sen omista
                  vuosista. Tasoitus koskee vain viivaa; muutokset lasketaan vuosittaisista
                  arvoista.
                </p>
                <p className="text-muted-foreground">
                  Lähteet: käyttäjän 153 sarjan työkirja (mm. GMD, LTP, PWT, JST, WID, Gapminder,
                  OWID, OECD, Maailmanpankki, Eurostat, V-Dem, Maddison, Historical Criminal
                  Statistics). JST-sarjat ja pankkikriisit CC BY-NC-SA 4.0, V-Dem CC BY-SA 4.0.
                  Vapaa-aika-teeman täydennykset: OECD (eläkevuodet, vapaa-ajan kulutusosuus), CC BY
                  4.0. Kulttuurin, kansalaisyhteiskunnan, väestönkehityksen, muuttoliikkeen,
                  kaupungistumisen, ulkomaankaupan ja toimialojen teemat sekä kulttuurin ja urheilun
                  merkkipaalut: TTT:n visuaalinen peili (mm. Nordic Statistics, Nordicom, V-Dem, HYDE,
                  CEPII, Maailmanpankki, Eurostat); lisenssit sarjakohtaisesti, osa tarkistamatta.
                  Julkisen talouden alijäämä on lähteen ylijäämäsarja käännettynä (positiivinen =
                  alijäämä). Tapahtumat: Murrosmatriisin kartta, lakikartta, selitysatlas. Säännöt:
                  docs/pohjoismainen-peili-3.md ja docs/pohjoismainen-peili-2.md.{" "}
                  <Link to="/pohjoismainen-peili" className="underline underline-offset-4">
                    Peili 1
                  </Link>{" "}
                  ja{" "}
                  <Link to="/pohjoismainen-peili-2" className="underline underline-offset-4">
                    peili 2
                  </Link>{" "}
                  säilyvät.
                </p>
              </div>
            )}
          </div>

          <p className="border-t bg-muted/60 px-4 py-2 text-xs">
            <strong>Samanaikaisuus, ei vaikutusarvio.</strong> Vuodesta {alku} lähtien ±{IKKUNA} v
            ikkunaan osuu keskimäärin {Math.round(pt.keski)} tapahtumaa, ja{" "}
            {Math.round(100 * pt.osuus)} %:ssa vuosista lähellä on kriisi, sokki, uudistus tai
            päätös.
          </p>
        </aside>
      </div>
    </div>
  );
}

const LAHDE: Record<Tapahtuma3["lahde"], string> = {
  kartta: "Murrosmatriisin kartan ilmiö (toimituksellinen kuvaus)",
  lakikartta: "Lakikartta",
  selitysatlas: "Selitysatlas",
  jst: "Jordà–Schularick–Taylor Macrohistory Database R6 (CC BY-NC-SA 4.0)",
};

const SUUNNAT = [
  ["erkaantunut", "Etäisyys kasvoi"],
  ["ennallaan", "Ennallaan"],
  ["lahentynyt", "Etäisyys pieneni"],
] as const;

function Lahentyminen({
  kayrat,
  maat,
  vuosi,
  alku,
  vari,
}: {
  kayrat: Erokayra[];
  maat: Maa[];
  vuosi: number;
  alku: number;
  vari: (id: string) => string;
}) {
  const { vali, jakso, raja } = LAHENTYMINEN;
  const rivit = kayrat.map((k) => ({ k, l: lahentyminen(k, maat, vuosi) }));
  const ei = rivit.filter((r) => !r.l).map((r) => r.k.nimi);
  const W = 84;
  const H = 18;
  const x = (v: number) => ((v - alku) / (LOPPU - alku)) * W;
  return (
    <div className="text-sm">
      <p className="text-xs text-muted-foreground">
        Suomen etäisyys verrokeista {vuosi - vali - jakso + 1}–{vuosi - vali} →{" "}
        {vuosi - jakso + 1}–{vuosi}. Etäisyys on teeman sarjojen erojen itseisarvojen keskiarvo
        (0 = verrokkien tasolla, 1 = sarjojen oma suurin ero); muutosraja ±{String(raja).replace(".", ",")}.
        Lähentyminen ei ole parempi eikä huonompi kuin erkaantuminen.
      </p>
      {SUUNNAT.map(([suunta, otsikko]) => {
        const lista = rivit
          .filter((r) => r.l?.suunta === suunta)
          .sort((a, b) => Math.abs(b.l!.d) - Math.abs(a.l!.d));
        if (!lista.length) return null;
        return (
          <div key={suunta} className="mt-3">
            <h3 className="text-sm font-semibold">
              {otsikko} <span className="font-normal text-muted-foreground">({lista.length})</span>
            </h3>
            <ul>
              {lista.map(({ k, l }) => {
                const e = etaisyys(k, maat);
                const osat: string[] = [];
                let auki = false;
                e.forEach((v, i) => {
                  const vv = ALKU + i;
                  if (v == null || vv < alku) {
                    auki = false;
                    return;
                  }
                  osat.push(`${auki ? "L" : "M"}${x(vv).toFixed(1)},${(H - 1 - v * (H - 2)).toFixed(1)}`);
                  auki = true;
                });
                return (
                  <li key={k.id} className="border-b py-1.5 last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="h-1 w-3 shrink-0 rounded-full" style={{ background: vari(k.id) }} />
                      <span className="min-w-0 flex-1 truncate" title={k.nimi}>
                        {k.nimi}
                      </span>
                      <svg width={W} height={H} aria-hidden className="shrink-0">
                        <rect x={x(vuosi - vali - jakso + 0.5)} width={x(alku + jakso) - x(alku)} y={0} height={H} fill="var(--border)" opacity={0.7} />
                        <rect x={x(vuosi - jakso + 0.5)} width={x(alku + jakso) - x(alku)} y={0} height={H} fill="var(--border)" opacity={0.7} />
                        <path d={osat.join("")} fill="none" stroke="var(--foreground)" strokeWidth={1} />
                      </svg>
                    </div>
                    <p className="pl-5 text-xs tabular-nums text-muted-foreground">
                      {l!.ennen.toFixed(2).replace(".", ",")} → {l!.nyt.toFixed(2).replace(".", ",")} (
                      {sg(l!.d, 2)})
                      {l!.puoliVaihtui && (
                        <span className="ml-1 text-foreground">· Suomi siirtyi verrokkien toiselle puolelle</span>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {ei.length > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          Ei laskettavissa tälle vuodelle (liian vähän havaintoja): {ei.join(", ")}.
        </p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Pikkukuva: etäisyys {alku}–{LOPPU}, harmaat jaksot verrataan. Samanaikaisuus, ei
        vaikutusarvio.
      </p>
    </div>
  );
}

const LINSSI_LUOKKA: Record<string, string> = {
  edullisempi: "font-semibold",
  epaedullisempi: "text-muted-foreground",
  tasolla: "text-muted-foreground",
  "ei havaintoa": "text-muted-foreground",
};
const prosentti = (x: number | null) =>
  x == null ? "–" : x.toFixed(1).replace(".", ",").replace("-", "−");

/** Suuntalinssi yhden käyrän kortissa: arvotetut sarjat tai syy, miksi ei arvoteta. */
function LinssiRivit({
  sarjat,
  id,
  maat,
  vuosi,
}: {
  sarjat: Erokayra["sarjat"];
  id: string;
  maat: Maa[];
  vuosi: number;
}) {
  const m = linssiMerkinnat(sarjat, maat, vuosi);
  const v = viitteet(sarjat, maat, vuosi);
  return (
    <div className="mt-1 rounded border border-dashed px-2 py-1 text-xs" aria-label="Suuntalinssi">
      {m.length ? (
        <ul>
          {m.map((x) => (
            <li
              key={x.s.id}
              className="flex gap-2"
              title={`${x.peruste}. Skaalattu ero ${x.k == null ? "–" : sg(x.k, 2)} (−1…+1).`}
            >
              <span className="min-w-0 flex-1 truncate">{x.s.nimi}</span>
              <span className={`shrink-0 ${LINSSI_LUOKKA[x.tulos]}`}>{TULOS_TEKSTI[x.tulos]}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">
          Ei arvotettuja sarjoja: {EI_ARVOTETA[id] ?? EI_ARVOTETA_MUU}.
        </p>
      )}
      {v.map((r) => (
        <p key={r.id} className="tabular-nums text-muted-foreground">
          EU:n viitearvo, {r.nimi} {r.viite} % BKT:sta ·{" "}
          {r.arvot.map((a) => `${VERROKKI_NIMI[a.maa]} ${prosentti(a.arvo)}`).join(" · ")}
        </p>
      ))}
    </div>
  );
}

function MerkkiRivi({ t }: { t: Merkkipaalu }) {
  return (
    <li className="border-b last:border-0">
      <details className="py-1.5 text-sm">
        <summary className="grid cursor-pointer grid-cols-[3.6rem_minmax(0,1fr)] gap-x-2">
          <span className="tabular-nums text-muted-foreground">{t.v}</span>
          <span className="min-w-0">{t.t}</span>
        </summary>
        <div className="mt-1 pl-[4.1rem] text-xs text-muted-foreground">
          <p className="uppercase tracking-wide">{t.laji}</p>
          {t.mk && <p className="mt-1">{t.mk}</p>}
          <p className="mt-1">
            Lähde:{" "}
            {t.u
              .split(" ; ")
              .filter((u) => u.startsWith("https://"))
              .map((u, i) => (
                <a key={u} href={u} target="_blank" rel="noreferrer" className="mr-2 underline underline-offset-4">
                  {i ? `linkki ${i + 1}` : new URL(u).hostname.replace(/^www\./, "")}
                </a>
              ))}
          </p>
        </div>
      </details>
    </li>
  );
}

function TapahtumaRivi({ t, vuosi, teemat }: { t: Tapahtuma3; vuosi: number; teemat: string[] }) {
  const yhteiset = t.teemat.filter((x) => teemat.includes(x));
  return (
    <li className="border-b last:border-0">
      <details className="py-1.5 text-sm">
        <summary className="grid cursor-pointer grid-cols-[3.6rem_minmax(0,1fr)] gap-x-2">
          <span className="tabular-nums text-muted-foreground">
            {t.vuosi}
            {t.loppu > t.vuosi ? `–${t.loppu > LOPPU ? "" : String(t.loppu).slice(2)}` : ""}
          </span>
          <span className="min-w-0">
            {t.nimi}
            {kaynnissa(t as Tapahtuma, vuosi) && (
              <span className="ml-1.5 rounded-full border px-1.5 text-[10px]">käynnissä</span>
            )}
            {yhteiset.length > 0 && (
              <span className="ml-1.5 rounded-full bg-muted px-1.5 text-[10px]">
                sama aihepiiri
              </span>
            )}
          </span>
        </summary>
        <div className="mt-1 pl-[4.1rem] text-xs text-muted-foreground">
          <p className="uppercase tracking-wide">{t.laji}</p>
          {t.teksti && <p className="mt-1">{t.teksti}</p>}
          {t.seuraus && (
            <p className="mt-1">
              <span className="font-medium text-foreground">
                Kartan kirjaama pitkä vaikutus (tulkinta):
              </span>{" "}
              {t.seuraus}
            </p>
          )}
          <p className="mt-1">Lähde: {LAHDE[t.lahde]}</p>
        </div>
      </details>
    </li>
  );
}
