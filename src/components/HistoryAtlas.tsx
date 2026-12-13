import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { select } from "d3-selection";
import { zoom, zoomIdentity, type ZoomBehavior, type D3ZoomEvent } from "d3-zoom";
import { ArrowLeft, ArrowRight, Maximize, Minus, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeriesChart } from "@/components/SeriesChart";
import { seriesForNode, type MurrosData } from "@/lib/murros-data";
import { LANES } from "@/lib/system-map";
import {
  ATLAS_H,
  ATLAS_W,
  ATLAS_START,
  ATLAS_END,
  HISTORY_END,
  atlasClusters,
  atlasLabels,
  atlasPositions,
  atlasX,
  atlasYear,
  filterAtlas,
  isDecision,
  isScenario,
  type AtlasFilter,
} from "@/lib/history-atlas";

export function atlasHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} – Murrosmatriisi` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} – Murrosmatriisi` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}

export function AtlasHeader({ mode }: { mode: "zoom" | "epochs" }) {
  return (
    <header className="mb-6">
      <nav
        className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm"
        aria-label="Karttakokeilut"
      >
        <Button asChild variant="ghost" size="sm">
          <Link to="/">
            <ArrowLeft /> Muutoksen kartta
          </Link>
        </Button>
        <div className="flex gap-1">
          <Button asChild variant={mode === "zoom" ? "secondary" : "ghost"} size="sm">
            <Link to="/aikakartta" aria-current={mode === "zoom" ? "page" : undefined}>
              Lähennettävä kartta
            </Link>
          </Button>
          <Button asChild variant={mode === "epochs" ? "secondary" : "ghost"} size="sm">
            <Link to="/solmukohdat" aria-current={mode === "epochs" ? "page" : undefined}>
              Aikakausien solmukohdat
            </Link>
          </Button>
        </div>
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
            Suomi · 1850–2050 · kokeilu {mode === "zoom" ? "01" : "02"}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl">
            {mode === "zoom" ? "Yhteiskunta lähikuvassa" : "Aikakausien solmukohdat"}
          </h1>
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          {mode === "zoom"
            ? "Ilmiöt, päätökset ja niitä mittaavat tilastot samalla aikakartalla."
            : "Kuusi näkökulmaa siihen, miten nykyisen Suomen rakenteet syntyivät."}
        </p>
      </div>
    </header>
  );
}

export function AtlasLegend({
  hidden,
  onToggle,
}: {
  hidden: Set<number>;
  onToggle: (lane: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 py-3 text-sm" aria-label="Elämänalueet">
      {LANES.map((l, i) => (
        <label
          key={l.key}
          className={`atlas-lane-${l.key} flex cursor-pointer items-center gap-2 ${hidden.has(i) ? "opacity-40" : ""}`}
        >
          <input
            type="checkbox"
            checked={!hidden.has(i)}
            onChange={() => onToggle(i)}
            className="sr-only"
          />
          <span className="atlas-swatch h-2.5 w-2.5 rounded-full" />
          {l.label}
        </label>
      ))}
    </div>
  );
}

export function AtlasSearch({ data, onPick }: { data: MurrosData; onPick: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const matches = query.trim()
    ? data.nodes
        .filter((n) =>
          n.year >= ATLAS_START && n.year <= ATLAS_END &&
          `${n.title} ${n.year}`.toLocaleLowerCase("fi").includes(query.toLocaleLowerCase("fi")),
        )
        .slice(0, 8)
    : [];
  return (
    <div className="relative w-full sm:w-80">
      <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
      <input
        type="search"
        aria-label="Etsi kartalta"
        placeholder="Etsi ilmiö, päätös tai vuosi"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          const first = matches[0];
          if (e.key === "Enter" && first) {
            onPick(first.id);
            setQuery("");
          }
          if (e.key === "Escape") setQuery("");
        }}
        className="h-9 w-full rounded-md border bg-card pl-9 pr-3 text-sm"
      />
      {query && (
        <div className="absolute inset-x-0 top-11 z-20 max-h-80 overflow-y-auto rounded-md border bg-popover p-1 shadow-sm">
          {matches.length ? (
            matches.map((n) => (
              <Button
                variant="ghost"
                key={n.id}
                className="h-auto w-full justify-start whitespace-normal py-2 text-left"
                onClick={() => {
                  onPick(n.id);
                  setQuery("");
                }}
              >
                <span className="tabular-nums text-muted-foreground">{n.year}</span> {n.title}
              </Button>
            ))
          ) : (
            <p className="p-3 text-sm text-muted-foreground">Ei osumia.</p>
          )}
        </div>
      )}
    </div>
  );
}

type MapProps = {
  data: MurrosData;
  selected: string | null;
  onPick: (id: string) => void;
  hidden: Set<number>;
  filter?: AtlasFilter;
  focus?: string | null;
  period?: { start: number; end: number };
  /** Optional layers for /atlas: drawn in map coordinates (underlay) or screen coordinates (overlay). */
  underlay?: (view: AtlasView) => ReactNode;
  overlay?: (view: AtlasView) => ReactNode;
  onYear?: (year: number) => void;
  onScale?: (k: number) => void;
  fit?: { start: number; end: number } | null;
};
export type AtlasView = { x: number; y: number; k: number };
export function HistoryAtlasMap({
  data,
  selected,
  onPick,
  hidden,
  filter = "all",
  focus = null,
  period,
  underlay,
  overlay,
  onYear,
  onScale,
  fit = null,
}: MapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const behavior = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const allPositions = useMemo(() => atlasPositions(data.nodes), [data.nodes]);
  const measuredIds = useMemo(
    () => new Set(data.nodes.filter((n) => seriesForNode(data, n.id).length > 0).map((n) => n.id)),
    [data],
  );
  const nodes = useMemo(
    () => filterAtlas(data.nodes, filter, measuredIds, hidden),
    [data.nodes, filter, measuredIds, hidden],
  );
  const clusters = useMemo(
    () => atlasClusters(nodes, view.k, allPositions),
    [nodes, view.k, allPositions],
  );
  const labels = useMemo(() => atlasLabels(clusters, view, selected), [clusters, view, selected]);
  const linked = useMemo(
    () => data.causal.filter((e) => e.from === selected || e.to === selected),
    [data.causal, selected],
  );
  const highlighted = new Set([selected, ...linked.flatMap((e) => [e.from, e.to])]);
  const shownIds = new Set(nodes.map((n) => n.id));
  const transformTo = (x: number, y: number, k: number) => {
    const el = svgRef.current,
      b = behavior.current;
    if (el && b)
      select<SVGSVGElement, unknown>(el).call(b.transform, zoomIdentity.translate(x, y).scale(k));
  };
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const b = zoom<SVGSVGElement, unknown>()
      .extent([
        [0, 0],
        [ATLAS_W, ATLAS_H],
      ])
      .scaleExtent([1, 10])
      .translateExtent([
        [0, 0],
        [ATLAS_W, ATLAS_H],
      ])
      .on("zoom", (event: D3ZoomEvent<SVGSVGElement, unknown>) =>
        setView({ x: event.transform.x, y: event.transform.y, k: event.transform.k }),
      );
    behavior.current = b;
    select<SVGSVGElement, unknown>(el).call(b);
    return () => {
      select(el).on(".zoom", null);
      behavior.current = null;
    };
  }, []);
  useEffect(() => {
    transformTo(0, 0, 1);
  }, [filter, period?.start]);
  useEffect(() => {
    if (!focus) return;
    const p = allPositions.get(focus);
    if (p) {
      const k = 4;
      transformTo(
        Math.max(ATLAS_W * (1 - k), Math.min(0, ATLAS_W / 2 - p.x * k)),
        Math.max(ATLAS_H * (1 - k), Math.min(0, ATLAS_H / 2 - p.y * k)),
        k,
      );
    }
  }, [focus, allPositions, filter]);
  useEffect(() => {
    if (!fit) return;
    const k = Math.min(10, Math.max(1, ATLAS_W / (atlasX(fit.end + 1) - atlasX(fit.start))));
    transformTo(-atlasX(fit.start) * k, (ATLAS_H * (1 - k)) / 2, k);
  }, [fit]);
  useEffect(() => {
    onScale?.(view.k);
  }, [view.k, onScale]);
  const stepZoom = (factor: number) => {
    const el = svgRef.current,
      b = behavior.current;
    if (el && b)
      select<SVGSVGElement, unknown>(el).call(b.scaleBy, factor, [ATLAS_W / 2, ATLAS_H / 2]);
  };
  const ticks = Array.from({ length: 41 }, (_, i) => 1850 + i * 5).filter(
    (year) => year % (view.k < 2 ? 25 : view.k < 4 ? 10 : 5) === 0,
  );
  const left = Math.max(1850, Math.round(atlasYear(-view.x / view.k))),
    right = Math.min(2050, Math.round(atlasYear((ATLAS_W - view.x) / view.k)));
  return (
    <section
      aria-label="Yhteiskunnan aikakartta"
      className="relative overflow-hidden rounded-md border bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {left}–{right} ·{" "}
          {view.k < 1.8
            ? "20 vuoden kasautumat"
            : view.k < 3.5
              ? "5 vuoden kasautumat"
              : "Yksittäiset pisteet"}
        </span>
        <span>
          {nodes.filter((n) => !isScenario(n)).length} historiapistettä ·{" "}
          {nodes.filter(isScenario).length} skenaariota
        </span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${ATLAS_W} ${ATLAS_H}`}
        className="atlas-map block w-full touch-none"
        aria-label="Lähennettävä kartta vuosilta 1850–2050"
        role="group"
        onClick={(e) => {
          const ctm = e.currentTarget.getScreenCTM();
          if (!onYear || !ctm || (e.target as Element).closest("[role=button]")) return;
          const sx = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse()).x;
          const year = Math.round(atlasYear((sx - view.x) / view.k));
          if (year >= ATLAS_START && year <= ATLAS_END) onYear(year);
        }}
      >
        <defs>
          <pattern id="atlas-future" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 10L10 0" className="stroke-border" strokeWidth="1" />
          </pattern>
          <marker
            id="atlas-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10Z" className="fill-muted-foreground" />
          </marker>
        </defs>
        <g transform={`translate(${view.x},${view.y}) scale(${view.k})`}>
          {LANES.map((l, i) => (
            <rect
              key={l.key}
              x="0"
              y={52 + i * 88}
              width={ATLAS_W}
              height="88"
              className={i % 2 ? "fill-muted/40" : "fill-card"}
            />
          ))}
          <rect
            x={atlasX(HISTORY_END)}
            y="40"
            width={ATLAS_W - atlasX(HISTORY_END)}
            height="455"
            fill="url(#atlas-future)"
          />
          {period && (
            <rect
              x={atlasX(period.start)}
              y="45"
              width={atlasX(period.end + 1) - atlasX(period.start)}
              height="450"
              className="fill-accent/50 stroke-primary/30"
              strokeWidth={1 / view.k}
            />
          )}
          {underlay?.(view)}
          {ticks.map((year) => (
            <line
              key={year}
              x1={atlasX(year)}
              x2={atlasX(year)}
              y1="45"
              y2="498"
              className="stroke-border"
              strokeWidth={1 / view.k}
              strokeDasharray={`${2 / view.k} ${5 / view.k}`}
            />
          ))}
          <line
            x1={atlasX(HISTORY_END)}
            x2={atlasX(HISTORY_END)}
            y1="40"
            y2="498"
            className="stroke-muted-foreground"
            strokeWidth={1 / view.k}
            strokeDasharray={`${4 / view.k} ${4 / view.k}`}
          />
          {linked.map((e) => {
            const a = allPositions.get(e.from),
              b = allPositions.get(e.to);
            if (!a || !b || !shownIds.has(e.from) || !shownIds.has(e.to)) return null;
            return (
              <path
                key={`${e.from}-${e.to}-${e.type}`}
                d={`M${a.x},${a.y}C${(a.x + b.x) / 2},${a.y} ${(a.x + b.x) / 2},${b.y} ${b.x},${b.y}`}
                fill="none"
                className="stroke-muted-foreground"
                strokeWidth={1.5 / view.k}
                strokeDasharray={`${5 / view.k} ${3 / view.k}`}
                markerEnd="url(#atlas-arrow)"
              />
            );
          })}
          {clusters.map((c) => {
            const n = c.nodes[0];
            if (!n) return null;
            const active = c.nodes.some((m) => highlighted.has(m.id));
            const dim =
              (selected && !active) ||
              (period &&
                !c.nodes.some(
                  (m) => m.year >= period.start && m.year <= period.end && !isScenario(m),
                ));
            const r = (c.nodes.length > 1 ? 5 + Math.sqrt(c.nodes.length) * 2.5 : 4.5) / view.k;
            const pick = () => {
              if (c.nodes.length === 1) onPick(n.id);
              else {
                const k = Math.min(10, Math.max(3.6, view.k * 2));
                transformTo(
                  Math.max(ATLAS_W * (1 - k), Math.min(0, ATLAS_W / 2 - c.x * k)),
                  Math.max(ATLAS_H * (1 - k), Math.min(0, ATLAS_H / 2 - c.y * k)),
                  k,
                );
              }
            };
            return (
              <g
                key={c.id}
                className={`atlas-lane-${LANES[c.lane]?.key ?? "yhteiso"} cursor-pointer outline-none`}
                opacity={dim ? 0.15 : 1}
                role="button"
                tabIndex={0}
                aria-label={
                  c.nodes.length > 1
                    ? `${c.start}–${c.end}: ${c.nodes.length} ${c.scenario ? "skenaariota" : "historiapistettä"}, ${LANES[c.lane]?.label}`
                    : `${n.year}: ${n.title}`
                }
                onClick={pick}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    pick();
                  }
                }}
              >
                <title>
                  {c.nodes.length > 1
                    ? `${c.nodes.length} kirjattua pistettä, ${c.start}–${c.end}`
                    : `${n.title} · ${n.year} · ${n.type}`}
                </title>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={Math.max(12 / view.k, r + 3 / view.k)}
                  className="fill-transparent"
                />
                {c.nodes.some((m) => m.id === selected) && (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={r + 5 / view.k}
                    className="fill-none stroke-foreground"
                    strokeWidth={2 / view.k}
                  />
                )}
                {c.nodes.length === 1 && isDecision(n) && !c.scenario ? (
                  <rect
                    x={c.x - r}
                    y={c.y - r}
                    width={r * 2}
                    height={r * 2}
                    className="atlas-dot"
                    strokeWidth={1 / view.k}
                  />
                ) : (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={r}
                    className={c.scenario ? "atlas-scenario" : "atlas-dot"}
                    strokeWidth={1.5 / view.k}
                  />
                )}
                {c.nodes.length > 1 && (
                  <text
                    x={c.x}
                    y={c.y + 3.5 / view.k}
                    textAnchor="middle"
                    fontSize={10 / view.k}
                    className={c.scenario ? "fill-foreground" : "fill-card"}
                    pointerEvents="none"
                  >
                    {c.nodes.length}
                  </text>
                )}
                {c.nodes.length === 1 && measuredIds.has(n.id) && (
                  <circle
                    cx={c.x + r}
                    cy={c.y + r}
                    r={2 / view.k}
                    className="fill-foreground stroke-card"
                    strokeWidth={1 / view.k}
                  />
                )}
              </g>
            );
          })}
        </g>
        {labels.map((l) => (
          <text
            key={l.id}
            x={l.x}
            y={l.y}
            textAnchor="middle"
            className="atlas-label pointer-events-none fill-foreground text-[12px] font-semibold"
          >
            {l.title}
          </text>
        ))}
        <rect x="0" y="0" width={ATLAS_W} height="35" className="fill-card" />
        {ticks.map((year) => {
          const x = atlasX(year) * view.k + view.x;
          return x >= 20 && x <= ATLAS_W - 20 ? (
            <text
              key={year}
              x={x}
              y="24"
              textAnchor="middle"
              className="fill-muted-foreground text-[13px]"
            >
              {year}
            </text>
          ) : null;
        })}
        {overlay?.(view)}
        {view.k === 1 && (
          <text
            x={atlasX(2038)}
            y="468"
            textAnchor="middle"
            className="fill-muted-foreground text-[12px]"
          >
            Tulevaisuus · ei havaintoja
          </text>
        )}
      </svg>
      {!nodes.length && (
        <p className="absolute inset-x-0 top-1/2 text-center text-sm text-muted-foreground">
          Ei pisteitä valituilla rajauksilla.
        </p>
      )}
      <div className="absolute bottom-3 right-3 flex gap-1 rounded-md border bg-card p-1">
        <Button
          variant="ghost"
          size="icon"
          title="Loitonna"
          aria-label="Loitonna"
          disabled={view.k <= 1}
          onClick={() => stepZoom(1 / 1.5)}
        >
          <Minus />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="Näytä koko aikakartta"
          aria-label="Näytä koko aikakartta"
          onClick={() => transformTo(0, 0, 1)}
        >
          <Maximize />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="Lähennä"
          aria-label="Lähennä"
          disabled={view.k >= 10}
          onClick={() => stepZoom(1.5)}
        >
          <Plus />
        </Button>
      </div>
    </section>
  );
}

export function AtlasDetail({
  data,
  selected,
  onPick,
  onClose,
}: {
  data: MurrosData;
  selected: string | null;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const node = data.nodes.find((n) => n.id === selected);
  if (!node) return null;
  const stats = seriesForNode(data, node.id);
  const edges = data.causal.filter((e) => e.from === node.id || e.to === node.id);
  return (
    <section aria-label="Valitun pisteen tiedot" className="mt-6 border-t pt-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-xs uppercase text-muted-foreground">
            {node.year}
            {node.yearEnd ? `–${node.yearEnd}` : ""} · {node.type} ·{" "}
            {isScenario(node) ? "Skenaario, ei havainto" : "Historiallinen kirjaus"}
          </p>
          <h2 className="font-display text-2xl">{node.title}</h2>
        </div>
        <Button
          variant="ghost"
          size="icon"
          title="Sulje pisteen tiedot"
          aria-label="Sulje pisteen tiedot"
          onClick={onClose}
        >
          <X />
        </Button>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4 text-sm">
          {node.problem && (
            <p>
              <strong>Lähtötilanne.</strong> {node.problem}
            </p>
          )}
          {node.effect && (
            <p>
              <strong>Kirjattu pitkä vaikutus.</strong> {node.effect}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Kuvaus ja katkoviivayhteydet ovat aineiston tulkintoja, eivät tällä kartalla testattuja
            vaikutuksia. Ajallinen yhteys ei yksin osoita syytä.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/naytto">
                Näyttöverkko <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/paatokset">
                Päätösten pitkä kaari <ArrowRight />
              </Link>
            </Button>
          </div>
          <details open={edges.length <= 6}>
            <summary className="cursor-pointer font-semibold">
              Kirjatut suorat yhteydet ({edges.length})
            </summary>
            {edges.length ? (
              <ul className="mt-2 divide-y">
                {edges.map((e, i) => {
                  const before = e.to === node.id;
                  const other = data.nodes.find((n) => n.id === (before ? e.from : e.to));
                  if (!other) return null;
                  return (
                    <li key={`${e.from}-${e.to}-${i}`} className="py-2">
                      <Button
                        variant="link"
                        className="h-auto justify-start whitespace-normal px-0 text-left"
                        onClick={() => onPick(other.id)}
                      >
                        {before ? <ArrowLeft /> : <ArrowRight />} {other.year} · {other.title}
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        {before ? "Kirjattu taustaksi" : "Kirjattu seuraukseksi"}
                        {e.confidence ? ` · ${e.confidence}` : ""}
                        {isScenario(other) ? " · skenaario" : ""}
                      </p>
                      {e.rationale && (
                        <p className="mt-1 text-xs text-muted-foreground">{e.rationale}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 text-muted-foreground">Ei kirjattuja suoria yhteyksiä.</p>
            )}
          </details>
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Ilmiötä mittaavat tilastot</h3>
          {stats.length ? (
            <>
              <p className="mb-3 text-xs text-muted-foreground">
                Tilasto kuvaa ilmiötä, ei todista päätöksen vaikutusta.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {stats.map((series) => (
                  <SeriesChart key={series.key} series={series} markYear={node.year} />
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Tähän pisteeseen ei ole liitetty sitä suoraan mittaavaa aikasarjaa.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function AtlasCaveat() {
  return (
    <footer className="mt-4 flex flex-wrap justify-between gap-x-6 gap-y-2 border-t pt-3 text-xs text-muted-foreground">
      <p>Kasautuman koko = kirjattujen pisteiden määrä, ei muutoksen voimakkuus.</p>
      <p>■ Päätös tai instituutio · ● Ilmiö · ○ Skenaario · pieni sivupiste = mittarilinkki</p>
      <p>
        Aineisto: projektin Supabase–Neon-kooste. Vuodet 2027–2050 eivät ole toteutunutta historiaa.
      </p>
    </footer>
  );
}
