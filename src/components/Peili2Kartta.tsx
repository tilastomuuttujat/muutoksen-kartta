import { useEffect, useMemo, useRef, useState } from "react";
import type { Maa } from "@/lib/pohjoismaat-macro";
import { LOPPU, eroLuku, eroYksikko, rivi, type Lohko, type Solu, type Sarja } from "@/lib/peili2";

// Säännöt: docs/pohjoismainen-peili-2.md. Värit ovat arvottamattomat: sininen ylempänä, oranssi alempana.
export const YLA = "oklch(0.5 0.13 250)";
export const ALA = "oklch(0.62 0.16 48)";
export const VALI = "oklch(0.55 0 0)";
export const soluVari = (c: { ulkona: number; k: number }) =>
  c.ulkona === 0
    ? { fill: VALI, alpha: 0.13 }
    : { fill: c.ulkona > 0 ? YLA : ALA, alpha: 0.3 + 0.7 * Math.abs(c.k) };

export const fi = (x: number, d = 1) =>
  (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x)
    .toLocaleString("fi-FI", { minimumFractionDigits: 0, maximumFractionDigits: d })
    .replace("-", "−");
export const sg = (x: number, d = 1) => (x > 0 && fi(x, d) !== "0" ? "+" : "") + fi(x, d);

export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

type Paikka = { s: Sarja; kaanteinen: boolean; y: number; solut: Map<number, Solu> };
const OTS = 26;
const AKSELI = 20;

export function Peili2Kartta({
  lohkot,
  maat,
  alku,
  valittu,
  onValitse,
}: {
  lohkot: Lohko[];
  maat: Maa[];
  alku: number;
  valittu: string;
  onValitse: (id: string) => void;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [vihje, setVihje] = useState<{ x: number; y: number; p: Paikka; vuosi: number } | null>(null);
  const gutter = width >= 640 ? 250 : 0;
  const rh = gutter ? 14 : 8;
  const n = LOPPU - alku + 1;
  const cw = width ? (width - gutter) / n : 0;

  const { paikat, otsikot, height } = useMemo(() => {
    const paikat: Paikka[] = [];
    const otsikot: { y: number; teksti: string }[] = [];
    let y = AKSELI;
    for (const l of lohkot) {
      otsikot.push({ y, teksti: `${l.otsikko} · ${l.sarjat.length}` });
      y += OTS;
      for (const x of l.sarjat) {
        paikat.push({
          s: x.s,
          kaanteinen: x.kaanteinen,
          y,
          solut: new Map(rivi(x.s, maat).solut.map((c) => [c.vuosi, c])),
        });
        y += rh;
      }
    }
    return { paikat, otsikot, height: y + 4 };
  }, [lohkot, maat, rh]);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !width) return;
    const dpr = window.devicePixelRatio || 1;
    el.width = Math.round(width * dpr);
    el.height = Math.round(height * dpr);
    const g = el.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, height);
    const css = getComputedStyle(document.documentElement);
    const fg = css.getPropertyValue("--foreground").trim() || "#222";
    const muted = css.getPropertyValue("--muted-foreground").trim() || "#777";
    g.textBaseline = "middle";
    const step = n > 120 ? 25 : n > 50 ? 10 : 5;
    g.font = "11px ui-sans-serif, system-ui, sans-serif";
    g.fillStyle = muted;
    for (let v = Math.ceil(alku / step) * step; v <= LOPPU; v += step) {
      g.textAlign = v > LOPPU - step / 2 ? "right" : "center";
      g.fillText(String(v), Math.max(14, gutter + (v - alku + 0.5) * cw), AKSELI / 2);
    }
    g.textAlign = "left";
    for (const o of otsikot) {
      g.font = "600 12px ui-sans-serif, system-ui, sans-serif";
      g.fillStyle = fg;
      g.fillText(o.teksti, 0, o.y + OTS / 2 + 3);
    }
    for (const p of paikat) {
      if (gutter) {
        g.font = `${p.s.id === valittu ? "600 " : ""}11px ui-sans-serif, system-ui, sans-serif`;
        g.fillStyle = p.s.rinnakkainen ? muted : fg;
        let t = (p.kaanteinen ? "⇅ " : "") + p.s.nimi;
        if (g.measureText(t).width > gutter - 10) {
          while (t.length > 4 && g.measureText(t + "…").width > gutter - 10) t = t.slice(0, -1);
          t += "…";
        }
        g.fillText(t, 0, p.y + rh / 2);
      }
      for (const [vuosi, c] of p.solut) {
        if (vuosi < alku) continue;
        const v = soluVari(c);
        g.globalAlpha = v.alpha;
        g.fillStyle = v.fill;
        g.fillRect(gutter + (vuosi - alku) * cw, p.y + 0.5, cw + 0.4, rh - 1);
      }
      g.globalAlpha = 1;
      if (p.s.id === valittu) {
        g.strokeStyle = fg;
        g.lineWidth = 1.5;
        g.strokeRect(gutter + 0.75, p.y - 0.25, width - gutter - 1.5, rh + 0.5);
      }
    }
  }, [paikat, otsikot, width, height, gutter, rh, cw, alku, n, valittu]);

  const osuma = (e: { clientX: number; clientY: number }) => {
    const el = canvas.current;
    if (!el || !cw) return null;
    const b = el.getBoundingClientRect();
    const x = e.clientX - b.left;
    const y = e.clientY - b.top;
    const p = paikat.find((q) => y >= q.y && y < q.y + rh);
    if (!p) return null;
    const vuosi = Math.max(alku, Math.min(LOPPU, alku + Math.floor((x - gutter) / cw)));
    return { x, y, p, vuosi };
  };
  const c = vihje?.p.solut.get(vihje.vuosi);

  return (
    <div ref={ref} className="relative">
      <canvas
        ref={canvas}
        role="img"
        aria-label="Erojen kartta: jokainen rivi on yksi sarja ja jokainen ruutu yksi vuosi. Sama sisältö on sarjahakemistossa kartan alla."
        style={{ width: "100%", height, display: "block", cursor: "pointer" }}
        onPointerMove={(e) => setVihje(osuma(e))}
        onPointerLeave={() => setVihje(null)}
        onClick={(e) => {
          const o = osuma(e);
          if (o) onValitse(o.p.s.id);
        }}
      />
      {vihje && (
        <div
          className="pointer-events-none absolute z-10 max-w-64 rounded-md border bg-background px-3 py-2 text-xs shadow-sm"
          style={{
            left: Math.max(0, Math.min(width - 260, vihje.x + 12)),
            top: vihje.p.y + rh + 6,
          }}
        >
          <p className="font-semibold">{vihje.p.s.nimi}</p>
          {c ? (
            <p className="mt-1 text-muted-foreground">
              {vihje.vuosi}:{" "}
              {c.ulkona === 0 ? "verrokkien välissä" : c.ulkona > 0 ? "verrokkien yläpuolella" : "verrokkien alapuolella"}
              , ero keskiarvoon {sg(eroLuku(vihje.p.s, c.ero), 2)} {eroYksikko(vihje.p.s)}
            </p>
          ) : (
            <p className="mt-1 text-muted-foreground">{vihje.vuosi}: ei yhteistä havaintoa</p>
          )}
        </div>
      )}
    </div>
  );
}
