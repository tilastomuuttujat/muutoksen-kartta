// Yhteiset osat lukijapolkujen julkaisuille (/varaa-lahtea, /polku/...):
// viivakuvaaja, datakortti (tarkistettu datasta / lähteen varassa / tulkinta), lähdelinkki ja kartan ilmiöiden aikajana.
import { useState, type ReactNode } from "react";
import raw from "@/data/murros-data.json";

export const TEAL = "#06685e", RED = "#a03f28", GREY = "#8a8f98", BLUE = "#2a5fa8", OCHRE = "#9a6b00";

export type ClaimStatus = "data" | "lähde" | "tulkinta";
export const CLAIM_LABEL: Record<ClaimStatus, string> = { data: "tarkistettu datasta", "lähde": "lähteen varassa", tulkinta: "tulkinta" };
const CLAIM_TONE: Record<ClaimStatus, string> = { data: TEAL, "lähde": BLUE, tulkinta: GREY };

export const fmt = (v: number, d = 0) => {
  const t = Math.abs(v).toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d });
  return v < 0 && t !== "0" ? `−${t}` : t;
};

export type Line = { label: string; color: string; points: [number, number][]; width?: number; dash?: boolean };
export function Chart({ lines, band, shade, yUnit, label, height = 200, yMin = 0, yMax, cursor, compact }: {
  lines: Line[]; band?: { lo: [number, number][]; hi: [number, number][]; label: string }; shade?: [number, number];
  yUnit: string; label: string; height?: number; yMin?: number; yMax?: number; cursor?: number; compact?: boolean;
}) {
  const W = 460, H = height, L = 52, R = 22, T = 10, B = 26;
  const all = lines.flatMap((l) => l.points).concat(band ? [...band.lo, ...band.hi] : []);
  const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0]));
  const vmax = yMax ?? Math.max(...all.map((p) => p[1])), vmin = Math.min(yMin, ...all.map((p) => p[1]));
  const span = vmax - vmin || 1, mag = 10 ** Math.floor(Math.log10(span));
  const top = Math.ceil(vmax / mag) * mag, bottom = Math.floor(vmin / mag) * mag;
  const x = (y: number) => L + ((y - x0) / Math.max(1, x1 - x0)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - bottom) / (top - bottom)) * (H - T - B);
  const step = x1 - x0 > 50 ? 20 : x1 - x0 > 25 ? 10 : 5;
  const ticks: number[] = []; for (let t = Math.ceil(x0 / step) * step; t <= x1; t += step) ticks.push(t);
  const near = (a: number, b: number) => Math.abs(a - b) < 0.15 * (top - bottom);
  const grid = bottom < 0 && top > 0 ? [bottom, 0, top].filter((v) => v === 0 || !near(v, 0)) : [bottom, (bottom + top) / 2, top];
  const path = (p: [number, number][]) => p.map(([a, b]) => `${x(a)},${y(b)}`).join(" ");
  const box = compact ? "" : "my-4 rounded-xl border p-3";
  return (
    <figure className={box}>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-xl" role="img" aria-label={label}>
        {shade && <rect x={x(shade[0])} y={T} width={x(shade[1]) - x(shade[0])} height={H - T - B} fill={RED} opacity={0.08} />}
        {grid.map((v) => (
          <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-border" strokeWidth={v === 0 ? 1.5 : 1} />
            <text x={L - 4} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[14px]">{fmt(v)}</text></g>
        ))}
        {ticks.map((t) => <text key={t} x={x(t)} y={H - 7} textAnchor="middle" className="fill-muted-foreground text-[14px]">{t}</text>)}
        {band && <polygon points={path(band.hi) + " " + path([...band.lo].reverse())} fill={GREY} opacity={0.3} />}
        {lines.map((l) => <polyline key={l.label} points={path(l.points)} fill="none" stroke={l.color} strokeWidth={l.width ?? 2.2} strokeDasharray={l.dash ? "5 4" : undefined} strokeLinejoin="round" />)}
        {cursor != null && cursor >= x0 && cursor <= x1 && (
          <g>
            <line x1={x(cursor)} x2={x(cursor)} y1={T} y2={H - B} stroke="currentColor" strokeOpacity={0.6} />
            {lines.map((l) => { const p = l.points.find(([a]) => a === cursor); return p ? <circle key={l.label} cx={x(p[0])} cy={y(p[1])} r={4} fill={l.color} /> : null; })}
          </g>
        )}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {lines.map((l) => <span key={l.label} className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-4" style={{ background: l.color }} />{l.label}</span>)}
        {band && <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4 opacity-50" style={{ background: GREY }} />{band.label}</span>}
        <span>{yUnit}</span>
      </figcaption>
    </figure>
  );
}

export function Claim({ status, children }: { status: ClaimStatus; children: ReactNode }) {
  return (
    <aside className="my-4 flex flex-col gap-1 rounded-lg border-l-4 bg-muted/40 p-3 text-sm sm:flex-row sm:items-start sm:gap-3" style={{ borderColor: CLAIM_TONE[status] }}>
      <span className="w-fit shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ background: CLAIM_TONE[status] }}>{CLAIM_LABEL[status]}</span>
      <span>{children}</span>
    </aside>
  );
}

export function Src({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground underline underline-offset-2">{children}</a>;
}

type Node = { id: string; title: string; year: string; year_end?: string; problem?: string; mechanism?: string; long_effect?: string };
const NODES = new Map((raw as unknown as { nodes: Node[] }).nodes.map((n) => [n.id, n]));
export const node = (id: string) => NODES.get(id);
export const nodeTitle = (id: string) => NODES.get(id)?.title;
export const nodeYear = (id: string) => NODES.get(id)?.year;

/** Kartan ilmiöt aikajanana: valittu ilmiö näyttää ongelman, mekanismin ja pitkän vaikutuksen suoraan kartan aineistosta. */
export function NodeTimeline({ ids, title, intro }: { ids: string[]; title: string; intro?: string }) {
  const [sel, setSel] = useState(ids[0]!);
  const n = node(sel)!;
  const span = (x: Node) => (x.year_end && x.year_end !== x.year ? `${x.year}–${x.year_end}` : x.year);
  return (
    <section className="my-6 rounded-xl border p-4" aria-label={title}>
      <h2 className="font-display text-xl">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{intro ?? "Valitse ilmiö nähdäksesi, miten kartta sen kuvaa."}</p>
      <ol className="mt-3 flex gap-1 overflow-x-auto">
        {ids.map((id) => { const x = node(id)!; return (
          <li key={id} className="min-w-[6.5rem] flex-1">
            <button type="button" onClick={() => setSel(id)} aria-pressed={id === sel}
              className={`flex w-full flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-xs transition-colors ${id === sel ? "bg-accent" : "hover:bg-muted"}`}>
              <span className="h-3 w-3 rounded-full" style={{ background: id === sel ? RED : TEAL }} />
              <span className="font-semibold tabular-nums">{span(x)}</span>
              <span className="text-muted-foreground">{x.title}</span>
            </button>
          </li>
        ); })}
      </ol>
      <dl className="mt-3 grid gap-2 rounded-lg bg-muted/50 p-3 text-sm sm:grid-cols-3">
        {([["Ongelma", n.problem], ["Mekanismi", n.mechanism], ["Pitkä vaikutus", n.long_effect]] as const).map(([k, v]) => (
          <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{k}</dt><dd className="mt-0.5">{v}</dd></div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">Kuvaukset tulevat kartan aineistosta sellaisinaan; ne ovat toimituksellisia tiivistyksiä, eivät testattuja syy-seurauksia.</p>
    </section>
  );
}

export function SeriesNote({ children }: { children?: ReactNode }) {
  return (
    <p className="text-xs text-muted-foreground">
      Merkinnät: <em>tarkistettu datasta</em> = luku luetaan sivuston aineistosta, <em>lähteen varassa</em> = tulos on lainattu tutkimuksesta tai
      muusta lähteestä, <em>tulkinta</em> = toimituksellinen johtopäätös. {children} Tämä artikkeli kuuluu julkaisusarjaan, joka tarkastelee Suomen
      yhteiskunnan rakennemuutoksia vuosina 1850–2050. Sarja pohjautuu vuosina 2025–2026 koottuun tietokantaan, jonka aineistoa on analysoitu tekoälyn avulla.
    </p>
  );
}
