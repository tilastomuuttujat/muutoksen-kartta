import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { CRISES } from "@/lib/reflections";
import { ALL, Y0, Y1, cellOf, darkestYears, hitsAt, laneDensity, matrixRows, weight } from "@/lib/microscope";

type Malli = "tiheys" | "matriisi";
type Search = { malli?: Malli; vuosi?: number };

export const Route = createFileRoute("/mikroskooppi")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {};
    if (s["malli"] === "tiheys" || s["malli"] === "matriisi") out.malli = s["malli"];
    const y = Number(s["vuosi"]);
    if (Number.isFinite(y) && y >= Y0 && y <= Y1) out.vuosi = Math.round(y);
    return out;
  },
  head: () => ({
    meta: [
      { title: "Yhteiskunnan mikroskooppi – Murrosmatriisi" },
      { name: "description", content: "Koko tilastoaineisto 1870–2025 tummuuskarttana: mitä tummempi kohta, sitä useampi mittari poikkesi tavallisesta." },
      { property: "og:title", content: "Yhteiskunnan mikroskooppi" },
      { property: "og:description", content: "Tarkastele 150 vuoden tilastoja kuin mikroskoopilla: tummat kohdat ovat yhteiskunnan järistyksiä." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MicroscopePage,
});

const YEARS = Y1 - Y0 + 1;
const LABEL_W = 0;
const ZOOM = 4;
const LENS_R = 70;

function MicroscopePage() {
  const { malli = "tiheys", vuosi } = Route.useSearch();
  const nav = Route.useNavigate();
  const lanes = useMemo(() => laneDensity(ALL), []);
  const rows = useMemo(() => matrixRows(ALL), []);
  const dark = useMemo(() => darkestYears(ALL), []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lensRef = useRef<HTMLCanvasElement>(null);
  const [lens, setLens] = useState<{ x: number; y: number; year: number; row: number } | null>(null);

  const rowCount = malli === "tiheys" ? lanes.length : rows.length;
  const rowH = malli === "tiheys" ? 28 : 1.5;
  const W = 940, H = Math.round(rowCount * rowH);
  const cellW = W / YEARS;

  // Piirrä kartta. Väri luetaan teeman tekstiväristä, alfa = tummuus.
  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = W * dpr; c.height = H * dpr;
    const g = c.getContext("2d")!; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = getComputedStyle(c).color;
    for (let r = 0; r < rowCount; r++) {
      for (let i = 0; i < YEARS; i++) {
        const year = Y0 + i;
        let a: number;
        if (malli === "tiheys") a = Math.min(1, lanes[r]!.years[i]!.density * 2.2);
        else { const cc = cellOf(rows[r]!, year); a = cc === null ? 0 : cc === 0 ? 0.06 : weight(cc) === 2 ? 1 : 0.6; }
        if (a <= 0) continue;
        g.globalAlpha = a;
        g.fillRect(LABEL_W + i * cellW, r * rowH, Math.ceil(cellW), malli === "tiheys" ? rowH - 3 : Math.ceil(rowH));
      }
    }
    g.globalAlpha = 1;
  }, [malli, lanes, rows, rowCount, rowH, W, H, cellW]);

  // Linssi: suurennettu ote kartasta osoittimen ympäriltä.
  useEffect(() => {
    const src = canvasRef.current, l = lensRef.current; if (!src || !l || !lens) return;
    const dpr = window.devicePixelRatio || 1, S = LENS_R * 2;
    l.width = S * dpr; l.height = S * dpr;
    const g = l.getContext("2d")!; g.imageSmoothingEnabled = false; g.clearRect(0, 0, l.width, l.height);
    const half = LENS_R / ZOOM;
    g.drawImage(src, (lens.x - half) * dpr, (lens.y - half) * dpr, 2 * half * dpr, 2 * half * dpr, 0, 0, l.width, l.height);
  }, [lens]);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = W / rect.width;
    const x = (e.clientX - rect.left) * sx, y = (e.clientY - rect.top) * sx;
    const year = Math.max(Y0, Math.min(Y1, Y0 + Math.floor(x / cellW)));
    const row = Math.max(0, Math.min(rowCount - 1, Math.floor(y / rowH)));
    setLens({ x, y, year, row });
  };

  const focusYear = lens?.year ?? vuosi ?? dark[dark.length - 1]?.year ?? 1991;
  const focusSeries = malli === "matriisi" && lens ? rows[lens.row] : undefined;
  const focusLane = malli === "tiheys" && lens ? lanes[lens.row]?.lane : focusSeries?.lane;
  const hits = useMemo(() => hitsAt(ALL, focusYear, focusLane), [focusYear, focusLane]);
  const tick = (y: number) => `${((y - Y0) / YEARS) * 100}%`;
  const setMalli = (m: Malli) => nav({ search: (p) => ({ ...p, malli: m }), replace: true });
  const setYear = (y: number) => nav({ search: (p) => ({ ...p, vuosi: y }), replace: true });

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Kokeiluversio</p>
          <h1 className="font-display text-3xl sm:text-4xl">Yhteiskunnan mikroskooppi</h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">
            Koko tilastoaineisto 1870–2025 yhtenä kuvana. Mitä tummempi kohta, sitä useampi mittari poikkesi sinä
            vuonna tavallisesta tai kääntyi. Vie osoitin kartan päälle, niin linssi suurentaa kohdan ja kertoo, mitkä
            mittarit tummuuden aiheuttavat.
          </p>
        </div>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          <Link to="/" className="underline-offset-4 hover:underline">← Kartta</Link>
          <Link to="/heijastukset" className="underline-offset-4 hover:underline">Heijastusaalto</Link>
        </nav>
      </header>

      <div role="radiogroup" aria-label="Malli" className="mb-3 flex flex-wrap gap-2">
        {([["tiheys", "Elämänalueiden tiheys"], ["matriisi", `Kaikki ${rows.length} sarjaa`]] as const).map(([k, l]) => (
          <button key={k} role="radio" aria-checked={malli === k} onClick={() => setMalli(k)}
            className={`rounded-full border px-3 py-1 text-sm ${malli === k ? "bg-foreground text-background" : "hover:bg-muted"}`}>{l}</button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        <span className="self-center text-muted-foreground">Tummimmat vuodet:</span>
        {dark.map((d) => (
          <button key={d.year} onClick={() => setYear(d.year)} className="rounded border px-2 py-0.5 hover:bg-muted">
            {d.year} · {Math.round(d.share * 100)} %
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="relative">
            <div className="relative">
              <div className="relative">
              <canvas
                ref={canvasRef}
                aria-label={malli === "tiheys" ? "Elämänalueiden tummuuskartta" : "Kaikkien sarjojen tummuuskartta"}
                className="block w-full cursor-crosshair touch-none text-foreground"
                style={{ aspectRatio: `${W} / ${H}` }}
                onPointerMove={onMove}
                onPointerDown={onMove}
                onPointerLeave={() => setLens(null)}
                onClick={() => lens && setYear(lens.year)}
              />
              {malli === "tiheys" && lanes.map((l, i) => (
                <span key={l.lane} className="pointer-events-none absolute left-1 truncate rounded bg-background/80 px-1 text-[10px] leading-4"
                  style={{ top: `calc(${((i + 0.5) * rowH / H) * 100}% - 8px)` }}>{l.lane}</span>
              ))}
              {vuosi && (
                <div className="pointer-events-none absolute inset-y-0 w-px bg-primary" style={{ left: tick(vuosi + 0.5) }} />
              )}
              {lens && (
                <div className="pointer-events-none absolute overflow-hidden rounded-full border-2 border-foreground bg-background shadow-lg"
                  style={{ width: LENS_R * 2, height: LENS_R * 2, left: `calc(${(lens.x / W) * 100}% - ${LENS_R}px)`, top: `calc(${(lens.y / H) * 100}% - ${LENS_R * 2 + 12}px)` }}>
                  <canvas ref={lensRef} className="h-full w-full text-foreground" />
                </div>
              )}
              </div>
              <div className="relative mt-1 h-4 text-[10px] text-muted-foreground">
                {[1870, 1900, 1925, 1950, 1975, 2000, 2025].map((y) => (
                  <span key={y} className="absolute -translate-x-1/2" style={{ left: tick(y) }}>{y}</span>
                ))}
              </div>
              <div className="relative mt-1 h-4 text-[10px]">
                {CRISES.map((c) => (
                  <span key={c.key} title={c.label} className="absolute h-1.5 rounded bg-destructive/40"
                    style={{ left: tick(c.start), width: `${((c.end - c.start + 1) / YEARS) * 100}%` }} />
                ))}
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {malli === "tiheys"
              ? "Kaistan tummuus = alueen mittareiden poikkeamien ja käänteiden osuus (vähintään 3 mittaria). Punaiset palkit: tunnetut kriisit."
              : "Jokainen ohut rivi on yksi tilastosarja, järjestettynä elämänalueittain. Tumma = poikkeama ja käänne, puolitumma = toinen niistä, haalea = tavallinen vuosi, tyhjä = ei mittausta."}
            {" "}Tummuus kertoo samanaikaisuudesta, ei syistä. Päällekkäiset sarjat on jätetty pois.
          </p>
        </div>

        <aside className="rounded-lg border p-4" aria-live="polite">
          <h2 className="font-display text-xl">{focusYear}</h2>
          <p className="text-xs text-muted-foreground">
            {focusLane ?? "Koko yhteiskunta"} · {hits.length} poikkeavaa mittaria
          </p>
          {focusSeries && <p className="mt-2 text-sm font-medium">Rivi: {focusSeries.t}</p>}
          <ul className="mt-3 max-h-96 space-y-1 overflow-auto text-sm">
            {hits.slice(0, 25).map(({ s, c }) => (
              <li key={s.k} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-foreground" style={{ opacity: c === 3 ? 1 : 0.5 }} />
                <span className="min-w-0">{s.t} <span className="text-xs text-muted-foreground">· {c === 3 ? "poikkeama ja käänne" : c === 2 ? "poikkeama" : "käänne"}</span></span>
              </li>
            ))}
            {hits.length > 25 && <li className="text-xs text-muted-foreground">… ja {hits.length - 25} muuta</li>}
            {hits.length === 0 && <li className="text-muted-foreground">Tavallinen vuosi: ei poikkeamia.</li>}
          </ul>
        </aside>
      </div>
    </main>
  );
}
