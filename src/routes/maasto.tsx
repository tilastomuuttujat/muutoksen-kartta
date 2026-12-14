import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AtlasDetail, atlasHead } from "@/components/HistoryAtlas";
import { MaastoMap, type MaastoGoto, type MaastoHover } from "@/components/MaastoMap";
import { murrosDataQuery } from "@/lib/murros-data";
import { ALL, cellOf } from "@/lib/microscope";
import { LANES } from "@/lib/system-map";
import { isScenario } from "@/lib/history-atlas";
import { LEVELS, MAX_K, SUBTHEMES, buildMaasto, fitBand, levelOf, type MaastoRow } from "@/lib/maasto";

export const Route = createFileRoute("/maasto")({
  loader: ({ context }) => context.queryClient.ensureQueryData(murrosDataQuery()),
  head: () =>
    atlasHead(
      "Yhteiskunnan maasto",
      "Suomi 1850–2050 satoina aiheriveinä: kaukaa havainnot näkyvät ryppäinä, lähempää alateemoina ja lopulta yksittäisinä tilastoina, ilmiöinä ja päätöksinä.",
    ),
  errorComponent: ({ error }) => <p className="p-6 text-sm">Karttaa ei voitu ladata: {error instanceof Error ? error.message : "tuntematon virhe"}</p>,
  notFoundComponent: () => <p className="p-6 text-sm">Sivua ei löytynyt.</p>,
  component: MaastoPage,
});

const STATE = ["tavallinen vuosi", "suunta kääntyi", "poikkeava vuosi", "poikkeava vuosi ja käänne"];
const fmt = (n: number) => n.toLocaleString("fi-FI", { maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0 });
const unitOf = (r: MaastoRow) => (r.series as { u?: string } | undefined)?.u ?? "";

function MaastoPage() {
  const { data } = useSuspenseQuery(murrosDataQuery());
  const maasto = useMemo(() => buildMaasto(data.nodes, ALL), [data.nodes]);
  const [k, setK] = useState(1);
  const [hover, setHover] = useState<MaastoHover | null>(null);
  const [node, setNode] = useState<string | null>(null);
  const [row, setRow] = useState<number | null>(null);
  const [showSeries, setShowSeries] = useState(true);
  const [showNodes, setShowNodes] = useState(true);
  const [goto, setGoto] = useState<MaastoGoto | null>(null);
  const onScale = useCallback((next: number) => setK(next), []);
  const onHover = useCallback((next: MaastoHover | null) => setHover(next), []);
  const go = (to: Omit<MaastoGoto, "nonce">) => setGoto((cur) => ({ ...to, nonce: (cur?.nonce ?? 0) + 1 }));

  const level = levelOf(k);
  const subLabel = (id: string) => SUBTHEMES.find((s) => s.id === id)?.label ?? "";
  const picked = row === null ? undefined : maasto.rows[row];
  const pickNode = (id: string) => {
    setRow(null);
    setNode(id);
    const p = maasto.points.find((x) => x.node.id === id);
    if (p) go({ k: Math.max(k, 8), cx: p.x, cy: p.y });
  };

  const readout = (() => {
    if (!hover) return "Vie osoitin kartalle tai napsauta kohtaa. Rullaa tai nipistä lähentääksesi.";
    const c = hover.cluster;
    if (c && c.points.length > 1) return `${Math.min(...c.points.map((p) => p.node.year))}–${Math.max(...c.points.map((p) => p.node.year))} · ${LANES[c.area]?.label}: ${c.points.length} ${c.scenario ? "skenaariota" : "kirjattua ilmiötä"} ryppäänä. Napsauta lähentääksesi.`;
    const one = c?.points[0];
    if (one) return `${one.node.year} · ${LANES[one.area]?.label} › ${subLabel(one.sub)} › ${one.node.title}${isScenario(one.node) ? " (skenaario)" : ""}`;
    const r = hover.row;
    if (!r) return `${hover.year}`;
    const place = `${hover.year} · ${LANES[r.area]?.label} › ${subLabel(r.sub)}`;
    if (!r.series) return `${place} › ilmiöt ja päätökset`;
    const cell = cellOf(r.series, hover.year);
    const value = r.series.v[hover.year - r.series.y0];
    return `${place} › ${r.series.t}: ${cell === null ? "ei havaintoa" : `${STATE[cell]}${value == null ? "" : `, ${fmt(value)} ${unitOf(r)}`}`}`;
  })();

  return (
    <main className="mx-auto max-w-[1500px] px-4 py-5 sm:px-7">
      <header className="mb-5">
        <nav className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Button asChild variant="ghost" size="sm">
            <Link to="/"><ArrowLeft /> Muutoksen kartta</Link>
          </Button>
          <div className="flex flex-wrap gap-1">
            <Button asChild variant="default" size="sm"><a href={`${import.meta.env.BASE_URL}maasto-v05/index.html`}>Tilastomaasto L0–L3 (v0.5)</a></Button>
            <span className="self-center px-1 text-xs text-muted-foreground">Tutkivat, ei esirekisteröity:</span>
            <Button asChild variant="outline" size="sm"><a href={`${import.meta.env.BASE_URL}maasto-v06/index.html`}>Kriisiprofiilit</a></Button>
            <Button asChild variant="outline" size="sm"><a href={`${import.meta.env.BASE_URL}maasto-v07/index.html`}>Viiveet</a></Button>
            <Button asChild variant="outline" size="sm"><a href={`${import.meta.env.BASE_URL}maasto-v08/index.html`}>Siirtymät</a></Button>
            <Button asChild variant="outline" size="sm"><a href={`${import.meta.env.BASE_URL}maasto-v09/index.html`}>Synteesi</a></Button>
            <Button asChild variant="outline" size="sm"><a href={`${import.meta.env.BASE_URL}maasto-v10/index.html`}>Neljä kykyä</a></Button>
            <Button asChild variant="outline" size="sm"><a href={`${import.meta.env.BASE_URL}maasto-v20/index.html`}>Tutkimuksesta ratkaisuihin v2.0</a></Button>
            <Button asChild variant="ghost" size="sm"><Link to="/atlas">Yhteiskunta-atlas</Link></Button>
            <Button asChild variant="ghost" size="sm"><Link to="/mikroskooppi">Mikroskooppi</Link></Button>
          </div>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
              Suomi · 1850–2050 · {LANES.length} aluetta › {SUBTHEMES.length} alateemaa › {maasto.rows.length} riviä
            </p>
            <h1 className="font-display text-3xl sm:text-4xl">Yhteiskunnan maasto</h1>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Jokainen tilasto on oma rivinsä, ja ilmiöt ja päätökset asettuvat aiheensa korkeudelle. Kaukaa
            näet, missä havainnot tihenevät; lähempää ryppäät hajoavat nimetyiksi riveiksi.
          </p>
        </div>
      </header>

      <ol className="grid grid-cols-3 gap-px overflow-hidden rounded-md border bg-border text-sm" aria-label="Kartan tasot">
        {LEVELS.map((l, i) => (
          <li key={l.key} aria-current={l.key === level ? "step" : undefined}
            className={`min-w-0 px-3 py-2 ${l.key === level ? "bg-foreground text-background" : "bg-card text-muted-foreground"}`}>
            <span className="block truncate font-semibold">{i + 1}. {l.label}</span>
            <span className="block truncate text-xs opacity-80">{l.hint}</span>
          </li>
        ))}
      </ol>

      <div className="my-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showSeries} onChange={(e) => setShowSeries(e.target.checked)} /> Tilastot ({maasto.rows.filter((r) => r.series).length} riviä)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showNodes} onChange={(e) => setShowNodes(e.target.checked)} /> Ilmiöt ja päätökset ({maasto.points.length})
        </label>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Alueiden värit">
          {LANES.map((l) => (
            <li key={l.key} className={`atlas-lane-${l.key} flex items-center gap-1.5`}>
              <span className="atlas-swatch inline-block size-2.5 rounded-full" /> {l.label}
            </li>
          ))}
        </ul>
      </div>

      <MaastoMap
        maasto={maasto} showSeries={showSeries} showNodes={showNodes} selectedNode={node} selectedRow={row} goto={goto}
        onScale={onScale} onHover={onHover} onPickNode={pickNode}
        onPickRow={(index) => { setNode(null); setRow(index); }}
        onPickCluster={(c) => go({ k: Math.min(MAX_K, Math.max(k * 2.2, 2.2)), cx: c.x, cy: c.y })}
      />
      <p className="mt-2 min-h-10 text-sm" data-testid="maasto-readout">{readout}</p>
      <footer className="flex flex-wrap gap-x-6 gap-y-1 border-t pt-3 text-xs text-muted-foreground">
        <p>Viiva = vuosi, jona tilasto poikkesi tavallisesta tai sen suunta kääntyi. Tumma viiva = molemmat.</p>
        <p>● Ilmiö · ◆ Päätös tai instituutio · ○ Skenaario · numero = ryppään ilmiöiden määrä</p>
        <p>Tihentymä kertoo, että moni asia osui samaan aikaan. Se ei kerro, mikä aiheutti minkä. Aiherivit ovat toimituksellinen jäsennys.</p>
      </footer>

      {picked?.series && <SeriesPanel row={picked} sub={`${LANES[picked.area]?.label} › ${subLabel(picked.sub)}`} onClose={() => setRow(null)} />}
      <AtlasDetail data={data} selected={node} onPick={pickNode} onClose={() => setNode(null)} />

      <section className="mt-8 border-t pt-5" aria-labelledby="maasto-hakemisto">
        <h2 id="maasto-hakemisto" className="font-display text-2xl">Alueet ja alateemat</h2>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">Napsauta nimeä, niin kartta lähentyy siihen.</p>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-5">
          {maasto.areas.map((a) => (
            <div key={a.id} className={`atlas-lane-${a.id} min-w-0`}>
              <button type="button" className="flex items-center gap-2 text-left font-semibold underline-offset-4 hover:underline"
                onClick={() => go({ ...fitBand(a), cx: 600 })}>
                <span className="atlas-swatch inline-block size-2.5 shrink-0 rounded-full" /> {a.label}
              </button>
              <p className="mb-2 text-xs text-muted-foreground">{a.rows} riviä · {a.series} tilastoa · {a.nodes} ilmiötä</p>
              <ul className="space-y-1 text-sm">
                {maasto.subs.filter((s) => s.area === a.area).map((s) => (
                  <li key={s.id}>
                    <button type="button" className="text-left underline-offset-4 hover:underline" onClick={() => go(fitBand(s))}>
                      {s.label} <span className="text-xs text-muted-foreground">· {s.rows} riviä</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {maasto.dropped > 0 && <p className="mt-4 text-xs text-muted-foreground">{maasto.dropped} luokittelematonta tilastoa ei ole kartalla.</p>}
      </section>
    </main>
  );
}

function SeriesPanel({ row, sub, onClose }: { row: MaastoRow; sub: string; onClose: () => void }) {
  const s = row.series;
  if (!s) return null;
  const pts = s.v.flatMap((value, i) => (value == null ? [] : [{ year: s.y0 + i, value }]));
  const lo = Math.min(...pts.map((p) => p.value)), hi = Math.max(...pts.map((p) => p.value));
  const W = 640, H = 150;
  const x = (year: number) => 8 + ((year - row.from) / Math.max(1, row.to - row.from)) * (W - 16);
  const y = (value: number) => H - 22 - ((value - lo) / (hi - lo || 1)) * (H - 36);
  const hit = new Map(row.hits.map((h) => [h.year, h.w]));
  return (
    <section aria-label="Valitun tilaston tiedot" className="mt-6 border-t pt-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-1 text-xs uppercase text-muted-foreground">{sub} · {row.from}–{row.to}{unitOf(row) ? ` · ${unitOf(row)}` : ""}</p>
          <h2 className="font-display text-2xl">{s.t}</h2>
        </div>
        <Button variant="ghost" size="icon" title="Sulje tilaston tiedot" aria-label="Sulje tilaston tiedot" onClick={onClose}><X /></Button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-3xl" role="img" aria-label={`${s.t}, ${row.from}–${row.to}`}>
        <polyline fill="none" className="stroke-foreground" strokeWidth="1.5" points={pts.map((p) => `${x(p.year)},${y(p.value)}`).join(" ")} />
        {pts.filter((p) => hit.has(p.year)).map((p) => (
          <circle key={p.year} cx={x(p.year)} cy={y(p.value)} r={hit.get(p.year) === 2 ? 4 : 3} className="fill-tension stroke-card" />
        ))}
        <text x="8" y={H - 4} className="fill-muted-foreground text-[11px]">{row.from}</text>
        <text x={W - 8} y={H - 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{row.to}</text>
      </svg>
      <p className="mt-2 max-w-3xl text-sm">
        {row.hits.length
          ? `Merkityt vuodet (${row.hits.length}): ${row.hits.map((h) => h.year).join(", ")}.`
          : "Tässä sarjassa ei ole merkittyjä vuosia."}
      </p>
      <p className="mt-1 max-w-3xl text-xs text-muted-foreground">
        Merkki tarkoittaa, että vuosimuutos oli sarjan oman historian tavallisen vaihtelun ulkopuolella tai että viiden vuoden suunta
        kääntyi poikkeuksellisen jyrkästi. Se ei kerro muutoksen syytä.
      </p>
    </section>
  );
}
