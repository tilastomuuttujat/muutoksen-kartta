import { READER_PATHS } from "@/lib/reader-paths";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { murrosDataQuery, seriesForNode } from "@/lib/murros-data";
import { SeriesChart } from "@/components/SeriesChart";
import { LANES, LANE_H, TOP, W, xOf, chainOf, isPressure, layout, layout3d, LAYERS, ISO_W, ISO_H, isoPoint, LENSES, applyLens, LAYER_MODELS, layerModel, searchNodes, resolveStarts, pushTrail, waveDelay, isWeak, CONFIDENCE_LABEL, chainWeight, shouldLabel, laneOf, type MapEdge } from "@/lib/system-map";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(murrosDataQuery()),
  head: () => ({
    meta: [
      { title: "Murrosmatriisi – Suomen muutoksen kartta" },
      { name: "description", content: "Koko yhteiskunnan kehitys yhdellä kartalla. Napauta ilmiötä, niin sen syyt ja seuraukset erottuvat kokonaisuudesta." },
      { property: "og:title", content: "Murrosmatriisi – Suomen muutoksen kartta" },
      { property: "og:description", content: "Näe vaikutusketjut ja niiden paikka kokonaisuudessa yhdellä kartalla." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SystemMap,
});

const H = TOP + LANES.length * LANE_H + 30;
const DECADES = Array.from({ length: 10 }, (_, i) => 1850 + i * 20);

function curve(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`;
}
function curve3d(a: { x: number; y: number }, b: { x: number; y: number }) {
  const my = (a.y + b.y) / 2;
  return `M${a.x},${a.y} C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`;
}
const poly = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x},${p.y}`).join(" ");

function SystemMap() {
  const { data } = useSuspenseQuery(murrosDataQuery());
  const [sel, setSelRaw] = useState<string | null>(null);
  const [trail, setTrail] = useState<string[]>([]);
  const setSel = (id: string | null) => { setSelRaw(id); if (id) setTrail((t) => pushTrail(t, id)); else setTrail([]); };
  const pick = (id: string) => { setSel(id); document.getElementById("kartta")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const [q, setQ] = useState("");
  const hits = useMemo(() => searchNodes(q, data.nodes), [q, data.nodes]);
  const starts = useMemo(() => resolveStarts(data.nodes), [data.nodes]);
  // zoom & pan (in viewBox units)
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const viewRef = useRef(view); viewRef.current = view;
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ px: number; py: number; moved: number; pts: Map<number, { x: number; y: number }>; dist?: number | undefined } | null>(null);
  const toVB = (cx: number, cy: number) => { const r = svgRef.current!.getBoundingClientRect(); const s = VWref.current / r.width; return { x: (cx - r.left) * s, y: (cy - r.top) * s, s }; };
  const zoomAt = (px: number, py: number, next: number) => setView((v) => { const k = Math.min(8, Math.max(1, next)); const f = k / v.k; return k === 1 ? { x: 0, y: 0, k } : { x: px - (px - v.x) * f, y: py - (py - v.y) * f, k }; });
  const VWref = useRef(0);
  useEffect(() => {
    const el = svgRef.current; if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const p = toVB(e.clientX, e.clientY);
      zoomAt(p.x, p.y, viewRef.current.k * Math.exp(-dy * 0.002));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  const [mode, setMode] = useState<"3d" | "2d">("3d");
  const [lensKey, setLensKey] = useState<string | null>(null);
  const lens = useMemo(() => (lensKey ? applyLens(lensKey, data.nodes, data.causal) : null), [lensKey, data.nodes, data.causal]);
  const is3d = mode === "3d";
  const [modelKey, setModelKey] = useState("tahti");
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const model = layerModel(modelKey);
  const layerIdx = useMemo(() => new Map(data.nodes.map((n) => [n.id, model.of(n)])), [data.nodes, model]);
  const shown = (id: string) => !hidden.has(layerIdx.get(id) ?? 0);
  const toggleLayer = (i: number) => setHidden((h) => { const n = new Set(h); if (n.has(i)) n.delete(i); else n.add(i); return n.size >= 3 ? h : n; });
  const pos = useMemo(() => (is3d ? layout3d(data.nodes, modelKey) : layout(data.nodes)), [data.nodes, is3d, modelKey]);
  const VW = is3d ? ISO_W : W, VH = is3d ? ISO_H : H;
  VWref.current = VW;
  const onDown = (e: React.PointerEvent) => {
    const d: NonNullable<typeof drag.current> = drag.current ?? { px: e.clientX, py: e.clientY, moved: 0, pts: new Map() };
    d.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); d.px = e.clientX; d.py = e.clientY; d.dist = undefined;
    drag.current = d;
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || !d.pts.has(e.pointerId)) return;
    d.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (d.pts.size === 2) {
      const [a, b] = [...d.pts.values()]; const dist = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      if (d.dist) { const m = toVB((a!.x + b!.x) / 2, (a!.y + b!.y) / 2); zoomAt(m.x, m.y, viewRef.current.k * (dist / d.dist)); }
      d.dist = dist; d.moved += 10; return;
    }
    if (viewRef.current.k === 1) return;
    const s = toVB(0, 0).s, dx = (e.clientX - d.px) * s, dy = (e.clientY - d.py) * s;
    d.moved += Math.abs(e.clientX - d.px) + Math.abs(e.clientY - d.py); d.px = e.clientX; d.py = e.clientY;
    setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  };
  const onUp = (e: React.PointerEvent) => { const d = drag.current; if (!d) return; d.pts.delete(e.pointerId); if (!d.pts.size) setTimeout(() => { drag.current = null; }, 0); };
  const dragged = () => (drag.current?.moved ?? 0) > 5;
  const zoomBtn = (f: number) => zoomAt(VW / 2, VH / 2, view.k * f);
  const byId = useMemo(() => new Map(data.nodes.map((n) => [n.id, n])), [data.nodes]);
  const byIdRef = useRef(byId); byIdRef.current = byId;
  // Reading depth: 1 = direct causes and effects only. Deeper steps are opt-in, so the chain stays readable.
  const [depth, setDepth] = useState(1);
  const chain = useMemo(() => (sel ? chainOf(sel, data.causal, depth) : null), [sel, data.causal, depth]);
  const depths = chain?.depths ?? null;
  const directEdge = (a: string, b: string) => data.causal.find((x) => (x.from === a && x.to === b) || (x.from === b && x.to === a));
  const stats = useMemo(() => (sel ? seriesForNode(data, sel) : []), [data, sel]);
  const [replay, setReplay] = useState(0);
  const dl = (id: string) => (depths ? waveDelay(id, depths) : 0);
  const wt = (id: string) => (depths ? chainWeight(id, depths, byIdRef.current.get(id)?.importance ?? 2) : 1);
  const node = sel ? byId.get(sel) : null;

  const edgeClass = (e: MapEdge) => {
    if (!chain) return lens ? (lens.edges.has(e) ? "opacity-70" : "opacity-[0.03]") : "opacity-25";
    if (!chain.edges.has(e)) return "opacity-[0.04]";
    return "opacity-90";
  };
  const role = (id: string) => (!chain ? (lens ? (lens.nodes.has(id) ? "lens" : "dim") : "rest") : id === sel ? "focus" : chain.up.has(id) ? "cause" : chain.down.has(id) ? "effect" : "dim");
  const fill = { rest: "var(--foreground)", lens: "var(--primary)", focus: "var(--primary)", cause: "var(--calm)", effect: "var(--tension)", dim: "var(--muted-foreground)" } as const;
  const laneColor = (id: string) => `var(--lane-${LANES[laneOf(byIdRef.current.get(id)?.domains ?? [])]?.key ?? "yhteiso"})`;
  const nodeFill = (id: string, r: keyof typeof fill) => (r === "cause" || r === "effect" ? laneColor(id) : fill[r]);
  const list = (s: Set<string>) => [...s].map((id) => byId.get(id)!).filter(Boolean).sort((a, b) => a.year - b.year);

  return (
    <main className="mx-auto max-w-[1500px] px-3 py-6 sm:px-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">Suomen muutoksen kartta</h1>
          <p className="mt-1 text-muted-foreground">
            {data.nodes.length} ilmiötä ja {data.causal.length} syy-seuraussuhdetta. Napauta ilmiötä nähdäksesi, mistä se johtui ja mihin se johti.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Etsi ilmiötä tai vuotta…" aria-label="Etsi ilmiötä tai vuotta"
            onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) { pick(hits[0].id); setQ(""); } if (e.key === "Escape") setQ(""); }}
            className="w-full rounded-md border bg-card px-3 py-2 text-sm outline-none focus:border-primary" />
          {q && (
            <ul className="absolute z-20 mt-1 max-h-80 w-full overflow-y-auto rounded-md border bg-popover p-1 text-sm shadow-lg">
              {hits.length === 0 ? <li className="px-2 py-1.5 text-muted-foreground">Ei osumia</li> : hits.map((h) => (
                <li key={h.id}><button className="w-full rounded px-2 py-1.5 text-left hover:bg-muted" onClick={() => { pick(h.id); setQ(""); }}>
                  <span className="tabular-nums text-muted-foreground">{h.year}</span> {h.title}</button></li>
              ))}
            </ul>
          )}
        </div>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex rounded-md border p-0.5" role="group" aria-label="Näkymä">
            {(["3d", "2d"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m}
                className={`rounded px-2.5 py-1 ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {m === "3d" ? "Kerrokset" : "Litteä"}
              </button>
            ))}
          </div>
          <Link to="/atlas" className="font-semibold underline-offset-4 hover:underline">Yhteiskunta-atlas →</Link>
          <Link to="/maasto" className="font-semibold underline-offset-4 hover:underline">Yhteiskunnan maasto →</Link>
          <Link to="/poikkeamat" className="font-medium underline-offset-4 hover:underline">Poikkeamat →</Link>
          <Link to="/heijastukset" className="font-medium underline-offset-4 hover:underline">Heijastusaalto →</Link>
          <Link to="/mikroskooppi" className="font-medium underline-offset-4 hover:underline">Mikroskooppi →</Link>
          <Link to="/sukupolvet" className="font-medium underline-offset-4 hover:underline">Sukupolvilinssi →</Link>
          <Link to="/vertailu" className="font-medium underline-offset-4 hover:underline">Erotusvertailu →</Link>
          <Link to="/selitykset" className="font-medium underline-offset-4 hover:underline">Selitysten punnitus →</Link>
          <Link to="/skanneri" className="font-medium underline-offset-4 hover:underline">Skanneri →</Link>
          <Link to="/mitajos" className="font-medium underline-offset-4 hover:underline">Mitä jos? →</Link>
          <Link to="/naytto" className="font-medium underline-offset-4 hover:underline">Näyttöverkko →</Link>
          <Link to="/seula" className="font-medium underline-offset-4 hover:underline">Seula →</Link>
          <Link to="/synteesi" className="font-medium underline-offset-4 hover:underline">Synteesi →</Link>
          <Link to="/selittamaton" className="font-medium underline-offset-4 hover:underline">Selittämätön →</Link>
          <Link to="/erkaantuminen" className="font-medium underline-offset-4 hover:underline">Erkaantumiskartta →</Link>
          <Link to="/kuntotestit" className="font-medium underline-offset-4 hover:underline">Kuntotestit yhdellä silmäyksellä →</Link>
          <Link to="/maavertailu" className="font-medium underline-offset-4 hover:underline">Pohjoismaiden sormenjäljet →</Link>
          <Link to="/pohjoismainen-peili" className="font-medium underline-offset-4 hover:underline">Pohjoismainen peili →</Link>
          <Link to="/pohjoismainen-peili-2" className="font-medium underline-offset-4 hover:underline">Pohjoismainen peili 2 →</Link>
          <Link to="/pohjoismainen-peili-3" className="font-medium underline-offset-4 hover:underline">Pohjoismainen peili 3 →</Link>
          <Link to="/seisminen-profiili" className="font-medium underline-offset-4 hover:underline">Seisminen profiili →</Link>
          <Link to="/paatokset" className="font-medium underline-offset-4 hover:underline">Päätöksen pitkä kaari →</Link>
          <Link to="/uudistukset" className="font-medium underline-offset-4 hover:underline">Uudistusten jälki →</Link>
          <Link to="/vari-vai-valine" className="font-medium underline-offset-4 hover:underline">Väri vai väline? →</Link>
          <Link to="/varaa-lahtea" className="font-medium underline-offset-4 hover:underline">Kenellä on varaa lähteä? →</Link>
          <Link to="/liikkumavara" className="font-medium underline-offset-4 hover:underline">Liikkumavara →</Link>
          <Link to="/voimavarat" className="font-medium underline-offset-4 hover:underline">Voimavarat →</Link>
          <Link to="/veropohja" className="font-medium underline-offset-4 hover:underline">Veropohja →</Link>
          <Link to="/kasvun-kuntotesti" className="font-medium underline-offset-4 hover:underline">Kasvun kuntotesti →</Link>
          <Link to="/uudistuvuuden-kuntotesti" className="font-medium underline-offset-4 hover:underline">Uudistuvuuden kuntotesti →</Link>
          <Link to="/siirtyman-kuntotesti" className="font-medium underline-offset-4 hover:underline">Siirtymän kuntotesti →</Link>
          <Link to="/vaeston-kuntotesti" className="font-medium underline-offset-4 hover:underline">Väestön kuntotesti →</Link>
          <Link to="/kotitalouksien-kuntotesti" className="font-medium underline-offset-4 hover:underline">Kotitalouksien kuntotesti →</Link>
          <Link to="/velan-kuntotesti" className="font-medium underline-offset-4 hover:underline">Velan kuntotesti →</Link>
          <Link to="/lampokartta" className="font-medium underline-offset-4 hover:underline">Aineisto vuosikymmenittäin →</Link>
          <details className="relative">
            <summary className="cursor-pointer text-muted-foreground">Kokeelliset näkymät</summary>
            <div className="absolute right-0 z-20 mt-1 flex w-56 flex-col gap-1 rounded-md border bg-popover p-2 shadow-lg">
              <Link to="/tutka" className="underline-offset-4 hover:underline">Tutka</Link>
              <Link to="/pallo" className="underline-offset-4 hover:underline">Pallo</Link>
              <Link to="/tahtikartta" className="underline-offset-4 hover:underline">Tähtikartta</Link>
              <Link to="/aikakartta" className="underline-offset-4 hover:underline">Yhteiskunta lähikuvassa</Link>
              <Link to="/solmukohdat" className="underline-offset-4 hover:underline">Aikakausien solmukohdat</Link>
            </div>
          </details>
        </nav>
      </header>

      <section className="my-4" aria-labelledby="reader-paths">
        <h2 id="reader-paths" className="mb-2 font-display text-xl">Lue tarina muutoksesta</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {READER_PATHS.map((path) => (
            <Link key={path.id} to="/tahtikartta" search={{ kysymys: path.id }}
              className="rounded-md border bg-card px-3 py-2 font-medium underline-offset-4 hover:underline">
              {path.title} <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="text-muted-foreground">Julkaisuina datan kanssa:</span>
          {READER_PATHS.map((path) => <Link key={path.id} to={path.article} className="underline-offset-4 hover:underline">{path.title}</Link>)}
          <Link to="/varaa-lahtea" className="underline-offset-4 hover:underline">Kenellä on varaa lähteä työn perässä?</Link>
          <Link to="/liikkumavara" className="underline-offset-4 hover:underline">Kun turva riittää arkeen, mutta ei elämänmuutokseen</Link>
        </p>
      </section>
      <details className="mb-3 rounded-md border bg-card/50 px-3 py-2 text-sm">
      <summary className="cursor-pointer font-semibold">Näkymän asetukset <span className="font-normal text-muted-foreground">· kerrosmalli: {model.label}{hidden.size ? `, ${hidden.size} kerros piilossa` : ""}</span></summary>
      <section aria-label="Kerrosmalli" className="mt-2 flex flex-col gap-2 text-sm">
        <div role="radiogroup" aria-label="Kerrosmalli" className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-semibold">Kerrosmalli</span>
          {LAYER_MODELS.map((m) => (
            <button key={m.key} role="radio" aria-checked={modelKey === m.key} onClick={() => { setModelKey(m.key); setHidden(new Set()); setMode("3d"); }}
              className={`flex items-center gap-1.5 rounded-md border px-3 py-1 ${modelKey === m.key ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
              <span className={`inline-block h-2.5 w-2.5 rounded-full border ${modelKey === m.key ? "bg-primary-foreground" : ""}`} />{m.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-semibold">Kerrokset</span>
          {model.layers.map((l, i) => (
            <label key={i} className="flex cursor-pointer items-center gap-1.5 rounded-md border bg-card px-2.5 py-1">
              <input type="checkbox" checked={!hidden.has(i)} onChange={() => toggleLayer(i)} className="accent-primary" />
              {l.label.split(" – ")[0]}
            </label>
          ))}
        </div>
      </section>
      </details>

      {!sel && starts.length > 0 && (
        <section aria-label="Kokeile näitä" className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">Kokeile näitä:</span>
          {starts.map((s) => (
            <button key={s.label} onClick={() => pick(s.node!.id)} className="rounded-md border border-primary/40 bg-card px-3 py-1.5 text-left hover:border-primary">
              <b>{s.label}</b> <span className="text-muted-foreground">– {s.hint}</span>
            </button>
          ))}
        </section>
      )}

      <section aria-label="Tarkastele linssin läpi" className="mb-3">
        <div className="mb-1.5 flex items-baseline gap-2 text-sm">
          <span className="font-semibold">Tarkastele linssin läpi</span>
          <span className="text-muted-foreground">
            {lensKey ? `${LENSES.find((l) => l.key === lensKey)?.hint} · ${lens?.nodes.size ?? 0} ilmiötä` : "valitse näkökulma, muu kartta himmenee"}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {LENSES.map((l) => (
            <button key={l.key} onClick={() => { setLensKey(lensKey === l.key ? null : l.key); setSel(null); }} aria-pressed={lensKey === l.key} title={l.hint}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${lensKey === l.key ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
              {l.label}
            </button>
          ))}
          {lensKey && <button onClick={() => setLensKey(null)} className="px-2 py-1 text-sm underline-offset-4 hover:underline">Näytä kaikki</button>}
        </div>
      </section>

      <div className="mb-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
        {chain ? (<>
          <span className="font-semibold text-foreground">Aalto osuu elämänalueisiin:</span>
          {LANES.map((l) => <span key={l.key} className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full" style={{ background: `var(--lane-${l.key})` }} />{l.label}</span>)}
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-primary" />Valittu</span>
        </>) : (<>
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-calm" />Syyt – mistä se kumpusi</span>
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-primary" />Valittu</span>
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full bg-tension" />Seuraukset – mihin se johti</span>
        </>)}
        <span className="flex items-center gap-1.5"><i className="h-0.5 w-5 border-t-2 border-dashed border-tension" />Paine</span>
        <span className="flex items-center gap-1.5"><i className="h-0.5 w-5 border-t-2 border-dotted border-foreground" />Heikko yhteys</span>
      </div>

      <div id="kartta" className="relative scroll-mt-2 overflow-x-auto rounded-lg border bg-card">
        <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className={`block w-full touch-pan-y ${view.k > 1 ? "cursor-grab touch-none" : ""}`} role="img" aria-label="Kartta yhteiskunnan ilmiöistä ja niiden kytköksistä"
          onClick={() => { if (!dragged()) setSel(null); }} onDoubleClick={() => setView({ x: 0, y: 0, k: 1 })}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {is3d && model.layers.map((l, i) => {
            if (hidden.has(i)) return null;
            const c = [isoPoint(20, 0, i), isoPoint(W - 20, 0, i), isoPoint(W - 20, 1, i), isoPoint(20, 1, i)];
            return (
              <g key={l.label}>
                <polygon points={poly(c)} style={{ fill: "var(--muted)", opacity: 0.35 + i * 0.15, stroke: "var(--border)" }} />
                <text x={c[0]!.x} y={c[0]!.y - 8} className="fill-foreground text-[13px] font-semibold">{l.label}</text>
                <text x={c[1]!.x} y={c[1]!.y - 8} textAnchor="end" className="fill-muted-foreground text-[12px] italic">muuttuu: {l.hint}</text>
              </g>
            );
          })}
          {is3d && DECADES.map((y) => {
            const a = isoPoint(xOf(y), 1, LAYERS.length - 1);
            return <text key={y} x={a.x} y={a.y + 18} textAnchor="middle" className="fill-muted-foreground text-[12px]">{y}</text>;
          })}
          {!is3d && LANES.map((l, i) => (
            <g key={l.key}>
              <rect x={0} y={TOP + i * LANE_H} width={W} height={LANE_H} style={{ fill: i % 2 ? "var(--muted)" : "transparent", opacity: 0.5 }} />
              <text x={10} y={TOP + i * LANE_H + 16} className="fill-muted-foreground text-[12px] font-semibold uppercase tracking-wider">{l.label}</text>
            </g>
          ))}
          {!is3d && DECADES.map((y) => (
            <g key={y}>
              <line x1={xOf(y)} x2={xOf(y)} y1={TOP} y2={H - 24} className="stroke-border" strokeDasharray="2 4" />
              <text x={xOf(y)} y={H - 8} textAnchor="middle" className="fill-muted-foreground text-[12px]">{y}</text>
            </g>
          ))}
          <g fill="none">
            {data.causal.map((e, i) => {
              const a = pos.get(e.from), b = pos.get(e.to);
              if (!a || !b || !shown(e.from) || !shown(e.to)) return null;
              const on = chain?.edges.has(e);
              const p = isPressure(e);
              const ew = on ? Math.min(wt(e.from), wt(e.to)) : 1;
              const anim = on ? { animation: `wave-in 600ms ease-out ${Math.max(dl(e.from), dl(e.to)) - 200}ms both`, opacity: 0.15 + ew * 0.8 } : {};
              return (
                <path key={on ? `${i}-${sel}-${replay}` : i} d={is3d ? curve3d(a, b) : curve(a, b)} className={`transition-opacity duration-500 ${edgeClass(e)}`}
                  strokeWidth={on ? 0.6 + ew * 2.2 : lens?.edges.has(e) && !chain ? 1.4 : 1} strokeDasharray={p ? "4 4" : isWeak(e) ? "1 3" : undefined}
                  style={{ stroke: on ? laneColor(chain!.up.has(e.to) || e.to === sel ? e.from : e.to) : p ? "var(--tension)" : "var(--foreground)", ...anim }} />
              );
            })}
          </g>
          {data.nodes.map((n) => {
            if (!shown(n.id)) return null;
            const p = pos.get(n.id)!;
            const r = role(n.id);
            const rad = 2.5 + n.importance * 0.9 + (r === "focus" ? 3 : 0);
            const w = chain && r !== "dim" ? wt(n.id) : 1;
            return (
              <g key={n.id} className="cursor-pointer" onClick={(ev) => { ev.stopPropagation(); if (!dragged()) setSel(n.id === sel ? null : n.id); }}>
                <circle cx={p.x} cy={p.y} r={rad + 6} fill="transparent" />
                <circle key={chain && r !== "dim" ? `${sel}-${replay}` : "c"} cx={p.x} cy={p.y} r={rad} className="transition-all duration-500"
                  style={{ fill: nodeFill(n.id, r), opacity: r === "dim" ? (lens && !chain ? 0.07 : 0.12) : r === "lens" ? 0.9 : r === "rest" ? 0.55 : 0.2 + w * 0.8, stroke: "var(--card)", strokeWidth: 1.5, ...(chain && r !== "dim" ? { animation: `wave-pop 700ms ease-out ${dl(n.id)}ms both` } : {}) }} />
                {(r === "focus" || ((r === "cause" || r === "effect") && depths && shouldLabel(n.id, depths, n.importance, chain!.up.size + chain!.down.size))) && (
                  <text key={`${sel}-${replay}`} x={p.x} y={p.y - rad - 4} textAnchor="middle" className="pointer-events-none fill-foreground text-[11px] font-semibold"
                    style={{ paintOrder: "stroke", stroke: "var(--card)", strokeWidth: 3, animation: chain ? `wave-in 500ms ease-out ${dl(n.id) + 150}ms both` : undefined }}>{n.title.length > 34 ? n.title.slice(0, 32) + "…" : n.title}</text>
                )}
              </g>
            );
          })}
          </g>
        </svg>
        <div className="absolute right-2 top-2 flex flex-col gap-1">
          <button aria-label="Lähennä" onClick={() => zoomBtn(1.5)} className="h-8 w-8 rounded-md border bg-card text-lg shadow-sm hover:bg-muted">+</button>
          <button aria-label="Loitonna" onClick={() => zoomBtn(1 / 1.5)} className="h-8 w-8 rounded-md border bg-card text-lg shadow-sm hover:bg-muted">−</button>
          {view.k > 1 && <button aria-label="Palauta näkymä" onClick={() => setView({ x: 0, y: 0, k: 1 })} className="h-8 w-8 rounded-md border bg-card text-xs shadow-sm hover:bg-muted">⤢</button>}
        </div>
      </div>

      {trail.length > 1 && (
        <nav aria-label="Tutkimuspolku" className="mt-3 flex flex-wrap items-center gap-1 text-sm">
          <span className="mr-1 font-semibold">Polkusi:</span>
          {trail.map((id, i) => (
            <span key={id} className="flex items-center gap-1">
              {i > 0 && <span className="text-muted-foreground">→</span>}
              <button onClick={() => setSel(id)} className={`rounded px-1.5 py-0.5 ${id === sel ? "bg-primary text-primary-foreground" : "hover:underline"}`}>
                {byId.get(id)?.title} <span className="opacity-70">{byId.get(id)?.year}</span>
              </button>
            </span>
          ))}
          <button onClick={() => setSel(trail[trail.length - 2]!)} className="ml-2 text-muted-foreground underline-offset-4 hover:underline">← Askel taaksepäin</button>
        </nav>
      )}

      {node && chain ? (
        <section className="mt-5 grid gap-5 md:grid-cols-[1fr_1.4fr_1fr]">
          <ChainList title="Mistä se johtui" items={list(chain.up)} tone="calm" onPick={pick} step={(id) => depths?.up.get(id) ?? 1} link={(id) => directEdge(id, sel!)} />
          <div className="rounded-lg border-2 border-primary bg-card p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{node.type} · {node.year}</p>
            <h2 className="font-display text-2xl">{node.title}</h2>
            {node.problem && <p className="mt-3 text-sm"><b>Ongelma:</b> {node.problem}</p>}
            {node.effect && <p className="mt-2 text-sm"><b>Pitkä vaikutus:</b> {node.effect}</p>}
            <div role="radiogroup" aria-label="Kuinka kauas ketjua seurataan" className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
              <span className="text-muted-foreground">Näytä:</span>
              {[1, 2, 3].map((d) => (
                <button key={d} role="radio" aria-checked={depth === d} onClick={() => setDepth(d)}
                  className={`rounded-md border px-2.5 py-1 ${depth === d ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
                  {d === 1 ? "Suorat" : `${d} askelta`}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Mitä kauempana ketjussa, sitä enemmän väliin mahtuu muitakin syitä.</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <button className="underline-offset-4 hover:underline" onClick={() => setReplay((x) => x + 1)}>▶ Toista vaikutusaalto</button>
              <button className="underline-offset-4 hover:underline" onClick={() => setSel(null)}>Näytä koko kartta</button>
            </div>
          </div>
          <ChainList title="Mihin se johti" items={list(chain.down)} tone="tension" onPick={pick} step={(id) => depths?.down.get(id) ?? 1} link={(id) => directEdge(sel!, id)} />
        </section>
      ) : null}
      {node && chain && (
        <section className="mt-5 rounded-lg border bg-card p-4" aria-labelledby="tilastot">
          <h3 id="tilastot" className="font-display text-lg">Mitä tilastot näyttävät?</h3>
          {stats.length ? (
            <>
              <p className="mt-1 text-sm text-muted-foreground">
                Tilasto mittaa ilmiötä itseään. Se näyttää, mitä tapahtui, mutta ei yksin todista, mikä sen aiheutti.
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {stats.map((series) => (
                  <SeriesChart key={series.key} series={series} markYear={node.year} markLabel={String(node.year)} />
                ))}
              </div>
            </>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">Tähän ilmiöön ei ole vielä liitetty sitä mittaavaa tilastoa. Syyt ja seuraukset perustuvat yllä näkyviin kirjallisiin perusteluihin.</p>
          )}
        </section>
      )}
      {!(node && chain) && (
        <p className="mt-4 text-center text-muted-foreground">Napauta pistettä nähdäksesi sen vaikutusketjun. Muu kartta jää taustalle näyttämään, mihin kohtaan kokonaisuutta ketju asettuu.</p>
      )}
    </main>
  );
}

function ChainList({ title, items, tone, onPick, step, link }: { title: string; items: { id: string; title: string; year: number }[]; tone: "calm" | "tension"; onPick: (id: string) => void; step: (id: string) => number; link: (id: string) => MapEdge | undefined }) {
  const sorted = [...items].sort((a, b) => step(a.id) - step(b.id) || a.year - b.year);
  return (
    <div>
      <h3 className={`mb-2 text-sm font-semibold uppercase tracking-wider ${tone === "calm" ? "text-calm" : "text-tension"}`}>{title} ({items.length})</h3>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">Aineistossa ei ole kirjattua syy-seuraussuhdetta.</p> : (
        <ul className="max-h-96 space-y-2 overflow-y-auto pr-1 text-sm">
          {sorted.map((i) => {
            const n = step(i.id), e = n === 1 ? link(i.id) : undefined;
            return (
              <li key={i.id}>
                <button className="text-left hover:underline" onClick={() => onPick(i.id)}><span className="tabular-nums text-muted-foreground">{i.year}</span> {i.title}</button>
                <p className="ml-10 text-xs text-muted-foreground">
                  {n === 1 ? (e?.confidence ? CONFIDENCE_LABEL[e.confidence] ?? e.confidence : "suora yhteys") : `välillinen · ${n} askelta`}
                  {e?.rationale && <span className="italic"> – {e.rationale}</span>}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
