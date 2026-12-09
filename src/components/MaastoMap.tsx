// Yhteiskunnan maaston piirtopinta (/maasto): satoja rivejä, joten piirretään canvakselle.
// Laskenta on src/lib/maasto.ts:ssä; tässä vain mittakaava, piirto ja osoittimen kohdistus.
import { useEffect, useMemo, useRef, useState } from "react";
import { select } from "d3-selection";
import { zoom, zoomIdentity, type D3ZoomEvent, type ZoomBehavior } from "d3-zoom";
import { Maximize, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ATLAS_END, ATLAS_START, HISTORY_END, atlasX, atlasYear } from "@/lib/history-atlas";
import { LANES } from "@/lib/system-map";
import {
  MAASTO_H, MAASTO_W, MAX_K, levelOf, maastoClusters, rowAt,
  type Maasto, type MaastoCluster, type MaastoRow,
} from "@/lib/maasto";

export type MaastoHover = { year: number; row: MaastoRow | null; cluster: MaastoCluster | null };
export type MaastoGoto = { k: number; cy: number; cx?: number; nonce: number };

const AXIS = 22;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const radius = (c: MaastoCluster, k: number) =>
  c.points.length > 1 ? 5 + 2.4 * Math.sqrt(c.points.length) : 3 + (c.points[0]?.node.importance ?? 3) * 0.6 + (k >= 6 ? 1.5 : 0);

export function MaastoMap({
  maasto, showSeries, showNodes, selectedNode, selectedRow, goto, onScale, onHover, onPickNode, onPickRow, onPickCluster,
}: {
  maasto: Maasto;
  showSeries: boolean;
  showNodes: boolean;
  selectedNode: string | null;
  selectedRow: number | null;
  goto: MaastoGoto | null;
  onScale: (k: number) => void;
  onHover: (h: MaastoHover | null) => void;
  onPickNode: (id: string) => void;
  onPickRow: (index: number) => void;
  onPickCluster: (c: MaastoCluster) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const behavior = useRef<ZoomBehavior<HTMLCanvasElement, unknown> | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [hover, setHover] = useState<MaastoHover | null>(null);
  const clusters = useMemo(() => (showNodes ? maastoClusters(maasto.points, view.k) : []), [maasto.points, view.k, showNodes]);

  const sx = size.w / MAASTO_W, sy = size.h / MAASTO_H;
  const X = (wx: number) => wx * sx * view.k + view.x;
  const Y = (wy: number) => wy * sy * view.k + view.y;

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const b = zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([1, MAX_K])
      .on("zoom", (e: D3ZoomEvent<HTMLCanvasElement, unknown>) => setView({ x: e.transform.x, y: e.transform.y, k: e.transform.k }));
    behavior.current = b;
    const sel = select<HTMLCanvasElement, unknown>(el).call(b);
    const fit = () => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      b.extent([[0, 0], [r.width, r.height]]).translateExtent([[0, 0], [r.width, r.height]]);
      sel.call(b.transform, zoomIdentity);
      setSize({ w: r.width, h: r.height });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => {
      ro.disconnect();
      sel.on(".zoom", null);
      behavior.current = null;
    };
  }, []);

  useEffect(() => onScale(view.k), [view.k, onScale]);
  useEffect(() => onHover(hover), [hover, onHover]);

  const moveTo = (k: number, cx: number, cy: number) => {
    const el = canvasRef.current, b = behavior.current;
    if (!el || !b) return;
    const sel = select<HTMLCanvasElement, unknown>(el);
    sel.call(b.scaleTo, k);
    sel.call(b.translateTo, cx * sx, cy * sy);
  };
  const centerX = () => (size.w / 2 - view.x) / (sx * view.k);
  const centerY = () => (size.h / 2 - view.y) / (sy * view.k);
  useEffect(() => {
    if (goto && size.w) moveTo(goto.k, goto.cx ?? centerX(), goto.cy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goto?.nonce, size.w]);

  useEffect(() => {
    const el = canvasRef.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !size.w) return;
    const dpr = window.devicePixelRatio || 1;
    if (el.width !== Math.round(size.w * dpr) || el.height !== Math.round(size.h * dpr)) {
      el.width = Math.round(size.w * dpr);
      el.height = Math.round(size.h * dpr);
    }
    const cs = getComputedStyle(el);
    const v = (name: string) => cs.getPropertyValue(name).trim();
    const card = v("--card"), fg = v("--foreground"), muted = v("--muted-foreground"), border = v("--border");
    const lane = LANES.map((l) => v(`--lane-${l.key}`));
    const font = (px: number, weight = 400) => `${weight} ${px}px ${cs.fontFamily}`;
    const { w, h } = size, k = view.k;
    const level = levelOf(k);
    const rowPx = maasto.rowH * sy * k;
    const yearPx = (atlasX(1) - atlasX(0)) * sx * k;
    const backed = (text: string, x: number, y: number, color: string, align: CanvasTextAlign = "left") => {
      const tw = ctx.measureText(text).width;
      const left = align === "right" ? x - tw : x;
      ctx.globalAlpha = 0.86;
      ctx.fillStyle = card;
      ctx.fillRect(left - 3, y - 11, tw + 6, 15);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.fillText(text, x, y);
      ctx.textAlign = "left";
    };

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = card;
    ctx.fillRect(0, 0, w, h);
    ctx.textBaseline = "alphabetic";

    // Alueet taustakaistoina, alateemojen rajat lähempää
    for (const a of maasto.areas) {
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = lane[a.area] ?? fg;
      ctx.fillRect(0, Y(a.y0), w, Y(a.y1) - Y(a.y0));
    }
    if (level !== "alueet") {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = border;
      for (const s of maasto.subs) ctx.fillRect(0, Math.round(Y(s.y0) - (rowPx / 2)), w, 1);
    }
    // Tulevaisuus erotetaan historiasta
    const fx = X(atlasX(HISTORY_END + 0.5));
    if (fx < w) {
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = muted;
      ctx.fillRect(Math.max(0, fx), 0, w - Math.max(0, fx), h);
      ctx.globalAlpha = 0.6;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = muted;
      ctx.beginPath(); ctx.moveTo(fx, 0); ctx.lineTo(fx, h); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Tilastorivit: merkki jokaisesta vuodesta, jona sarja poikkesi tai kääntyi
    if (showSeries) {
      const mw = Math.max(yearPx * 0.9, 1.6), mh = Math.max(rowPx * 0.78, 1.6);
      for (const r of maasto.rows) {
        if (!r.series) continue;
        const y = Y(r.y);
        if (y < -mh || y > h + mh) continue;
        ctx.fillStyle = lane[r.area] ?? fg;
        if (rowPx >= 4) {
          ctx.globalAlpha = 0.16;
          ctx.fillRect(X(atlasX(r.from - 0.5)), y - 0.5, X(atlasX(r.to + 0.5)) - X(atlasX(r.from - 0.5)), 1);
        }
        for (const hit of r.hits) {
          const x = X(atlasX(hit.year));
          if (x < -mw || x > w + mw) continue;
          ctx.globalAlpha = hit.w > 1 ? 0.9 : rowPx >= 4 ? 0.55 : 0.42;
          ctx.fillRect(x - mw / 2, y - mh / 2, mw, mh);
        }
      }
    }
    // Valittu ja kohdistettu rivi
    const mark = (index: number | null, alpha: number) => {
      const r = index === null ? undefined : maasto.rows[index];
      if (!r || rowPx < 3) return;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fg;
      ctx.fillRect(0, Y(r.y) - rowPx / 2, w, rowPx);
    };
    mark(selectedRow, 0.12);
    if (hover?.row && hover.row.index !== selectedRow) mark(hover.row.index, 0.06);
    if (hover) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = fg;
      ctx.fillRect(Math.round(X(atlasX(hover.year))), 0, 1, h);
    }

    // Ilmiöt ja päätökset: loitolla ryppäinä, läheltä yksittäin
    const placed: { x: number; y: number; w: number }[] = [];
    const pending: { text: string; x: number; y: number; bold: boolean }[] = [];
    for (const c of [...clusters].sort((a, b) => b.points.length - a.points.length)) {
      const x = X(c.x), y = Y(c.y), r = radius(c, k);
      if (x < -r || x > w + r || y < -r || y > h + r) continue;
      const one = c.points.length === 1 ? c.points[0]?.node : undefined;
      const picked = one?.id === selectedNode;
      ctx.globalAlpha = c.points.length > 1 ? 0.82 : 0.95;
      ctx.beginPath();
      if (c.decision) { ctx.moveTo(x, y - r - 1); ctx.lineTo(x + r + 1, y); ctx.lineTo(x, y + r + 1); ctx.lineTo(x - r - 1, y); ctx.closePath(); }
      else ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = c.scenario ? card : (lane[c.area] ?? fg);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = picked ? 2.5 : c.scenario ? 1.5 : 1;
      ctx.strokeStyle = picked ? fg : c.scenario ? (lane[c.area] ?? fg) : card;
      ctx.stroke();
      if (c.points.length > 1 && r >= 8) {
        ctx.font = font(10, 600);
        ctx.fillStyle = c.scenario ? fg : card;
        ctx.textAlign = "center";
        ctx.fillText(String(c.points.length), x, y + 3.5);
        ctx.textAlign = "left";
      }
      if (one && (picked || level === "rivit" || (level === "alateemat" && one.importance >= 5)))
        pending.push({ text: clip(one.title, 38), x: x + r + 4, y: y + 4, bold: picked });
    }
    ctx.font = font(11);
    for (const l of pending.sort((a, b) => Number(b.bold) - Number(a.bold))) {
      const tw = ctx.measureText(l.text).width;
      if (l.x + tw > w - 4 || l.y < AXIS + 12) continue;
      if (placed.some((p) => l.x < p.x + p.w + 6 && l.x + tw + 6 > p.x && Math.abs(l.y - p.y) < 13)) continue;
      placed.push({ x: l.x, y: l.y, w: tw });
      backed(l.text, l.x, l.y, fg);
    }

    // Nimet tason mukaan
    if (level === "rivit" && showSeries && rowPx >= 11) {
      ctx.font = font(10.5);
      for (const r of maasto.rows) {
        if (!r.series) continue;
        const y = Y(r.y);
        if (y < AXIS + 10 || y > h) continue;
        const text = clip(r.series.t, 58);
        const tw = ctx.measureText(text).width;
        const start = X(atlasX(r.from - 0.5)) - 6;
        if (start - tw >= 4) backed(text, Math.min(start, w - 56), y + 3.5, muted, "right");
        else backed(text, 6, y + 3.5, muted);
      }
    }
    if (level !== "alueet") {
      ctx.font = font(level === "rivit" ? 11 : 12, 600);
      for (const s of maasto.subs) {
        const top = Y(s.y0), bottom = Y(s.y1);
        if (bottom < AXIS + 16 || top > h || bottom - top < 13) continue;
        const y = level === "rivit" ? Math.min(Math.max(top - rowPx * 0.3 + 3, AXIS + 14), bottom - 4) : Math.min(h - 6, Math.max(AXIS + 14, (Math.max(top, AXIS) + Math.min(bottom, h)) / 2 + 4));
        backed(level === "rivit" ? s.label.toUpperCase() : s.label, 8, y, lane[s.area] ?? fg);
      }
    } else {
      ctx.font = font(13, 700);
      for (const a of maasto.areas) backed(a.label, 8, (Y(a.y0) + Y(a.y1)) / 2 + 4, lane[a.area] ?? fg);
    }

    // Aika-akseli pysyy ylälaidassa
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = card;
    ctx.fillRect(0, 0, w, AXIS);
    ctx.globalAlpha = 1;
    ctx.fillStyle = border;
    ctx.fillRect(0, AXIS, w, 1);
    const step = [1, 2, 5, 10, 20, 50].find((s) => s * yearPx >= 44) ?? 50;
    ctx.font = font(11);
    ctx.textAlign = "center";
    for (let year = Math.ceil(ATLAS_START / step) * step; year <= ATLAS_END; year += step) {
      const x = X(atlasX(year));
      if (x < 16 || x > w - 16) continue;
      ctx.fillStyle = year > HISTORY_END ? muted : fg;
      ctx.fillText(String(year), x, 15);
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = border;
      ctx.fillRect(Math.round(x), AXIS, 1, h - AXIS);
      ctx.globalAlpha = 1;
    }
    ctx.textAlign = "left";
  });

  const locate = (e: { clientX: number; clientY: number }): MaastoHover | null => {
    const el = canvasRef.current;
    if (!el || !size.w) return null;
    const r = el.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const year = Math.round(atlasYear((px - view.x) / (sx * view.k)));
    if (year < ATLAS_START || year > ATLAS_END) return null;
    let cluster: MaastoCluster | null = null, best = Infinity;
    for (const c of clusters) {
      const d = Math.hypot(X(c.x) - px, Y(c.y) - py);
      if (d <= radius(c, view.k) + 4 && d < best) { best = d; cluster = c; }
    }
    const row = rowAt(maasto, (py - view.y) / (sy * view.k));
    return { year, cluster, row: row && (row.series ? showSeries : showNodes) ? row : null };
  };

  return (
    <div className="relative overflow-hidden rounded-md border bg-card">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Yhteiskunnan maasto: vaakasuunnassa vuodet 1850–2050, pystysuunnassa aiherivit alueittain ja alateemoittain. Sama sisältö on lueteltu kartan alla."
        className="block aspect-[4/5] w-full cursor-grab touch-none active:cursor-grabbing sm:aspect-[5/3]"
        onPointerMove={(e) => {
          const next = locate(e);
          setHover((cur) => (cur?.year === next?.year && cur?.row?.index === next?.row?.index && cur?.cluster?.id === next?.cluster?.id ? cur : next));
        }}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => {
          const hit = locate(e);
          if (!hit) return;
          const one = hit.cluster?.points.length === 1 ? hit.cluster.points[0] : undefined;
          if (one) onPickNode(one.node.id);
          else if (hit.cluster) onPickCluster(hit.cluster);
          else if (hit.row?.series) onPickRow(hit.row.index);
        }}
      />
      <div className="absolute right-2 top-8 flex flex-col gap-1">
        <Button variant="outline" size="icon" aria-label="Lähennä" title="Lähennä" onClick={() => moveTo(Math.min(MAX_K, view.k * 2), centerX(), centerY())}><Plus /></Button>
        <Button variant="outline" size="icon" aria-label="Loitonna" title="Loitonna" onClick={() => moveTo(Math.max(1, view.k / 2), centerX(), centerY())}><Minus /></Button>
        <Button variant="outline" size="icon" aria-label="Koko kartta" title="Koko kartta" onClick={() => moveTo(1, MAASTO_W / 2, MAASTO_H / 2)}><Maximize /></Button>
      </div>
    </div>
  );
}
