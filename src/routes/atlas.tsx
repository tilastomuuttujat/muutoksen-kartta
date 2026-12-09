import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AtlasCaveat,
  AtlasDetail,
  AtlasLegend,
  AtlasSearch,
  HistoryAtlasMap,
  atlasHead,
  type AtlasView,
} from "@/components/HistoryAtlas";
import { murrosDataQuery } from "@/lib/murros-data";
import { ATLAS_W, HISTORY_END, atlasX } from "@/lib/history-atlas";
import { ALL } from "@/lib/microscope";
import {
  COHORTS,
  CONTINENTS,
  LEVELS,
  ageAt,
  coreSample,
  levelOf,
  lifeStages,
  quakeRows,
} from "@/lib/yhteiskunta-atlas";

export const Route = createFileRoute("/atlas")({
  loader: ({ context }) => context.queryClient.ensureQueryData(murrosDataQuery()),
  head: () =>
    atlasHead(
      "Yhteiskunta-atlas",
      "Suomi 1850–2050 yhtenä kerroksellisena karttana: aikakaudet, elämänalueet, sukupolvet, ilmiöt ja niitä mittaavat tilastot samalla lähennettävällä pinnalla.",
    ),
  component: AtlasPage,
});

const LANE_TOP = 52;
const LANE_H = 88;
const STAGE_OPACITY = [0.1, 0.2, 0.32, 0.44, 0.16];

function AtlasPage() {
  const { data } = useSuspenseQuery(murrosDataQuery());
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [hidden, setHidden] = useState(new Set<number>());
  const [decisionsOnly, setDecisionsOnly] = useState(false);
  const [quakes, setQuakes] = useState(true);
  const [epochs, setEpochs] = useState(true);
  const [cohort, setCohort] = useState<string>("");
  const [year, setYear] = useState<number | null>(null);
  const [fit, setFit] = useState<{ start: number; end: number } | null>(null);
  const [k, setK] = useState(1);

  const rows = useMemo(() => quakeRows(ALL), []);
  const born = COHORTS.find((c) => c.key === cohort)?.born ?? null;
  const stages = useMemo(() => (born === null ? [] : lifeStages(born)), [born]);
  const sample = useMemo(
    () => (year === null ? null : coreSample(data.nodes, ALL, year)),
    [data.nodes, year],
  );
  const level = levelOf(k);

  const focusOn = (id: string) => {
    setDecisionsOnly(false);
    setHidden(new Set());
    setSelected(id);
    setFocus(id);
  };
  const toggle = (lane: number) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(lane)) next.delete(lane);
      else next.add(lane);
      return next;
    });

  const underlay = (view: AtlasView) => (
    <g pointerEvents="none">
      {quakes &&
        rows.map((r, lane) =>
          hidden.has(lane)
            ? null
            : r.map((y) =>
                y.density > 0 ? (
                  <rect
                    key={`${lane}-${y.year}`}
                    x={atlasX(y.year)}
                    y={LANE_TOP + lane * LANE_H}
                    width={atlasX(y.year + 1) - atlasX(y.year)}
                    height={LANE_H}
                    className="fill-foreground"
                    opacity={Math.min(0.5, y.density * 1.8)}
                  />
                ) : null,
              ),
        )}
      {epochs &&
        CONTINENTS.slice(1).map((c) => (
          <line
            key={c.id}
            x1={atlasX(c.start)}
            x2={atlasX(c.start)}
            y1="36"
            y2="496"
            className="stroke-foreground/50"
            strokeWidth={1.5 / view.k}
          />
        ))}
    </g>
  );

  const overlay = (view: AtlasView) => {
    const sx = (y: number) => atlasX(y) * view.k + view.x;
    return (
      <>
        {epochs &&
          view.k < 3.5 &&
          CONTINENTS.map((c) => {
            const a = Math.max(0, sx(c.start)),
              b = Math.min(ATLAS_W, sx(c.end + 1));
            if (b - a < 70) return null;
            const go = () => setFit({ start: c.start, end: c.end });
            return (
              <text
                key={c.id}
                x={(a + b) / 2}
                y="50"
                textAnchor="middle"
                role="button"
                tabIndex={0}
                aria-label={`Lähennä aikakauteen ${c.short}, ${c.start}–${c.end}`}
                className="atlas-label cursor-pointer fill-foreground text-[12px] font-semibold uppercase outline-hidden focus-visible:underline"
                onClick={go}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    go();
                  }
                }}
              >
                {c.short}
              </text>
            );
          })}
        {born !== null && (
          <g pointerEvents="none" aria-label="Sukupolven elämänvaiheet">
            <rect x="0" y="500" width={ATLAS_W} height="40" className="fill-card" />
            {stages.map((s) => {
              const a = Math.max(0, sx(s.start)),
                b = Math.min(ATLAS_W, sx(s.end + 1));
              if (b <= a) return null;
              return (
                <g key={s.label}>
                  <rect
                    x={a}
                    y="504"
                    width={b - a}
                    height="30"
                    className="fill-primary stroke-card"
                    opacity={STAGE_OPACITY[s.i] ?? 0.2}
                  />
                  {b - a > 96 && (
                    <text
                      x={(a + b) / 2}
                      y="524"
                      textAnchor="middle"
                      className="fill-foreground text-[12px]"
                    >
                      {s.label} · {s.ages} v
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}
        {year !== null && sx(year) >= 0 && sx(year) <= ATLAS_W && (
          <g pointerEvents="none">
            <line
              x1={sx(year)}
              x2={sx(year)}
              y1="36"
              y2="536"
              className="stroke-foreground"
              strokeWidth="1.5"
            />
            <text
              x={Math.min(ATLAS_W - 24, Math.max(24, sx(year)))}
              y="68"
              textAnchor="middle"
              className="atlas-label fill-foreground text-[13px] font-semibold tabular-nums"
            >
              {year}
            </text>
          </g>
        )}
      </>
    );
  };

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-5 sm:px-7">
      <header className="mb-5">
        <nav className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <ArrowLeft /> Muutoksen kartta
            </Link>
          </Button>
          <div className="flex flex-wrap gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link to="/mikroskooppi">Mikroskooppi</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to="/paatokset">Päätöksen pitkä kaari</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to="/kuntotestit">Kuntotestit</Link>
            </Button>
          </div>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
              Suomi · 1850–2050 · yksi kartta, monta tasoa
            </p>
            <h1 className="font-display text-3xl sm:text-4xl">Yhteiskunta-atlas</h1>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Kaukaa näkyvät aikakaudet, lähempää elämänalueet ja lopulta yksittäiset ilmiöt,
            päätökset ja niitä mittaavat tilastot.
          </p>
        </div>
      </header>

      <ol
        className="grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border text-sm sm:grid-cols-4"
        aria-label="Kartan tasot"
      >
        {[...LEVELS, { key: "todisteet", label: "Todisteet", hint: "valitun pisteen tilastot" }].map(
          (l, i) => {
            const on = l.key === "todisteet" ? selected !== null : l.key === level;
            return (
              <li
                key={l.key}
                aria-current={on ? "step" : undefined}
                className={`min-w-0 px-3 py-2 ${on ? "bg-foreground text-background" : "bg-card text-muted-foreground"}`}
              >
                <span className="block truncate font-semibold">
                  {i + 1}. {l.label}
                </span>
                <span className="block truncate text-xs opacity-80">{l.hint}</span>
              </li>
            );
          },
        )}
      </ol>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <legend className="sr-only">Karttatasot</legend>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={epochs} onChange={(e) => setEpochs(e.target.checked)} />
            Aikakaudet
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={quakes} onChange={(e) => setQuakes(e.target.checked)} />
            Tilastojen järistykset
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={decisionsOnly}
              onChange={(e) => {
                setDecisionsOnly(e.target.checked);
                setSelected(null);
                setFocus(null);
              }}
            />
            Vain päätökset
          </label>
          <label className="flex items-center gap-2">
            Sukupolvi
            <select
              value={cohort}
              onChange={(e) => setCohort(e.target.value)}
              className="h-8 rounded-md border bg-card px-2 text-sm"
            >
              <option value="">Ei valittu</option>
              {COHORTS.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label} (s. {c.born})
                </option>
              ))}
            </select>
          </label>
        </fieldset>
        <AtlasSearch data={data} onPick={focusOn} />
      </div>
      <AtlasLegend hidden={hidden} onToggle={toggle} />

      <HistoryAtlasMap
        data={data}
        selected={selected}
        onPick={setSelected}
        hidden={hidden}
        filter={decisionsOnly ? "decisions" : "all"}
        focus={focus}
        underlay={underlay}
        overlay={overlay}
        onYear={setYear}
        onScale={setK}
        fit={fit}
      />
      <p className="mt-2 text-xs text-muted-foreground">
        Rullaa tai nipistä lähentääksesi, vedä siirtyäksesi. Napsauta aikakauden nimeä siirtyäksesi
        siihen, pistettä avataksesi sen ja tyhjää kohtaa ottaaksesi poikkileikkauksen yhdestä
        vuodesta.
      </p>
      <footer className="mt-3 grid gap-x-6 gap-y-1 border-t pt-3 text-xs text-muted-foreground sm:grid-cols-2">
        <p>
          Tumma tausta = kuinka suuri osa elämänalueen tilastosarjoista poikkesi tai kääntyi sinä
          vuonna (1870–2025). Se kertoo samanaikaisuudesta, ei syistä.
        </p>
        <p>
          Tilastoaineiston alueet on rinnastettu kartan kaistoihin karkeasti; luokittelemattomia sarjoja ei näytetä. Sukupolvien
          syntymävuodet ovat esimerkkejä, eivät virallisia rajoja.
        </p>
      </footer>
      <AtlasCaveat />

      {sample && year !== null && (
        <section aria-label="Poikkileikkaus vuodesta" className="mt-6 border-t pt-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="mb-1 text-xs uppercase text-muted-foreground">
                Poikkileikkaus · {year > HISTORY_END ? "skenaariovuosi, ei havaintoja" : "kirjaukset ±2 vuotta"}
              </p>
              <h2 className="font-display text-2xl tabular-nums">Vuosi {year}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {COHORTS.map((c) => {
                  const age = ageAt(c.born, year);
                  return age < 0 || age > 95 ? null : `${c.label} ${age} v`;
                })
                  .filter(Boolean)
                  .join(" · ") || "Yksikään esimerkkisukupolvista ei ollut vielä syntynyt."}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              title="Sulje poikkileikkaus"
              aria-label="Sulje poikkileikkaus"
              onClick={() => setYear(null)}
            >
              <X />
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {sample.map((l) => (
              <div key={l.key} className={`atlas-lane-${l.key} min-w-0`}>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <span className="atlas-swatch h-2.5 w-2.5 shrink-0 rounded-full" />
                  <span className="truncate">{l.label}</span>
                </h3>
                {l.nodes.length ? (
                  <ul className="space-y-1">
                    {l.nodes.slice(0, 5).map((n) => (
                      <li key={n.id}>
                        <Button
                          variant="link"
                          className="h-auto justify-start whitespace-normal px-0 py-0.5 text-left"
                          onClick={() => setSelected(n.id)}
                        >
                          <span className="tabular-nums text-muted-foreground">{n.year}</span>{" "}
                          {n.title}
                        </Button>
                      </li>
                    ))}
                    {l.nodes.length > 5 && (
                      <li className="text-xs text-muted-foreground">
                        … ja {l.nodes.length - 5} muuta
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">Ei kirjauksia.</p>
                )}
                {year <= HISTORY_END && (
                  <div className="mt-3 border-t pt-2 text-xs text-muted-foreground">
                    <p className="font-semibold text-foreground">
                      {l.measured
                        ? `${l.hits.length} / ${l.measured} tilastoa poikkesi`
                        : "Ei tilastoja tältä vuodelta"}
                    </p>
                    <ul className="mt-1 space-y-0.5">
                      {l.hits.slice(0, 4).map((h) => (
                        <li key={h.s.k} className="truncate" title={h.s.t}>
                          {h.s.t}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Poikkileikkaus näyttää, mitä samaan aikaan on kirjattu ja mitattu. Samanaikaisuus ei
            yksin kerro, mikä johtui mistä.
          </p>
        </section>
      )}

      <AtlasDetail
        data={data}
        selected={selected}
        onPick={focusOn}
        onClose={() => setSelected(null)}
      />
    </main>
  );
}
