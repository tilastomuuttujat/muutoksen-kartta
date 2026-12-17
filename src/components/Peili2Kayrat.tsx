// Pohjoismainen peili 2: erokäyrät teemoittain tai yhdessä liikkuvina ryhminä asteikolla −1…1.
// Säännöt: docs/pohjoismainen-peili-2.md (lisäys "erokäyrät").
import { useMemo, useState } from "react";
import type { Maa } from "@/lib/pohjoismaat-macro";
import { ALKU, LOPPU, erottuvimmat, ryhmaKayrat, tasoita, teemaKayrat, viimeisin, type Erokayra } from "@/lib/peili2";
import { monotonePath } from "@/lib/curve";
import { selitteet } from "@/lib/peili3";
import { ALA, YLA, sg, useWidth } from "@/components/Peili2Kartta";
import {
  HALLITUKSET,
  IKKUNA,
  KAISTAT,
  SIIVU,
  TAPAHTUMAT,
  TAVALLINEN,
  ajurit,
  hallitus,
  jarjesta,
  kaanteet,
  kaynnissa,
  lahella,
  muutos,
  murto,
  perustaso,
  tavallisuus,
  type Kaista,
  type Tapahtuma,
} from "@/lib/peili2-tapahtumat";

export type KayraTila = "teemat" | "ryhmat";
/** Toisistaan erottuvat värit: sävy kultaisen kulman välein, vaaleus vuorotellen. */
const vari0 = (i: number) => `oklch(${i % 2 ? 0.62 : 0.46} 0.15 ${Math.round((250 + i * 137.5) % 360)})`;

/** Kaartuva viiva vuosiarvoista; puuttuva vuosi katkaisee viivan. */
export function kaari(arvot: (number | null)[], eka: number, x: (vuosi: number) => number, y: (v: number) => number) {
  const osat: { x: number; y: number }[][] = [];
  let cur: { x: number; y: number }[] | null = null;
  arvot.forEach((v, i) => {
    if (v == null) cur = null;
    else {
      if (!cur) osat.push((cur = []));
      cur.push({ x: x(eka + i), y: y(v) });
    }
  });
  return osat.map(monotonePath).join(" ");
}

export function Peili2Kayrat({
  maat,
  alku,
  tila,
  tasoitus,
  onTila,
  onTasoitus,
  onSarja,
}: {
  maat: Maa[];
  alku: number;
  tila: KayraTila;
  tasoitus: boolean;
  onTila: (t: KayraTila) => void;
  onTasoitus: (t: boolean) => void;
  /** avaa sarjan omassa osiossaan */
  onSarja: (id: string) => void;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [valinnat, setValinnat] = useState<Partial<Record<KayraTila, string[]>>>({});
  const [vuosiValinta, setVuosi] = useState<number | null>(null);
  const [auki, setAuki] = useState<Partial<Record<Kaista, boolean>>>({});

  const maaAvain = maat.join();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const raaka = useMemo(() => (tila === "ryhmat" ? ryhmaKayrat(maat) : teemaKayrat(maat)), [tila, maaAvain]);
  const kaikki: Erokayra[] = raaka.map((k) => ({ ...k, arvot: tasoitus ? tasoita(k.arvot) : k.arvot }));
  const vari = (id: string) => vari0(kaikki.findIndex((k) => k.id === id));
  const nak = valinnat[tila] ?? erottuvimmat(kaikki);
  const nakyvat = kaikki.filter((k) => nak.includes(k.id));
  const toggle = (id: string) =>
    setValinnat({ ...valinnat, [tila]: nak.includes(id) ? nak.filter((x) => x !== id) : [...nak, id] });

  const vika = Math.max(alku, ...kaikki.map((k) => viimeisin(k.arvot)?.vuosi ?? alku));
  const vuosi = Math.min(vika, Math.max(alku, vuosiValinta ?? vika));
  const at = (k: Erokayra, v: number) => k.arvot[v - ALKU] ?? null;
  const karki = [...kaikki]
    .map((k) => ({ k, p: viimeisin(k.arvot) }))
    .filter((x) => x.p)
    .sort((a, b) => Math.abs(b.p!.v) - Math.abs(a.p!.v))[0];

  const w = width || 720;
  const hp = w < 500 ? 260 : 360;
  const L = 40;
  const R = 12;
  const T = 12;
  const KAISTA_H = 34;
  const kaistaY = (i: number) => T + hp + 26 + i * KAISTA_H;
  const h = kaistaY(KAISTAT.length + 1) + 2;
  const x = (v: number) => L + ((v - alku) / (LOPPU - alku)) * (w - L - R);
  const y = (v: number) => T + ((1 - v) / 2) * hp;
  const xr = (v: number) => Math.min(w - R, Math.max(L, x(v)));
  const askel = LOPPU - alku > 120 ? 25 : LOPPU - alku > 50 ? 10 : 5;
  const tikit: number[] = [];
  for (let v = Math.ceil(alku / askel) * askel; v <= LOPPU; v += askel) tikit.push(v);
  const rajaa = (v: number) => Math.min(vika, Math.max(alku, v));
  const osoita = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    setVuosi(rajaa(Math.round(alku + ((e.clientX - b.left - L) / (w - L - R)) * (LOPPU - alku))));
  };
  const nappain = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key];
    if (!d) return;
    e.preventDefault();
    setVuosi(rajaa(vuosi + d));
  };

  // Tulkinta: käyrän muutos lasketaan aina vuosittaisista arvoista, ei tasoitetusta viivasta.
  const raakaOf = (id: string) => raaka.find((k) => k.id === id)!;
  const nakRaaka = raaka.filter((k) => nak.includes(k.id));
  const pikat = kaanteet(nakRaaka, alku);
  const rivit = nakyvat
    .map((k) => {
      const a = raakaOf(k.id).arvot;
      return { k, m: muutos(a, vuosi), tav: tavallisuus(a, vuosi) };
    })
    .sort((a, b) => (b.m ? Math.abs(b.m.d) : -1) - (a.m ? Math.abs(a.m.d) : -1));
  const teemat = tila === "teemat" ? nak : [];
  const piirto = TAPAHTUMAT.filter((t) => t.loppu >= alku);
  const lahi = piirto.filter((t) => lahella(t, vuosi));
  const pt = perustaso(alku);
  const hal = hallitus(vuosi);
  const kriisit = piirto.filter((t) => t.kaista === "kriisi" && t.loppu > t.vuosi);
  const kymmenet = tikit.filter((v) => v <= vika);
  const yksikko = tila === "ryhmat" ? "ryhmä" : "teema";

  return (
    <section className="mt-10" aria-labelledby="kayrat-h">
      <h2 id="kayrat-h" className="font-display text-3xl">
        {karki
          ? `Kauimpana verrokeista on nyt ${karki.k.nimi.toLowerCase()}: Suomi ${karki.p!.v > 0 ? "ylempänä" : "alempana"}`
          : "Erokäyrät"}
      </h2>
      <p className="mt-3 max-w-3xl text-muted-foreground">
        Jokainen käyrä on yhden {tila === "ryhmat" ? "yhdessä liikkuvan ryhmän" : "teeman"} sarjojen keskimääräinen ero
        verrokkeihin. Nollaviiva on verrokkien taso, ja +1 tai −1 tarkoittaa sarjojen oman historian suurimpia eroja.
        Ylhäällä Suomen luvut ovat verrokkeja suurempia – se ei kerro, kumpi on parempi. Käyrien alla ovat samalla
        aika-akselilla kriisit, uudistukset, lait ja hallitukset: valitse vuosi, niin näet, mitä käyrissä ja niiden
        takana olevissa sarjoissa tapahtui ja mitä samaan aikaan päätettiin.
      </p>

      <div className="mt-5 rounded-xl border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-1 text-muted-foreground">Käyrät</span>
          {(
            [
              ["teemat", "Teemoittain"],
              ["ryhmat", "Yhdessä liikkuvat ryhmät"],
            ] as const
          ).map(([id, nimi]) => (
            <button
              key={id}
              aria-pressed={tila === id}
              className={`rounded-full border px-3 py-1.5 ${tila === id ? "bg-foreground text-background" : "bg-background"}`}
              onClick={() => onTila(id)}
            >
              {nimi}
            </button>
          ))}
          <span className="ml-3 mr-1 text-muted-foreground">Viiva</span>
          {(
            [
              [true, "Tasoitettu 5 v"],
              [false, "Vuosittain"],
            ] as const
          ).map(([t, nimi]) => (
            <button
              key={nimi}
              aria-pressed={tasoitus === t}
              className={`rounded-full border px-3 py-1.5 ${tasoitus === t ? "bg-foreground text-background" : "bg-background"}`}
              onClick={() => onTasoitus(t)}
            >
              {nimi}
            </button>
          ))}
        </div>

        <fieldset className="mt-4">
          <legend className="sr-only">Näytettävät käyrät</legend>
          <div className="flex flex-wrap gap-2 text-sm">
            {kaikki.map((k) => (
              <label
                key={k.id}
                className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 ${nak.includes(k.id) ? "border-foreground" : "text-muted-foreground"}`}
              >
                <input type="checkbox" checked={nak.includes(k.id)} onChange={() => toggle(k.id)} />
                <span className="h-1 w-5 rounded-full" style={{ background: vari(k.id) }} />
                {k.nimi}
                <span className="text-xs text-muted-foreground">{k.sarjat.length}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {pikat.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-1 text-muted-foreground">Suurimmat muutokset näkyvissä käyrissä</span>
            {pikat.map((p) => (
              <button
                key={`${p.id}-${p.vuosi}`}
                aria-pressed={vuosi === p.vuosi}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 ${vuosi === p.vuosi ? "bg-foreground text-background" : "bg-background"}`}
                onClick={() => setVuosi(p.vuosi)}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: vari(p.id) }} />
                {p.vuosi} · {p.nimi} {p.d > 0 ? "↑" : "↓"}
              </button>
            ))}
          </div>
        )}

        <div ref={ref} className="mt-4">
          <svg
            width={w}
            height={h}
            role="img"
            aria-label={`Erokäyrät ja tapahtumat ${alku}–${LOPPU}: ${nakyvat.map((k) => k.nimi).join(", ")}. Tarkasteluvuosi ${vuosi}. Nuolinäppäimet vaihtavat vuotta.`}
            tabIndex={0}
            className="block cursor-crosshair touch-pan-y select-none outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              osoita(e);
            }}
            onPointerMove={(e) => {
              if (e.buttons) osoita(e);
            }}
            onKeyDown={nappain}
          >
            <rect
              x={xr(vuosi - IKKUNA - 0.5)}
              y={T}
              width={xr(vuosi + IKKUNA + 0.5) - xr(vuosi - IKKUNA - 0.5)}
              height={h - T - 2}
              fill="var(--muted)"
              opacity={0.75}
            />
            {kriisit.map((t) => (
              <rect
                key={t.avain}
                x={xr(t.vuosi - 0.5)}
                y={T}
                width={Math.max(1, xr(t.loppu + 0.5) - xr(t.vuosi - 0.5))}
                height={hp}
                fill="var(--foreground)"
                opacity={0.06}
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
                  strokeWidth={v === 0 ? 1.5 : 1}
                />
                <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="12" fill="var(--muted-foreground)">
                  {v === 0 ? "0" : sg(v, 1)}
                </text>
              </g>
            ))}
            <text x={L + 6} y={y(1) + 16} fontSize="13" fontWeight={600} fill={YLA}>
              Suomi ylempänä ↑
            </text>
            <text x={L + 6} y={y(-1) - 8} fontSize="13" fontWeight={600} fill={ALA}>
              Suomi alempana ↓
            </text>
            <text x={w - R - 4} y={y(0) - 6} textAnchor="end" fontSize="12" fill="var(--muted-foreground)">
              verrokkien taso
            </text>
            <line x1={x(vuosi)} x2={x(vuosi)} y1={T} y2={h - 2} stroke="var(--foreground)" strokeWidth={1.5} />
            {nakyvat.map((k) => (
              <path
                key={k.id}
                d={kaari(k.arvot.slice(alku - ALKU), alku, x, y)}
                fill="none"
                stroke={vari(k.id)}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {nakyvat.map((k) => {
              const v = at(k, vuosi);
              return v === null ? null : (
                <circle key={k.id} cx={x(vuosi)} cy={y(v)} r={4.5} fill="var(--card)" stroke={vari(k.id)} strokeWidth={2.4} />
              );
            })}
            {pikat
              .filter((p) => nak.includes(p.id))
              .map((p) => {
                const v = at(kaikki.find((k) => k.id === p.id)!, p.vuosi);
                return v === null ? null : (
                  <circle key={`${p.id}-${p.vuosi}`} cx={x(p.vuosi)} cy={y(v)} r={8} fill="none" stroke={vari(p.id)} strokeWidth={1.5} strokeDasharray="3 2" />
                );
              })}
            {KAISTAT.map((k, i) => (
              <g key={k.id}>
                <text x={L} y={kaistaY(i) + 9} fontSize="11" fill="var(--muted-foreground)">
                  {k.nimi}
                </text>
                {piirto
                  .filter((t) => t.kaista === k.id && (t.vuosi >= alku || k.id === "kriisi"))
                  .map((t) => {
                    const on = lahella(t, vuosi);
                    const cy = kaistaY(i) + 23;
                    const cx = x(t.vuosi);
                    const fill = on ? "var(--foreground)" : "var(--muted-foreground)";
                    const op = on ? 1 : 0.45;
                    if (k.id === "kriisi")
                      return (
                        <rect
                          key={t.avain}
                          x={xr(t.vuosi - 0.5)}
                          y={cy - 5}
                          width={Math.max(3, xr(t.loppu + 0.5) - xr(t.vuosi - 0.5))}
                          height={10}
                          rx={2}
                          fill={fill}
                          opacity={on ? 1 : 0.55}
                        />
                      );
                    if (k.id === "paatos") {
                      const r = 2.5 + (t.paino - 3) * 1.5;
                      return <path key={t.avain} d={`M${cx},${cy - r}l${r},${r}l${-r},${r}l${-r},${-r}z`} fill={fill} opacity={op} />;
                    }
                    if (k.id === "muutos")
                      return <circle key={t.avain} cx={cx} cy={cy} r={1.5 + (t.paino - 3)} fill={fill} opacity={on ? 1 : 0.35} />;
                    return <rect key={t.avain} x={cx - 1} y={cy - 6} width={2} height={12} fill={fill} opacity={op} />;
                  })}
              </g>
            ))}
            <text x={L} y={kaistaY(KAISTAT.length) + 9} fontSize="11" fill="var(--muted-foreground)">
              Hallitukset
            </text>
            {HALLITUKSET.map((g, i) => {
              const a = Math.max(alku - 0.5, murto(g.alku) - 0.5);
              const b = Math.min(LOPPU + 0.5, (g.loppu ? murto(g.loppu) : LOPPU + 1) - 0.5);
              return b > a ? (
                <rect
                  key={g.nro}
                  x={x(a)}
                  y={kaistaY(KAISTAT.length) + 17}
                  width={Math.max(0.5, x(b) - x(a) - 0.5)}
                  height={9}
                  fill={hal?.nro === g.nro ? "var(--foreground)" : "var(--muted-foreground)"}
                  opacity={hal?.nro === g.nro ? 1 : i % 2 ? 0.55 : 0.3}
                />
              ) : null;
            })}
            {tikit.map((v) => (
              <text
                key={v}
                x={x(v)}
                y={T + hp + 16}
                textAnchor={v === LOPPU ? "end" : v === alku ? "start" : "middle"}
                fontSize="12"
                fill="var(--muted-foreground)"
              >
                {v}
              </text>
            ))}
          </svg>
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          Napauta tai vedä kuvaa valitaksesi vuoden. Harmaa kaista on tarkasteluvuosi ±{IKKUNA} v, vaaleat pystyalueet
          kriisien vuodet ja katkoviivarenkaat käyrien suurimmat muutokset.
        </p>
        <label className="mt-3 block text-sm">
          <span className="font-semibold">Tarkasteluvuosi {vuosi}</span>
          <input
            type="range"
            aria-label="Tarkasteluvuosi"
            className="mt-2 block w-full"
            min={alku}
            max={vika}
            value={vuosi}
            onChange={(e) => setVuosi(Number(e.target.value))}
          />
        </label>
        <div className="mt-5 grid gap-x-10 gap-y-8 border-t pt-5 md:grid-cols-2" aria-live="polite">
          <div>
            <h3 className="flex flex-wrap items-baseline gap-x-3 font-display text-2xl">
              Käyrät vuoden {vuosi} ympärillä
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Viisi vuotta ennen ({vuosi - SIIVU}–{vuosi - 1}) verrattuna viiteen vuoteen jälkeen ({vuosi + 1}–
              {vuosi + SIIVU}).
            </p>
            {rivit.length ? (
              <ul className="mt-3">
                {rivit.map(({ k, m, tav }, i) => {
                  const v = at(k, vuosi);
                  const aj = m && i < 2 ? ajurit(k.sarjat, maat, vuosi) : [];
                  return (
                    <li key={k.id} className="border-b py-3 text-sm last:border-0">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3">
                        <span className="min-w-0">
                          <span className="mr-2 inline-block h-1 w-5 rounded-full align-middle" style={{ background: vari(k.id) }} />
                          <strong>{k.nimi}</strong>
                        </span>
                        <span className="tabular-nums">{v === null ? "ei havaintoa" : sg(v, 2)}</span>
                      </div>
                      {selitteet(k.id, maat).map((t) => (
                        <p key={t} className="mt-1 text-xs text-muted-foreground">
                          {t}
                        </p>
                      ))}
                      {m ? (
                        <p className="mt-1">
                          <span className="tabular-nums">
                            {sg(m.ennen, 2)} → {sg(m.jalkeen, 2)}
                          </span>
                          : ero siirtyi {m.d > 0 ? "ylöspäin" : "alaspäin"}{" "}
                          <span className="tabular-nums">{sg(Math.abs(m.d), 2).replace("+", "")}</span>.{" "}
                          {tav !== null && tav >= TAVALLINEN ? (
                            <strong className="font-semibold">
                              Suurempi kuin {Math.round(100 * tav)} % tämän käyrän muutoksista.
                            </strong>
                          ) : (
                            <span className="text-muted-foreground">Tavallista vaihtelua.</span>
                          )}
                        </p>
                      ) : (
                        <p className="mt-1 text-muted-foreground">
                          Muutosta ei voi laskea: havaintoja on liian vähän ennen tai jälkeen.
                        </p>
                      )}
                      {aj.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs text-muted-foreground">Sarjat, joissa ero muuttui eniten (avaa havainnot):</p>
                          <ul className="mt-1 flex flex-col gap-1">
                            {aj.map((a) => (
                              <li key={a.s.id}>
                                <button
                                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-3 rounded-md border bg-background px-2.5 py-1.5 text-left hover:border-foreground"
                                  onClick={() => onSarja(a.s.id)}
                                >
                                  <span className="min-w-0 truncate underline underline-offset-4">{a.s.nimi}</span>
                                  <span className="tabular-nums">
                                    {a.d > 0 ? "↑" : "↓"} {sg(Math.abs(a.d), 2).replace("+", "")}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">Valitse vähintään yksi käyrä.</p>
            )}
          </div>

          <div>
            <h3 className="font-display text-2xl">
              Samaan aikaan {vuosi - IKKUNA}–{vuosi + IKKUNA}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {hal ? `${vuosi}: ${hal.nimi}. ` : ""}
              {lahi.length ? `${lahi.length} tapahtumaa; napauta nimeä, niin näet kuvauksen.` : "Ei kirjattuja tapahtumia."}
            </p>
            {KAISTAT.map((ka) => {
              const kaikkiK = jarjesta(
                lahi.filter((t) => t.kaista === ka.id),
                vuosi,
                teemat,
              );
              if (!kaikkiK.length) return null;
              const nayta = auki[ka.id] ? kaikkiK : kaikkiK.slice(0, 3);
              return (
                <div key={ka.id} className="mt-4">
                  <h4 className="text-sm font-semibold">
                    {ka.nimi} <span className="font-normal text-muted-foreground">({kaikkiK.length})</span>
                  </h4>
                  <ul className="mt-1">
                    {nayta.map((t) => (
                      <TapahtumaRivi key={t.avain} t={t} vuosi={vuosi} teemat={teemat} />
                    ))}
                  </ul>
                  {kaikkiK.length > 3 && (
                    <button
                      className="mt-1 text-sm underline underline-offset-4"
                      onClick={() => setAuki({ ...auki, [ka.id]: !auki[ka.id] })}
                    >
                      {auki[ka.id] ? "Näytä vähemmän" : `Näytä kaikki ${kaikkiK.length}`}
                    </button>
                  )}
                </div>
              );
            })}
            <p className="mt-5 rounded-md bg-muted p-3 text-sm">
              <strong>Samanaikaisuus, ei vaikutusarvio.</strong> Tällä aikajaksolla seitsemän vuoden ikkunaan osuu
              keskimäärin {Math.round(pt.keski)} tapahtumaa, ja {Math.round(100 * pt.osuus)} %:ssa vuosista lähellä on
              kriisi, sokki, uudistus tai päätös. Tapahtuma löytyy siis lähes aina – se kertoo, mitä kannattaa tutkia,
              ei sitä, mikä muutoksen aiheutti.
            </p>
          </div>
        </div>

        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium">Käyrien luvut taulukkona</summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-right tabular-nums">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b">
                  <th className="p-1.5 text-left font-medium">{yksikko === "ryhmä" ? "Ryhmä" : "Teema"}</th>
                  {kymmenet.map((v) => (
                    <th key={v} className="p-1.5 font-medium">
                      {v}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {kaikki.map((k) => (
                  <tr key={k.id} className="border-b last:border-0">
                    <th className="p-1.5 text-left font-normal">{k.nimi}</th>
                    {kymmenet.map((v) => {
                      const a = at(k, v);
                      return (
                        <td key={v} className="p-1.5">
                          {a === null ? "–" : sg(a, 2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
      <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
        {tila === "teemat"
          ? "Teeman sisällä vastakkaisiin suuntiin poikkeavat sarjat kumoavat toisiaan, joten käyrä lähellä nollaa ei tarkoita, ettei teemassa ole eroja – yksittäiset sarjat näkyvät erojen kartassa alempana. "
          : "Ryhmän peilikuvana liikkuvat sarjat on käännetty ryhmän keskeisimmän sarjan suuntaan. Ryhmä kertoo samanaikaisuudesta, ei yhteisestä syystä. "}
        {tasoitus
          ? "Viiva on viiden vuoden keskitetty keskiarvo; vuosittaiset arvot saa näkyviin yllä. "
          : "Viiva kulkee vuosittaisten arvojen kautta. "}
        Vuosi näkyy, kun vähintään puolet {tila === "ryhmat" ? "ryhmän" : "teeman"} sarjoista on havaittu. Käyrä kuvaa
        eron suuntaa ja kestoa, ei sen syytä.
      </p>
    </section>
  );
}

const LAHDE: Record<Tapahtuma["lahde"], string> = {
  kartta: "Murrosmatriisin kartan ilmiö (toimituksellinen kuvaus)",
  lakikartta: "Lakikartta",
  selitysatlas: "Selitysatlas",
};

function TapahtumaRivi({ t, vuosi, teemat }: { t: Tapahtuma; vuosi: number; teemat: string[] }) {
  const yhteiset = t.teemat.filter((x) => teemat.includes(x));
  return (
    <li className="border-b last:border-0">
      <details className="group py-2 text-sm">
        <summary className="grid cursor-pointer grid-cols-[4.5rem_minmax(0,1fr)] gap-x-2">
          <span className="tabular-nums text-muted-foreground">
            {t.vuosi}
            {t.loppu > t.vuosi ? `–${t.loppu > LOPPU ? "" : t.loppu}` : ""}
          </span>
          <span className="min-w-0">
            <span className="font-medium underline decoration-dotted underline-offset-4">{t.nimi}</span>
            {kaynnissa(t, vuosi) && <span className="ml-2 rounded-full border px-2 py-0.5 text-xs">käynnissä</span>}
            {yhteiset.length > 0 && (
              <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">sama aihepiiri: {yhteiset.join(", ")}</span>
            )}
          </span>
        </summary>
        <div className="mt-2 pl-[5rem] text-muted-foreground">
          <p className="text-xs uppercase tracking-wide">{t.laji}</p>
          {t.teksti && <p className="mt-1">{t.teksti}</p>}
          {t.seuraus && (
            <p className="mt-1">
              <span className="font-medium text-foreground">Kartan kirjaama pitkä vaikutus (tulkinta):</span> {t.seuraus}
            </p>
          )}
          <p className="mt-1 text-xs">Lähde: {LAHDE[t.lahde]}</p>
        </div>
      </details>
    </li>
  );
}
