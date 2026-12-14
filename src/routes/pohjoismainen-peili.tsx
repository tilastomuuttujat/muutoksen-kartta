import { createFileRoute, Link } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useEffect, useRef, useState } from "react";
import { muuttuja, LAHDE } from "@/lib/pohjoismaat-macro";
import {
  PEILI_MUUTTUJAT,
  peili,
  ticks,
  ulkojaksot,
  type PeiliRivi,
} from "@/lib/pohjoismainen-peili";
import { Klusterikartta } from "@/components/Klusterikartta";
import { Poikkeamakayrat } from "@/components/Poikkeamakayrat";

const description =
  "Suomen pitkä kehitys Ruotsin ja Tanskan vaihteluvälissä. Tutkiva vertailupilotti vuosilta 1860–2024.";
export const Route = createFileRoute("/pohjoismainen-peili")({
  validateSearch: zodValidator(
    z.object({
      mittari: fallback(z.string(), "rGDP_pc").default("rGDP_pc"),
      alku: fallback(z.number(), 1990).default(1990),
      verrokit: fallback(z.string(), "se-dk").default("se-dk"),
      keski: fallback(z.string(), "keskiarvo").default("keskiarvo"),
    }),
  ),
  head: () => ({
    meta: [
      { title: "Pohjoismainen peili – Murrosmatriisi" },
      { name: "description", content: description },
      { property: "og:title", content: "Pohjoismainen peili – Murrosmatriisi" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PeiliPage,
});
const fmt = (v: number) => v.toLocaleString("fi-FI", { maximumFractionDigits: 1 });
const signed = (v: number) => `${v > 0 ? "+" : ""}${fmt(v)}`;
const fmtTick = (v: number) => v.toLocaleString("fi-FI", { maximumFractionDigits: 2 });
const COLORS = {
  suomi: "var(--primary)",
  ruotsi: "var(--chart-2)",
  tanska: "var(--chart-3)",
  norja: "var(--muted-foreground)",
  keski: "var(--foreground)",
};
function PeiliPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const id = PEILI_MUUTTUJAT.includes(search.mittari) ? search.mittari : "rGDP_pc";
  const alku = [1860, 1950, 1990, 2008].includes(search.alku) ? search.alku : 1990;
  const no = search.verrokit === "se-dk-no";
  const method = search.keski === "mediaani" ? "mediaani" : "keskiarvo";
  const m = muuttuja(id)!;
  const { rows, base } = peili(id, alku, 2024, no, method);
  const episodes = ulkojaksot(rows);
  const [year, setYear] = useState(2024);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const selected = rows.reduce<PeiliRivi | undefined>(
    (best, r) => (!best || Math.abs(r.vuosi - year) < Math.abs(best.vuosi - year) ? r : best),
    undefined,
  );
  const unit =
    m.vertailu === "oma" ? "% (Suomen indeksi suhteessa vertailuviivaan)" : "prosenttiyksikköä";
  const update = (key: "mittari" | "verrokit" | "keski", value: string) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, [key]: value }), replace: true });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <header className="mb-8 border-b pb-7">
        <Link to="/" className="text-sm text-muted-foreground hover:underline">
          ← Murrosmatriisi
        </Link>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Tutkiva kokeilu · 1860–2024
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Pohjoismainen peili</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Milloin Suomen polku erkanee naapureista? Erota yhteinen kehitys, Suomen poikkeama ja
          verrokin vaikutus toisistaan.
        </p>
      </header>
      <Klusterikartta
        onAvaa={(mittari) => {
          void navigate({
            to: ".",
            search: (prev) => ({ ...prev, mittari, alku: 1860 }),
            replace: true,
          });
          document.getElementById("mittari-h")?.scrollIntoView({ behavior: "smooth" });
        }}
      />
      <Poikkeamakayrat />
      <h2 id="mittari-h" className="mb-4 border-t pt-8 font-display text-3xl">
        Mittari kerrallaan
      </h2>
      <section
        aria-label="Vertailun valinnat"
        className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-3"
      >
        <label className="text-sm font-semibold">
          Mittari
          <select
            aria-label="Mittari"
            className="mt-2 block w-full rounded-md border bg-background p-2 font-normal"
            value={id}
            onChange={(e) => update("mittari", e.target.value)}
          >
            {PEILI_MUUTTUJAT.map((i) => (
              <option key={i} value={i}>
                {muuttuja(i)?.nimi}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Verrokkimaat
          <select
            aria-label="Verrokkimaat"
            className="mt-2 block w-full rounded-md border bg-background p-2 font-normal"
            value={no ? "se-dk-no" : "se-dk"}
            onChange={(e) => update("verrokit", e.target.value)}
          >
            <option value="se-dk">Ruotsi ja Tanska</option>
            <option value="se-dk-no">Ruotsi, Tanska ja Norja</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Vertailuviiva
          <select
            aria-label="Vertailuviiva"
            className="mt-2 block w-full rounded-md border bg-background p-2 font-normal"
            value={method}
            onChange={(e) => update("keski", e.target.value)}
          >
            <option value="keskiarvo">Keskiarvo</option>
            <option value="mediaani">Mediaani</option>
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
          <span className="mr-2 text-sm text-muted-foreground">Aikajakso</span>
          {[1860, 1950, 1990, 2008].map((y) => (
            <button
              key={y}
              aria-pressed={alku === y}
              className={`rounded-full border px-3 py-1.5 text-sm ${alku === y ? "bg-foreground text-background" : "bg-background text-foreground"}`}
              onClick={() =>
                void navigate({ to: ".", search: (prev) => ({ ...prev, alku: y }), replace: true })
              }
            >
              {y}–2024
            </button>
          ))}
          {ready && (
            <button
              className="ml-auto text-sm text-muted-foreground underline"
              onClick={() =>
                void navigate({
                  to: ".",
                  search: { mittari: "rGDP_pc", alku: 1990, verrokit: "se-dk", keski: "keskiarvo" },
                  replace: true,
                })
              }
            >
              Palauta lähtövalinnat
            </button>
          )}
        </div>
      </section>
      <p className="my-4 text-sm text-muted-foreground">
        {no
          ? "Norja mukana: tarkista öljytalouden vaikutus etenkin tuotantoon ja julkiseen talouteen."
          : "Ruotsi–Tanska on pilotin päävertailu. Norjan voi lisätä herkkyystarkasteluun."}{" "}
        {!no && "Kahdella maalla keskiarvo ja mediaani ovat samat."}
      </p>
      <section className="rounded-xl border bg-card p-4 sm:p-6" aria-labelledby="chart-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="chart-title" className="font-display text-2xl">
              {m.nimi}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {base !== undefined
                ? `Muutos omasta perusvuodesta ${base} (%). Ei maiden elintasovertailu.`
                : m.yksikko}{" "}
              · yhteiset havaintovuodet
            </p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-xs">
            {rows.length} yhteistä vuotta
          </span>
        </div>
        <div className="my-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {Object.entries(COLORS)
            .filter(([key]) => key !== "norja" || no)
            .map(([key, color]) => (
              <span key={key} className="flex items-center gap-2">
                <span style={{ background: color }} className="h-0.5 w-5" />
                {
                  {
                    suomi: "Suomi",
                    ruotsi: "Ruotsi",
                    tanska: "Tanska",
                    norja: "Norja",
                    keski: method === "mediaani" ? "Mediaani" : "Keskiarvo",
                  }[key]
                }
              </span>
            ))}
          <span className="text-muted-foreground">Varjostus = verrokkien min–max</span>
        </div>
        {rows.length ? (
          <>
            <PeiliChart rows={rows} year={selected?.vuosi ?? 2024} no={no} />
            <h3 className="mt-5 text-sm font-semibold">
              {base !== undefined
                ? "Suomen ero vertailuviivaan, % (suhteellinen)"
                : "Suomi miinus vertailuviiva"}
            </h3>
            <PeiliChart rows={rows} year={selected?.vuosi ?? 2024} no={no} gap />
            <label className="mt-4 block text-sm">
              Tarkasteluvuosi: <strong>{selected?.vuosi}</strong>
              <input
                aria-label="Tarkasteluvuosi"
                className="mt-2 w-full accent-primary"
                type="range"
                min={rows[0]?.vuosi}
                max={rows.at(-1)?.vuosi}
                value={selected?.vuosi ?? 2024}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </label>
          </>
        ) : (
          <p className="py-12 text-muted-foreground">
            Tällä rajauksella ei ole yhteisiä havaintovuosia.
          </p>
        )}
      </section>
      {selected && (
        <section aria-label="Valitun vuoden luvut" className="my-5 grid gap-3 sm:grid-cols-3">
          {[
            ["Suomi", `${fmt(selected.suomi)} ${base !== undefined ? "%" : m.yksikko}`],
            ["Ero vertailuviivaan", `${signed(selected.ero)} ${unit}`],
            [
              "Asema vyöhykkeessä",
              selected.suomi < selected.ala
                ? "Alapuolella"
                : selected.suomi > selected.yla
                  ? "Yläpuolella"
                  : "Sisällä",
            ],
          ].map(([title, value]) => (
            <div key={title} className="rounded-xl border bg-card p-5">
              <p className="text-sm text-muted-foreground">
                {title} · {selected.vuosi}
              </p>
              <p className="mt-2 font-display text-2xl">{value}</p>
            </div>
          ))}
        </section>
      )}
      <section className="mt-7 grid gap-7 md:grid-cols-2">
        <div>
          <h2 className="font-display text-xl">Pitkät poikkeamajaksot</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Vähintään 10 peräkkäistä vuotta verrokkien vaihteluvälin ulkopuolella. Kuvaileva raja,
            ei tilastollinen merkitsevyystesti.
          </p>
          {episodes.length ? (
            <ul className="mt-3 divide-y">
              {episodes.map((e) => (
                <li key={e.alku} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                  <strong>
                    {e.alku}–{e.loppu}
                  </strong>
                  <span>
                    {e.suunta} · {e.n} vuotta
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm">
              Ei vähintään 10 vuoden yhtäjaksoista poikkeamaa tässä rajauksessa.
            </p>
          )}
        </div>
        <div className="rounded-xl bg-muted p-5">
          <h2 className="font-display text-xl">Poikkeama on kysymys, ei tuomio</h2>
          <p className="mt-2 text-sm">
            Vyöhykkeen ulkopuolella oleminen ei osoita päätösvirhettä, eikä sen sisällä oleminen
            sulje sellaista pois. Elinkeinorakenne, lähtötaso, ulkoiset iskut ja mittaustavan
            muutokset voivat selittää eroa.
          </p>
          <p className="mt-3 text-sm">
            Päätösten arviointi vaatii nimetyn päätöksen, uskottavan mekanismin ja erillisen
            vastakokeen. Tässä ei nimetä syitä eikä automaattisesti etsitä katkosvuotta.
          </p>
          <Link to="/erkaantuminen" className="mt-4 inline-block text-sm underline">
            Tutustu rekisteröityihin erkaantumistesteihin →
          </Link>
        </div>
      </section>
      <details className="mt-8 border-t pt-5">
        <summary className="cursor-pointer text-sm font-semibold">Havainnot ja lukuohje</summary>
        <p className="my-3 text-sm text-muted-foreground">
          Puuttuvia vuosia ei täytetä eikä niiden yli piirretä. Verrokkijoukko on sama kaikilla
          näytetyillä vuosilla. Kasvukäyrät alkavat ensimmäisestä yhteisestä positiivisesta
          perusvuodesta; aikajakson vaihtaminen vaihtaa myös kasvun perustaa. Kasvusarjoissa ero
          vertailuviivaan on suhteellinen (Suomen indeksi jaettuna vertailuviivan indeksillä), koska
          prosenttiyksikköero kasvaisi kumuloituessa, vaikka suhteellinen ero pysyisi samana.
          Min–max-vyöhyke ei ole luottamusväli. Kolmen maan mediaani on kunakin vuonna yksi maista.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                {[
                  "Vuosi",
                  "Suomi",
                  "Ruotsi",
                  "Tanska",
                  ...(no ? ["Norja"] : []),
                  base !== undefined ? "Ero, %" : "Ero",
                ].map((h) => (
                  <th key={h} className="p-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.vuosi} className="border-t">
                  {[
                    r.vuosi,
                    fmt(r.suomi),
                    fmt(r.ruotsi),
                    fmt(r.tanska),
                    ...(no ? [r.norja === null ? "–" : fmt(r.norja)] : []),
                    signed(r.ero),
                  ].map((v, i) => (
                    <td key={i} className="p-2 tabular-nums">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <footer className="mt-7 text-xs text-muted-foreground">
        Lähde: {LAHDE.nimi} {LAHDE.julkaisu}. Projektin tallennettu neljän maan poiminta,
        havaintovuodet 1860–2024. Tutkiva pilotti, ei esirekisteröity tutkimustulos.
      </footer>
    </main>
  );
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
function PeiliChart({
  rows,
  year,
  no,
  gap = false,
}: {
  rows: PeiliRivi[];
  year: number;
  no: boolean;
  gap?: boolean;
}) {
  const [ref, w] = useWidth();
  const narrow = w < 560;
  const h = gap ? (narrow ? 150 : 170) : narrow ? 240 : 330,
    left = narrow ? 40 : 52,
    right = 12,
    top = 12,
    bottom = 26;
  const first = rows[0]!.vuosi,
    last = rows.at(-1)!.vuosi;
  const values = gap
    ? rows.map((r) => r.ero).concat(0)
    : rows.flatMap((r) => [r.suomi, r.ala, r.yla]);
  const lo = Math.min(...values),
    hi = Math.max(...values);
  const pad = (hi - lo || 1) * 0.06;
  // Ei negatiivista akselia sarjalle, jonka kaikki arvot ovat vähintään nolla (esim. työttömyys).
  let min = lo >= 0 && !gap ? Math.max(0, lo - pad) : lo - pad;
  let max = hi + pad;
  const tk = ticks(min, max, narrow ? 4 : 5);
  min = Math.min(min, tk[0]!);
  max = Math.max(max, tk.at(-1)!);
  const x = (v: number) => left + ((v - first) / (last - first || 1)) * (w - left - right);
  const y = (v: number) => top + ((max - v) / (max - min)) * (h - top - bottom);
  const line = (key: "suomi" | "ruotsi" | "tanska" | "norja" | "keski" | "ero") =>
    rows
      .map((r, i) =>
        r[key] === null
          ? ""
          : `${i === 0 || rows[i - 1]!.vuosi !== r.vuosi - 1 ? "M" : "L"}${x(r.vuosi).toFixed(1)},${y(r[key]!).toFixed(1)}`,
      )
      .join(" ");
  const groups: PeiliRivi[][] = [];
  for (const r of rows) {
    const prev = groups.at(-1);
    if (prev && prev.at(-1)!.vuosi === r.vuosi - 1) prev.push(r);
    else groups.push([r]);
  }
  const yearTicks = Array.from(
    new Set([
      first,
      ...(narrow ? [1950, 2008] : [1900, 1950, 1990, 2008]).filter(
        (v) => v - first > (last - first) * 0.08 && last - v > (last - first) * 0.08,
      ),
      last,
    ]),
  );
  return (
    <div ref={ref} className="w-full">
      <svg
        width="100%"
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={gap ? "Suomen ero vertailuviivaan" : "Suomen ja verrokkimaiden aikasarjat"}
        className="block"
      >
        {tk.map((value) => (
          <g key={value}>
            <line x1={left} x2={w - right} y1={y(value)} y2={y(value)} stroke="var(--border)" />
            <text
              x={left - 6}
              y={y(value) + 4}
              textAnchor="end"
              fontSize="12"
              fill="var(--muted-foreground)"
            >
              {fmtTick(value)}
            </text>
          </g>
        ))}
        {yearTicks.map((v) => (
          <text
            key={v}
            x={x(v)}
            y={h - 6}
            textAnchor={v === first ? "start" : v === last ? "end" : "middle"}
            fontSize="12"
            fill="var(--muted-foreground)"
          >
            {v}
          </text>
        ))}
        {!gap &&
          groups.map((g, i) => (
            <path
              key={i}
              d={`${g.map((r, j) => `${j ? "L" : "M"}${x(r.vuosi).toFixed(1)},${y(r.yla).toFixed(1)}`).join(" ")} ${[
                ...g,
              ]
                .reverse()
                .map((r) => `L${x(r.vuosi).toFixed(1)},${y(r.ala).toFixed(1)}`)
                .join(" ")} Z`}
              fill="var(--chart-2)"
              opacity="0.13"
            />
          ))}
        {gap && (
          <line
            x1={left}
            x2={w - right}
            y1={y(0)}
            y2={y(0)}
            stroke="var(--foreground)"
            strokeDasharray="4 4"
          />
        )}
        {(gap
          ? (["ero"] as const)
          : (["ruotsi", "tanska", ...(no ? ["norja" as const] : []), "keski", "suomi"] as const)
        ).map((key) => (
          <path
            key={key}
            d={line(key)}
            fill="none"
            stroke={key === "ero" ? COLORS.suomi : COLORS[key]}
            strokeWidth={key === "suomi" || key === "ero" ? (narrow ? 2.2 : 3) : 1.5}
            strokeDasharray={key === "keski" || key === "norja" ? "5 4" : undefined}
          />
        ))}
        <line
          x1={x(year)}
          x2={x(year)}
          y1={top}
          y2={h - bottom}
          stroke="var(--primary)"
          opacity="0.5"
          strokeDasharray="3 4"
        />
      </svg>
    </div>
  );
}
