// Aikamaaston piirtopinta. Laskenta on puhtaana funktiona src/lib/aikamaasto.ts; säännöt docs/aikamaasto.md.
// Canvas ja d3-zoom: vaakasuunta on aika (d3-zoom), pystysuunta käsitellään itse (Vaihto + rulla, pystyakselin päällä rullaus tai veto).
import { select } from "d3-selection";
import { zoom, zoomIdentity, type ZoomTransform } from "d3-zoom";
import { scaleLinear, scaleSymlog } from "d3-scale";
import { interpolateRgb } from "d3-interpolate";
import { END, FLAG, HISTORY_END, START, bandShade, layoutRows, levelOfRowPx, type Layout, type AikaNode, type AikaPoint, type Aikamaasto, type Band, type YearCell } from "@/lib/aikamaasto";

export const AREA_COL = ["#3a78c4", "#c98a2a", "#c0487e", "#4a4c6e", "#3f8f5f"];
/** Suunnan värit ovat arvoneutraaleja: nousu ei ole hyvä eikä lasku huono. */
export const BASE = "#efe9de", DOWN = "#b35a1f", UP = "#2f5f8a";
const COL = AREA_COL;
const PAPER = "#fffdf8", INK = "#17323a", MUTED = "#56666b", RULE = "#ddd6ca";
const toDown = interpolateRgb(BASE, DOWN), toUp = interpolateRgb(BASE, UP);

/** Kiinnittää kartan juureen, jonka sisällä ovat elementit #am-cv, #am-info, #am-readout, #am-mode ja painikkeet. Palauttaa siivousfunktion. */
export function mountAikamaasto(root: HTMLElement, A: Aikamaasto): () => void {
const $ = (id: string) => root.querySelector<HTMLElement>(`#am-${id}`)!;
const ac = new AbortController(), signal = ac.signal;
const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, f: (e: HTMLElementEventMap[K]) => void, opts: AddEventListenerOptions = {}) => el.addEventListener(type, f, { signal, ...opts });
const { perYear, flagged, bySeries } = A;
// Asettelu lasketaan näkyvän aikavälin mukaan: tilastot, joilla ei ole havaintoja näkyvissä, eivät saa riviä.
let L: Layout = layoutRows(A), layoutKey = "";
function relayout(xa: number, xb: number) {
  const a = Math.floor(Math.max(START, xa)), b = Math.ceil(Math.min(END, xb)), key = `${a}-${b}-${[...hidden].join(",")}`;
  if (key === layoutKey) return;
  const before = L.totalU; layoutKey = key; L = layoutRows(A, a, b, hidden);
  if (before !== L.totalU && Ty.k > 1) setTyQuiet(Ty.k, Ty.t);
}
let yMode: "alueet" | "poikkeama" = "alueet";
const W = 1200, H = 720;
const mg = { l: 56, r: 16 };
const AXIS_Y = 22, STRIP = { t: 30, h: 66 }, SHARE = { t: 104, h: 46 }, PLOT = { t: 162, b: H - 30 };

const X0 = scaleLinear([START, END], [mg.l, W - mg.r]);
const Y0 = scaleSymlog([-30, 30], [PLOT.b, PLOT.t]).constant(1);

const canvas = $("cv") as HTMLCanvasElement;
const info = $("info")!;
const readout = $("readout")!;
const modeEl = $("mode")!;
const dpr = window.devicePixelRatio || 1;
canvas.width = W * dpr; canvas.height = H * dpr;
const c = canvas.getContext("2d")!;
c.scale(dpr, dpr);

const hidden = new Set<number>();
let T: ZoomTransform = zoomIdentity, mode: "bins" | "points" = "bins";
let selected: AikaPoint | null = null, selectedNode: AikaNode | null = null;
let hoverYear: number | null = null;

const xs = () => T.rescaleX(X0);
// Pystysuunnan lähennys on erillinen: Vaihto + rulla, rulla pystyakselin päällä tai ↕-painikkeet.
// Näin aikaa voi lähentää ilman, että ääripäät katoavat, ja tavallisten vuosien tiheää keskikaistaa voi silti tutkia.
let Ty = { k: 1, t: 0 };
const ys = () => Y0.copy().range([PLOT.b * Ty.k + Ty.t, PLOT.t * Ty.k + Ty.t]);
function setTyQuiet(k: number, t: number) {
  k = Math.max(1, Math.min(40, k));
  Ty = { k, t: Math.min(PLOT.t * (1 - k), Math.max(PLOT.b * (1 - k), t)) };
}
function setTy(k: number, t: number) { setTyQuiet(k, t); render(); }
/** Lähennä pystysuunnassa kertoimella f niin, että osoittimen kohta pysyy paikallaan. */
function zoomY(f: number, at = (PLOT.t + PLOT.b) / 2) {
  const k = Math.max(1, Math.min(40, Ty.k * f));
  const base = (at - Ty.t) / Ty.k; // kohta alkuperäisellä asteikolla
  setTy(k, at - base * k);
}
const visibleNodes = () => A.nodes.filter((n) => !hidden.has(n.a));

function render() {
  const x = xs(), y = ys();
  const [xa, xb] = x.domain() as [number, number];
  const yb = y.invert(PLOT.b), ya = y.invert(PLOT.t);
  c.clearRect(0, 0, W, H);
  c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
  c.font = "11px 'Source Sans 3', system-ui, sans-serif";

  // Tulevaisuus harmaaksi
  const fx = Math.max(mg.l, x(HISTORY_END + 0.5));
  if (fx < W - mg.r) {
    c.fillStyle = "rgba(86,102,107,0.08)"; c.fillRect(fx, STRIP.t, W - mg.r - fx, PLOT.b - STRIP.t);
    c.strokeStyle = MUTED; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(fx, STRIP.t); c.lineTo(fx, PLOT.b); c.stroke(); c.setLineDash([]);
    if (W - mg.r - fx > 140) { c.fillStyle = MUTED; c.textAlign = "left"; c.fillText("ei mittauksia – vain skenaariot", fx + 8, PLOT.t + 16); }
  }

  // Vuosiruudukko ja akseli
  const ticks = x.ticks(Math.min(12, Math.max(4, Math.round((xb - xa) / 2)))).filter((t) => Number.isInteger(t) && t >= START && t <= END);
  c.textAlign = "center";
  for (const t of ticks) {
    const px = x(t); if (px < mg.l || px > W - mg.r) continue;
    c.fillStyle = RULE; c.fillRect(Math.round(px), STRIP.t, 1, PLOT.b - STRIP.t);
    c.fillStyle = t > HISTORY_END ? MUTED : INK; c.fillText(String(t), px, AXIS_Y - 6);
  }

  // 1) Ilmiöt, päätökset ja skenaariot omalla kaistallaan
  c.save(); c.beginPath(); c.rect(mg.l, STRIP.t, W - mg.l - mg.r, STRIP.h); c.clip();
  const lanesH = STRIP.h / 5;
  const placed: { x0: number; x1: number; row: number }[] = [];
  for (const n of visibleNodes().sort((a, b) => b.i - a.i)) {
    const px = x(n.y), py = STRIP.t + lanesH * (n.a + 0.5), r = 2.5 + n.i * 0.45;
    if (px < mg.l - 10 || px > W - mg.r + 10) continue;
    c.globalAlpha = 0.9; c.fillStyle = n.k === 2 ? PAPER : COL[n.a]!; c.strokeStyle = n.k === 2 ? COL[n.a]! : PAPER;
    c.beginPath();
    if (n.k === 1) { c.moveTo(px, py - r - 1); c.lineTo(px + r + 1, py); c.lineTo(px, py + r + 1); c.lineTo(px - r - 1, py); c.closePath(); }
    else c.arc(px, py, r, 0, Math.PI * 2);
    c.fill(); c.lineWidth = n === selectedNode ? 2.5 : 1; if (n === selectedNode) c.strokeStyle = INK; c.stroke();
    // nimet kun on tilaa
    if ((xb - xa < 45 && n.i >= 4) || (xb - xa < 18) || n === selectedNode) {
      c.font = "10.5px 'Source Sans 3', system-ui, sans-serif";
      const text = n.t.length > 34 ? n.t.slice(0, 33) + "…" : n.t, tw = c.measureText(text).width;
      const x0 = px + r + 3, row = n.a;
      if (!placed.some((p) => p.row === row && x0 < p.x1 + 6 && x0 + tw > p.x0)) {
        placed.push({ x0, x1: x0 + tw, row });
        c.globalAlpha = 1; c.fillStyle = INK; c.textAlign = "left"; c.fillText(text, x0, py + 3.5);
      }
    }
  }
  c.restore(); c.globalAlpha = 1;
  c.fillStyle = MUTED; c.textAlign = "right"; c.font = "10px 'Source Sans 3', system-ui, sans-serif";
  c.fillText("ilmiöt", mg.l - 6, STRIP.t + 12);

  // 2) Osuuspalkki: kuinka suuri osa vuoden havainnoista poikkesi
  c.save(); c.beginPath(); c.rect(mg.l, SHARE.t, W - mg.l - mg.r, SHARE.h); c.clip();
  const bw = Math.max(1, x(1) - x(0)) * 0.86;
  for (const [yr, n] of perYear) {
    if (n < 10) continue;
    const share = (flagged.get(yr) ?? 0) / n;
    const h = Math.min(1, share / 0.5) * SHARE.h;
    c.fillStyle = share >= 0.25 ? INK : "rgba(23,50,58,0.38)";
    c.fillRect(x(yr) - bw / 2, SHARE.t + SHARE.h - h, bw, h);
  }
  c.restore();
  c.fillStyle = MUTED; c.textAlign = "right";
  c.fillText("osuus", mg.l - 6, SHARE.t + 12); c.fillText("poikk.", mg.l - 6, SHARE.t + 24);
  c.fillStyle = RULE; c.fillRect(mg.l, SHARE.t + SHARE.h - 0.5 * SHARE.h, W - mg.l - mg.r, 1);
  c.fillStyle = MUTED; c.textAlign = "left"; c.fillText("25 %", mg.l + 2, SHARE.t + SHARE.h * 0.5 - 3);

  if (yMode === "alueet") { renderAreas(x, xa, xb); return; }
  // 3) Pistepilvi
  c.save(); c.beginPath(); c.rect(mg.l, PLOT.t, W - mg.l - mg.r, PLOT.b - PLOT.t); c.clip();
  const vis = A.points.filter((p) => !hidden.has(A.series[p.s]!.a) && p.year >= xa - 1 && p.year <= xb + 1 && clampZ(p.z) >= yb && clampZ(p.z) <= ya);
  mode = vis.length > 4000 ? "bins" : "points";
  if (mode === "bins") {
    const s = 10;
    const bins = new Map<number, Map<number, number>>();
    for (const p of vis) {
      const i = Math.floor(x(p.year) / s), j = Math.floor(y(clampZ(p.z)) / s);
      const col = bins.get(i) ?? new Map<number, number>(); bins.set(i, col);
      col.set(j, (col.get(j) ?? 0) + 1 / perYear.get(p.year)!);
    }
    const all: number[] = []; for (const col of bins.values()) for (const v of col.values()) all.push(v);
    all.sort((a, b) => a - b);
    const top = all[Math.floor(all.length * 0.98)] ?? 1;
    const ramp = interpolateRgb("#e9e2d4", INK);
    for (const [i, col] of bins) for (const [j, v] of col) {
      c.fillStyle = ramp(Math.sqrt(Math.min(1, v / top)));
      c.fillRect(i * s, j * s, s - 0.5, s - 0.5);
    }
  } else {
    for (const p of vis) {
      const qx = px(p), py = y(clampZ(p.z));
      c.globalAlpha = p.f >= 2 ? 0.9 : 0.35;
      c.fillStyle = COL[A.series[p.s]!.a]!;
      c.beginPath(); c.arc(qx, py, p.f >= 2 ? 3 : 2.2, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    if (selected) {
      // valitun sarjan koko kulku ohuena viivana
      const line = A.points.filter((p) => p.s === selected!.s).sort((a, b) => a.year - b.year);
      c.strokeStyle = INK; c.globalAlpha = 0.5; c.lineWidth = 1; c.beginPath();
      line.forEach((p, i) => (i ? c.lineTo(px(p), y(clampZ(p.z))) : c.moveTo(px(p), y(clampZ(p.z))))); c.stroke();
      c.globalAlpha = 1; c.strokeStyle = "crimson"; c.lineWidth = 2;
      c.beginPath(); c.arc(px(selected), y(clampZ(selected.z)), 6, 0, Math.PI * 2); c.stroke();
    }
  }
  c.restore();

  // y-akseli
  c.textAlign = "right"; c.font = "11px 'Source Sans 3', system-ui, sans-serif";
  let lastTick = -Infinity;
  for (const v of [30, 20, 10, 7, 5, 4, 3, 2, 1.5, 1, 0.75, 0.5, 0.25, 0, -0.25, -0.5, -0.75, -1, -1.5, -2, -3, -4, -5, -7, -10, -20, -30]) {
    const py = y(v); if (py < PLOT.t + 4 || py > PLOT.b - 2 || py - lastTick < 18) continue;
    lastTick = py;
    c.fillStyle = v === 0 ? "rgba(23,50,58,0.35)" : "rgba(221,214,202,0.7)"; c.fillRect(mg.l, Math.round(py), W - mg.l - mg.r, 1);
    c.fillStyle = MUTED; c.fillText(v > 0 ? `+${String(v).replace('.', ',')}` : String(v).replace('.', ','), mg.l - 6, py + 4);
  }
  c.save(); c.translate(14, (PLOT.t + PLOT.b) / 2); c.rotate(-Math.PI / 2); c.textAlign = "center"; c.fillStyle = MUTED;
  c.fillText("vuosimuutos sarjan tavalliseen vaihteluun nähden", 0, 0); c.restore();
  if (Ty.k > 1.01) {
    // pienoispalkki: mikä osa koko pystyakselista on näkyvissä
    const a = (PLOT.t - Ty.t) / Ty.k, b = (PLOT.b - Ty.t) / Ty.k;
    c.fillStyle = RULE; c.fillRect(W - mg.r + 6, PLOT.t, 4, PLOT.b - PLOT.t);
    c.fillStyle = INK; c.fillRect(W - mg.r + 6, a, 4, Math.max(3, b - a));
    c.fillStyle = MUTED; c.textAlign = "right"; c.fillText(`pystysuunta ×${Ty.k.toFixed(1).replace(".", ",")}`, W - mg.r - 6, PLOT.t + 12);
  }
  c.fillStyle = MUTED; c.textAlign = "left";
  c.fillText("kasvu tavallista nopeampi ↑", mg.l + 6, PLOT.t + 12);
  c.fillText("lasku tavallista jyrkempi ↓", mg.l + 6, PLOT.b - 6);

  // osoitinviiva
  if (hoverYear !== null) { c.fillStyle = "rgba(23,50,58,0.3)"; c.fillRect(Math.round(x(hoverYear)), STRIP.t, 1, PLOT.b - STRIP.t); }

  modeEl.textContent = `${vis.length.toLocaleString("fi-FI")} havaintoa näkyvissä · ${mode === "bins" ? "tiheysruudut – lähennä nähdäksesi yksittäiset tilastot" : "yksittäiset tilastot – napsauta pistettä"}`;
}
// Maailman pystyyksikkö → näyttö (sama Ty-lähennys kuin poikkeamatilassa)
const baseY = (u: number) => PLOT.t + 6 + (u / L.totalU) * (PLOT.b - PLOT.t - 12);
const screenY = (u: number) => baseY(u) * Ty.k + Ty.t;
const worldU = (py: number) => (((py - Ty.t) / Ty.k - PLOT.t - 6) / (PLOT.b - PLOT.t - 12)) * L.totalU;
const rowPx = () => ((PLOT.b - PLOT.t - 12) / L.totalU) * Ty.k;
type Level = ReturnType<typeof levelOfRowPx>;
const levelNow = (): Level => levelOfRowPx(rowPx());
let selRow: number | null = null;

function bandColor(e: YearCell) {
  const s = bandShade(e);
  return s ? (s.down ? toDown(s.t) : toUp(s.t)) : BASE;
}
function cellColor(p: AikaPoint) {
  const t = Math.min(1, Math.abs(p.z) / 4);
  if (t < 0.25 && p.f < 2) return BASE;
  return p.z < 0 ? toDown(Math.sqrt(t)) : toUp(Math.sqrt(t));
}
function backed(text: string, x0: number, y0: number, color: string, font: string) {
  c.font = font; const tw = c.measureText(text).width;
  c.globalAlpha = 0.88; c.fillStyle = PAPER; c.fillRect(x0 - 3, y0 - 11, tw + 6, 15);
  c.globalAlpha = 1; c.fillStyle = color; c.textAlign = "left"; c.fillText(text, x0, y0);
}

function renderAreas(x: ReturnType<typeof xs>, xa: number, xb: number) {
  relayout(xa, xb);
  const level = levelNow();
  const y0v = Math.floor(Math.max(START, xa)) - 1, y1v = Math.ceil(Math.min(END, xb)) + 1;
  const cellW = (yr: number) => [x(yr - 0.5), Math.max(1, x(yr + 0.5) - x(yr - 0.5) - (x(1) - x(0) > 6 ? 1 : 0))] as const;
  c.save(); c.beginPath(); c.rect(mg.l, PLOT.t, W - mg.l - mg.r, PLOT.b - PLOT.t); c.clip();
  let cells = 0;
  if (level !== "tilastot") {
    const bands = level === "alueet" ? L.areaBands : L.subBands;
    for (const b of bands) {
      if (hidden.has(b.area)) continue;
      const top = screenY(b.y0), bot = screenY(b.y1);
      if (bot < PLOT.t || top > PLOT.b) continue;
      for (let yr = y0v; yr <= y1v; yr++) {
        const e = b.years.get(yr); if (!e || e.n < 2) continue;
        const [cx, cw] = cellW(yr);
        c.fillStyle = bandColor(e); c.fillRect(cx, top, cw, Math.max(1, bot - top - 1)); cells++;
      }
    }
  } else {
    A.series.forEach((s, i) => {
      if (hidden.has(s.a) || !(L.rowU[i]! >= 0)) return;
      const cy = screenY(L.rowU[i]!), h = rowPx();
      if (cy + h < PLOT.t || cy - h > PLOT.b) return;
      for (let yr = y0v; yr <= y1v; yr++) {
        const p = bySeries[i]!.get(yr); if (!p) continue;
        const [cx, cw] = cellW(yr);
        c.fillStyle = cellColor(p); c.fillRect(cx, cy - h / 2 + 0.5, cw, Math.max(1, h - 1)); cells++;
        if (p.f >= 2 && h >= 10 && cw >= 8) { c.fillStyle = INK; c.beginPath(); c.arc(cx + cw / 2, cy, 1.8, 0, Math.PI * 2); c.fill(); }
      }
    });
    if (selRow !== null && L.rowU[selRow]! >= 0) { const cy = screenY(L.rowU[selRow]!), h = rowPx(); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(mg.l, cy - h / 2, W - mg.l - mg.r, h); }
  }
  // Alateemojen rajat ja nimet
  if (level !== "alueet") {
    c.fillStyle = RULE;
    for (const b of L.subBands) { const yy = screenY(b.y0) - rowPx() * 0.4; if (yy > PLOT.t && yy < PLOT.b) c.fillRect(mg.l, Math.round(yy), W - mg.l - mg.r, 1); }
  }
  if (level === "tilastot" && rowPx() >= 11) {
    A.series.forEach((s, i) => {
      if (hidden.has(s.a) || !(L.rowU[i]! >= 0)) return;
      const cy = screenY(L.rowU[i]!); if (cy < PLOT.t + 8 || cy > PLOT.b - 2) return;
      backed(s.n.length > 80 ? s.n.slice(0, 79) + "…" : s.n, mg.l + 8, cy + 4, MUTED, "10.5px 'Source Sans 3', system-ui, sans-serif");
    });
  }
  const labelBands = level === "alueet" ? L.areaBands : L.subBands;
  for (const b of labelBands) {
    if (hidden.has(b.area)) continue;
    const top = Math.max(PLOT.t, screenY(b.y0)), bot = Math.min(PLOT.b, screenY(b.y1));
    if (bot - top < 12) continue;
    const yy = level === "tilastot" ? Math.min(bot - 4, Math.max(top + 12, screenY(b.y0) - rowPx() * 0.4 + 12)) : (top + bot) / 2 + 4;
    backed(level === "tilastot" ? b.label.toUpperCase() : b.label, level === "tilastot" ? W - mg.r - 8 - c.measureText(b.label.toUpperCase()).width - 20 : mg.l + 8, yy, COL[b.area]!,
      `${level === "alueet" ? 700 : 600} ${level === "alueet" ? 13 : 12}px 'Source Sans 3', system-ui, sans-serif`);
  }
  c.restore();
  // Alueiden värinauha vasemmassa reunassa
  for (const b of L.areaBands) {
    const top = Math.max(PLOT.t, screenY(b.y0)), bot = Math.min(PLOT.b, screenY(b.y1));
    if (bot > top) { c.fillStyle = hidden.has(b.area) ? RULE : COL[b.area]!; c.fillRect(mg.l - 10, top, 5, bot - top); }
  }
  c.save(); c.translate(14, (PLOT.t + PLOT.b) / 2); c.rotate(-Math.PI / 2); c.textAlign = "center"; c.fillStyle = MUTED;
  c.font = "11px 'Source Sans 3', system-ui, sans-serif"; c.fillText("elämänalueet › alateemat › tilastot", 0, 0); c.restore();
  if (Ty.k > 1.01) {
    const a = (PLOT.t - Ty.t) / Ty.k, b = (PLOT.b - Ty.t) / Ty.k;
    c.fillStyle = RULE; c.fillRect(W - mg.r + 6, PLOT.t, 4, PLOT.b - PLOT.t);
    c.fillStyle = INK; c.fillRect(W - mg.r + 6, a, 4, Math.max(3, b - a));
  }
  if (hoverYear !== null) { c.fillStyle = "rgba(23,50,58,0.3)"; c.fillRect(Math.round(x(hoverYear)), STRIP.t, 1, PLOT.b - STRIP.t); }
  const names = { alueet: "elämänalueet – lähennä pystysuunnassa nähdäksesi alateemat", alateemat: "alateemat – lähennä lisää nähdäksesi yksittäiset tilastot", tilastot: "yksittäiset tilastot – napsauta ruutua" };
  modeEl.textContent = `${cells.toLocaleString("fi-FI")} ruutua näkyvissä · ${names[level]}`;
}

/** Mikä alue, alateema tai tilasto on osoittimen korkeudella. */
function bandAt(py: number) {
  if (py < PLOT.t || py > PLOT.b) return null;
  const u = worldU(py), level = levelNow();
  if (level === "tilastot") {
    const i = L.rowU.findIndex((r) => Math.abs(r - u) <= 0.5);
    return i >= 0 && !hidden.has(A.series[i]!.a) ? { level, row: i, band: L.subBands.find((b) => b.series.includes(i))! } : null;
  }
  const band = (level === "alueet" ? L.areaBands : L.subBands).find((b) => u >= b.y0 - 0.4 && u <= b.y1 + 0.4 && !hidden.has(b.area));
  return band ? { level, row: null as number | null, band } : null;
}
function fitBand(b: Band) {
  const k = Math.max(1, Math.min(40, ((PLOT.b - PLOT.t) * 0.85) / (baseY(b.y1) - baseY(b.y0))));
  setTy(k, (PLOT.t + PLOT.b) / 2 - ((baseY(b.y0) + baseY(b.y1)) / 2) * k);
}

const clampZ = (z: number) => Math.max(-30, Math.min(30, z));
// Kun vuosi on leveä, saman vuoden pisteet levitetään vuoden sisälle (sama tilasto aina samaan kohtaan)
function px(p: AikaPoint) {
  const x = xs(), yearPx = x(1) - x(0);
  const spread = yearPx > 8 ? yearPx * 0.7 : 0;
  return x(p.year) + ((p.s * 0.6180339) % 1 - 0.5) * spread;
}

function toCanvas(e: MouseEvent) {
  const r = canvas.getBoundingClientRect(), k = W / r.width;
  return { px: (e.clientX - r.left) * k, py: (e.clientY - r.top) * k };
}
function nearestNode(px: number, py: number) {
  if (py < STRIP.t || py > STRIP.t + STRIP.h) return null;
  const x = xs(); let best = null, bd = 9;
  for (const n of visibleNodes()) { const d = Math.hypot(x(n.y) - px, STRIP.t + (STRIP.h / 5) * (n.a + 0.5) - py); if (d < bd) { bd = d; best = n; } }
  return best;
}
function nearestPoint(mx: number, my: number) {
  if (mode !== "points" || my < PLOT.t) return null;
  const y = ys(); let best: AikaPoint | null = null, bd = 8;
  for (const p of A.points) {
    if (hidden.has(A.series[p.s]!.a)) continue;
    const d = Math.hypot(px(p) - mx, y(clampZ(p.z)) - my); if (d < bd) { bd = d; best = p; }
  }
  return best;
}
const fmt = (n: number) => n.toLocaleString("fi-FI", { maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0 });
const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);

on(canvas, "mousemove", (e) => {
  const { px, py } = toCanvas(e);
  const yr = Math.round(xs().invert(px));
  hoverYear = yr >= START && yr <= END && px >= mg.l ? yr : null;
  const n = nearestNode(px, py), p = n || yMode === "alueet" ? null : nearestPoint(px, py);
  const hb = !n && yMode === "alueet" && hoverYear !== null ? bandAt(py) : null;
  if (n) readout.textContent = `${n.y} · ${A.lanes[n.a]} · ${n.t}`;
  else if (hb && hb.row !== null) {
    const s = A.series[hb.row]!, q = bySeries[hb.row]!.get(hoverYear!);
    readout.textContent = `${hoverYear} · ${s.n} · ${q ? `${FLAG[q.f]}, muutos ${q.z >= 0 ? "+" : ""}${fmt(q.z)}` : "ei havaintoa"}`;
  } else if (hb) {
    const e = hb.band.years.get(hoverYear!);
    readout.textContent = e ? `${hoverYear} · ${hb.band.label}: ${e.n} tilastossa havainto, ${e.fl} poikkesi (${Math.round((100 * e.fl) / e.n)} %) – ${e.dn} laskua, ${e.fl - e.dn} nousua` : `${hoverYear} · ${hb.band.label}: ei havaintoja`;
  }
  else if (p) { const s = A.series[p.s]!; readout.textContent = `${p.year} · ${s.n} · ${FLAG[p.f]}`; }
  else if (hoverYear !== null) {
    const tot = perYear.get(hoverYear) ?? 0, fl = flagged.get(hoverYear) ?? 0;
    readout.textContent = tot ? `${hoverYear}: ${tot} tilastossa havainto, ${fl} poikkesi tavallisesta (${Math.round((100 * fl) / tot)} %)` : `${hoverYear}: ei mittauksia`;
  } else readout.textContent = "";
  render();
});
on(canvas, "mouseleave", () => { hoverYear = null; readout.textContent = ""; render(); });
on(canvas, "click", (e) => {
  const { px, py } = toCanvas(e);
  const n = nearestNode(px, py);
  if (n) {
    selectedNode = n; selected = null;
    info.innerHTML = `<b>${esc(n.t)}</b><br>${n.y} · ${esc(A.lanes[n.a]!)} · ${["ilmiö", "päätös tai instituutio", "skenaario"][n.k]}`;
    render(); return;
  }
  if (yMode === "alueet" && py >= PLOT.t) {
    const hb = bandAt(py);
    if (!hb) return;
    if (hb.row === null) { fitBand(hb.band); info.textContent = `${hb.band.label}: lähennetty. Lähennä lisää, niin ruudut hajoavat yksittäisiksi tilastoiksi.`; return; }
    const yr = Math.round(xs().invert(px)), q = bySeries[hb.row]!.get(yr), s = A.series[hb.row]!;
    selRow = hb.row;
    info.innerHTML = `<b>${esc(s.n)}</b><br>${esc(A.lanes[s.a]!)} › ${esc(s.s)}${s.n !== s.t ? `<br><span class="muted">Lähteen nimi: ${esc(s.t)}</span>` : ""}<br>` + (q
      ? `${yr}: ${q.v == null ? "arvo puuttuu" : `${fmt(q.v)} ${esc(s.u)}`} · ${FLAG[q.f]} · muutos ${q.z >= 0 ? "+" : ""}${fmt(q.z)} kertaa sarjan tavallinen vaihtelu`
      : `${yr}: ei havaintoa`);
    render(); return;
  }
  if (mode === "bins" && py >= PLOT.t) { info.textContent = "Lähennä, niin ruudut hajoavat yksittäisiksi tilastoiksi."; return; }
  const p = nearestPoint(px, py);
  selected = p; selectedNode = null;
  if (p) {
    const s = A.series[p.s]!;
    info.innerHTML = `<b>${esc(s.n)}</b><br>${esc(A.lanes[s.a]!)} › ${esc(s.s)}${s.n !== s.t ? `<br><span class="muted">Lähteen nimi: ${esc(s.t)}</span>` : ""}<br>` +
      `${p.year}: ${p.v == null ? "arvo puuttuu" : `${fmt(p.v)} ${esc(s.u)}`} · ${FLAG[p.f]} · ` +
      `muutos ${p.z >= 0 ? "+" : ""}${fmt(p.z)} kertaa sarjan tavallinen vaihtelu<br>` +
      `<span class="muted">Ohut viiva näyttää saman tilaston muut vuodet.</span>`;
  } else info.textContent = "Ei tilastoa napsautuksen kohdalla.";
  render();
});

const z = zoom<HTMLCanvasElement, unknown>()
  .scaleExtent([1, 80])
  .extent([[0, 0], [W, H]])
  .translateExtent([[0, 0], [W, H]])
  .on("zoom", (e) => { T = e.transform; render(); });
// Pystysiirto ei tee mitään, joten pidetään y-siirto nollassa
z.constrain((t) => {
  const k = t.k, x = Math.min(0, Math.max(t.x, W - W * k));
  return zoomIdentity.translate(x, 0).scale(k);
});
const overYAxis = (e: MouseEvent) => { const { px, py } = toCanvas(e); return px < mg.l && py >= PLOT.t && py <= PLOT.b; };
// d3-zoom hoitaa ajan; pystysuunta käsitellään itse
z.filter((e: MouseEvent & WheelEvent) => {
  if (e.type === "wheel") return !e.shiftKey && !overYAxis(e);
  if (e.type === "mousedown") return !overYAxis(e) && !e.button;
  return !e.ctrlKey && !e.button;
});
on(canvas, "wheel", (e) => {
  if (!e.shiftKey && !overYAxis(e)) return;
  e.preventDefault();
  const d = e.deltaY || e.deltaX;
  const { py } = toCanvas(e);
  zoomY(Math.pow(2, -d * 0.003), Math.max(PLOT.t, Math.min(PLOT.b, py)));
}, { passive: false, signal });
let dragY: number | null = null;
on(canvas, "pointerdown", (e) => { if (overYAxis(e)) { dragY = toCanvas(e).py; canvas.setPointerCapture(e.pointerId); } });
on(canvas, "pointermove", (e) => {
  canvas.style.cursor = dragY !== null || overYAxis(e) ? "ns-resize" : "";
  if (dragY === null) return;
  const { py } = toCanvas(e); setTy(Ty.k, Ty.t + (py - dragY)); dragY = py;
});
on(canvas, "pointerup", () => { dragY = null; });
const sel = select(canvas).call(z);
const btn = (id: string, f: () => void) => $(id).addEventListener("click", f, { signal });
btn("in", () => z.scaleBy(sel, 2));
btn("out", () => z.scaleBy(sel, 0.5));
btn("reset", () => { Ty = { k: 1, t: 0 }; selRow = null; z.transform(sel, zoomIdentity); });
const setMode = (m: typeof yMode) => {
  yMode = m; Ty = { k: 1, t: 0 }; selRow = null; selected = null;
  $("m-alueet")!.classList.toggle("on", m === "alueet");
  $("m-poikkeama")!.classList.toggle("on", m === "poikkeama");
  $("ymid")!.style.display = m === "alueet" ? "none" : "";
  $("key-alueet")!.style.display = m === "alueet" ? "" : "none";
  $("key-poikkeama")!.style.display = m === "alueet" ? "none" : "";
  render();
};
btn("m-alueet", () => setMode("alueet"));
btn("m-poikkeama", () => setMode("poikkeama"));
btn("yin", () => zoomY(2));
btn("yout", () => zoomY(0.5));
btn("ymid", () => setTy(6, (PLOT.t + PLOT.b) / 2 - Y0(0) * 6));
// Pikalinkit tunnettuihin jaksoihin
root.querySelectorAll<HTMLButtonElement>("[data-span]").forEach((b) => b.addEventListener("click", () => {
  const [a, bb] = b.dataset["span"]!.split("-").map(Number) as [number, number];
  const k = Math.min(80, (W - mg.l - mg.r) / (X0(bb) - X0(a)));
  const cx = (X0(a) + X0(bb)) / 2;
  z.transform(sel, zoomIdentity.translate(W / 2 - cx * k, 0).scale(k));
}, { signal }));
// Alueiden suodatin
const legend = $("legend")!;
A.lanes.forEach((l, i) => {
  const b = document.createElement("button"); b.className = "chip"; b.innerHTML = `<i style="background:${COL[i]}"></i>${esc(l)}`;
  b.addEventListener("click", () => { hidden.has(i) ? hidden.delete(i) : hidden.add(i); b.classList.toggle("off", hidden.has(i)); render(); }, { signal });
  legend.appendChild(b);
});
$("counts")!.textContent =
  `${A.series.length} tilastoa · ${A.points.length.toLocaleString("fi-FI")} vuosihavaintoa · ${A.nodes.length} ilmiötä, päätöstä ja skenaariota`;
setMode("alueet");
return () => { ac.abort(); sel.on(".zoom", null); legend.replaceChildren(); };
}
