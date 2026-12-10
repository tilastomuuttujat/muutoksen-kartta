import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { atlasHead } from "@/components/HistoryAtlas";
import { AREA_COL, DOWN, UP, BASE, mountAikamaasto } from "@/components/AikamaastoMap";
import { murrosDataQuery } from "@/lib/murros-data";
import { ALL } from "@/lib/microscope";
import { buildAikamaasto, pillarYears } from "@/lib/aikamaasto";

export const Route = createFileRoute("/aikamaasto")({
  loader: ({ context }) => context.queryClient.ensureQueryData(murrosDataQuery()),
  head: () =>
    atlasHead(
      "Aikamaasto",
      "Suomi 1850–2050 zoomattavana karttana: vaakasuunnassa vuodet, pystysuunnassa elämänalueet, alateemat ja yksittäiset tilastot tai vuosimuutoksen poikkeuksellisuus.",
    ),
  errorComponent: ({ error }) => <p className="p-6 text-sm">Karttaa ei voitu ladata: {error instanceof Error ? error.message : "tuntematon virhe"}</p>,
  notFoundComponent: () => <p className="p-6 text-sm">Sivua ei löytynyt.</p>,
  component: AikamaastoPage,
});

const SPANS = [
  ["1913-1922", "1914–1920"], ["1926-1936", "1930-luvun lama"], ["1936-1948", "Sodat"],
  ["1986-1997", "1990-luvun lama"], ["2005-2013", "Finanssikriisi"], ["2016-2025", "Korona"],
] as const;
const KIND = ["ilmiö", "päätös", "skenaario"];

function AikamaastoPage() {
  const { data } = useSuspenseQuery(murrosDataQuery());
  const A = useMemo(() => buildAikamaasto(data.nodes, ALL), [data.nodes]);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (root.current ? mountAikamaasto(root.current, A) : undefined), [A]);
  const pillars = pillarYears(A);

  return (
    <main className="aikamaasto mx-auto max-w-[1240px] px-4 py-5 sm:px-6">
      <style>{CSS}</style>
      <nav className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft /> Muutoksen kartta</Link></Button>
        <div className="flex flex-wrap gap-1">
          <Button asChild variant="ghost" size="sm"><Link to="/maasto">Yhteiskunnan maasto</Link></Button>
          <Button asChild variant="ghost" size="sm"><Link to="/mikroskooppi">Mikroskooppi</Link></Button>
        </div>
      </nav>
      <div ref={root}>
        <p className="kicker">Kokeilu · Suomi 1850–2050</p>
        <h1 className="font-display text-3xl sm:text-4xl">Aikamaasto</h1>
        <p className="lede">
          Jokainen ruutu on yhden tilaston yksi vuosi. Kaukaa näet, minä vuosina moni elämänalue poikkesi tavallisesta yhtä
          aikaa. Lähennä aikaa rullaamalla ja pystysuuntaa Vaihto-näppäimen kanssa, niin alueet hajoavat alateemoiksi ja
          lopulta yksittäisiksi tilastoiksi.
        </p>
        <p className="sp" id="am-counts" />
        <div className="bar">
          <span className="sp">Pystyakseli:</span>
          <button className="btn" id="am-m-alueet">Elämänalueet</button>
          <button className="btn" id="am-m-poikkeama">Muutoksen suuruus</button>
          <span className="sp" id="am-key-alueet">
            <span className="key" style={{ background: DOWN }} />poikkeavia laskuja
            <span className="key" style={{ background: UP }} />poikkeavia nousuja
            <span className="key" style={{ background: BASE }} />tavallinen vuosi · tummuus = osuus tilastoista
          </span>
          <span className="sp" id="am-key-poikkeama">pisteen väri = elämänalue</span>
        </div>
        <div className="bar" id="am-legend" />
        <div className="bar">
          <span className="sp">Siirry:</span>
          {SPANS.map(([span, label]) => <button key={span} className="btn" data-span={span}>{label}</button>)}
          <span style={{ flex: 1 }} />
          <span className="sp">Aika</span>
          <button className="btn" id="am-in" aria-label="Lähennä aikaa">+</button>
          <button className="btn" id="am-out" aria-label="Loitonna aikaa">−</button>
          <span className="sp">Pysty</span>
          <button className="btn" id="am-yin" aria-label="Lähennä pystysuunnassa">+</button>
          <button className="btn" id="am-yout" aria-label="Loitonna pystysuunnassa">−</button>
          <button className="btn" id="am-ymid">Tavalliset vuodet</button>
          <button className="btn" id="am-reset">Koko kartta</button>
        </div>
        <div className="wrap">
          <canvas id="am-cv" role="img" aria-label="Aikamaasto: vaakasuunnassa vuodet 1850–2050, pystysuunnassa elämänalueet tai vuosimuutoksen poikkeuksellisuus. Sama sisältö on tekstinä hakemistossa kartan alla." />
          <p id="am-mode" />
        </div>
        <p id="am-readout" data-testid="aikamaasto-readout" />
        <div id="am-info">
          Rullaa lähentääksesi aikaa ja vedä siirtyäksesi. Pystysuunnassa lähennät pitämällä Vaihto-näppäintä pohjassa
          rullatessa tai rullaamalla pystyakselin päällä; pystyakselia voi myös vetää. Kaistan napsautus lähentää siihen.
        </div>
      </div>

      <footer className="notes">
        <p><b>Elämänalueet-tilassa</b> ruudun tummuus kertoo, kuinka suuri osa kaistan tilastoista poikkesi tavallisesta sinä vuonna, ja sävy, olivatko poikkeamat useammin laskuja vai nousuja. Nousu ei ole hyvä eikä lasku huono. Tyhjä kohta tarkoittaa, ettei mittauksia ole.</p>
        <p><b>Muutoksen suuruus -tilassa</b> vuosimuutos on jaettu sarjan tavallisella vaihtelulla (mediaani ja kvartiiliväli): +2 tarkoittaa kaksi kertaa tavallista suurempaa kasvua. Tiheysruudut on suhteutettu vuoden havaintomäärään, jotta tilastojen määrän kasvu ei näytä muutokselta.</p>
        <p><b>Osuuspalkki</b> näyttää, kuinka moni vuoden tilastoista poikkesi tavallisesta. Tumma palkki = vähintään neljännes. Poikkeamat ovat skannerin omia merkintöjä.</p>
        <p>Pilari kertoo, että moni asia muuttui poikkeuksellisesti samana vuonna. Se ei kerro, mikä aiheutti minkä. Säännöt on lukittu etukäteen (docs/aikamaasto.md); rivit ja alateemat ovat samat kuin <Link to="/maasto" className="underline">Yhteiskunnan maastossa</Link>.</p>
      </footer>

      <section className="mt-8 border-t pt-5" aria-labelledby="am-hakemisto">
        <h2 id="am-hakemisto" className="font-display text-2xl">Hakemisto</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Kaikki kartalla näkyvä tekstinä. Vuodet, joina vähintään neljännes tilastoista poikkesi tavallisesta: {pillars.join(", ")}.
          {A.skipped > 0 && ` ${A.skipped} tilastoa jäi pois, koska niillä oli alle 15 vuosimuutosta.`}
        </p>
        {A.areaBands.map((ab) => (
          <details key={ab.area} className="mt-3">
            <summary className="cursor-pointer font-semibold" style={{ color: AREA_COL[ab.area] }}>
              {ab.label} · {ab.series.length} tilastoa · {A.nodes.filter((n) => n.a === ab.area).length} ilmiötä
            </summary>
            {A.subBands.filter((sb) => sb.area === ab.area).map((sb) => (
              <div key={sb.label} className="ml-4 mt-2">
                <h3 className="text-sm font-semibold">{sb.label}</h3>
                <ul className="ml-4 list-disc text-sm">
                  {sb.series.map((si) => {
                    const s = A.series[si]!;
                    const flagged = [...A.bySeries[si]!.values()].filter((p) => p.f >= 2);
                    return (
                      <li key={si} title={s.n !== s.t ? `Lähteen nimi: ${s.t}` : undefined}>
                        {s.n} <span className="text-muted-foreground">
                          · poikkeavat vuodet: {flagged.length ? flagged.map((p) => `${p.year}${p.z < 0 ? "↓" : "↑"}`).join(", ") : "ei yhtään"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <div className="ml-4 mt-2">
              <h3 className="text-sm font-semibold">Ilmiöt, päätökset ja skenaariot</h3>
              <ul className="ml-4 list-disc text-sm">
                {A.nodes.filter((n) => n.a === ab.area).sort((x, y) => x.y - y.y).map((n) => (
                  <li key={n.id}>{n.y} · {n.t} <span className="text-muted-foreground">({KIND[n.k]})</span></li>
                ))}
              </ul>
            </div>
          </details>
        ))}
      </section>
    </main>
  );
}

const CSS = `
.aikamaasto .kicker{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#06685e;margin:0}
.aikamaasto .lede{max-width:760px;margin:6px 0 10px}
.aikamaasto .bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.aikamaasto .chip,.aikamaasto .btn{border:1px solid #ddd6ca;background:#fffdf8;color:#17323a;border-radius:999px;padding:4px 11px;font-size:13px;cursor:pointer}
.aikamaasto .chip i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
.aikamaasto .chip.off{opacity:.4;text-decoration:line-through}
.aikamaasto .btn{border-radius:6px}
.aikamaasto .btn.on{background:#17323a;color:#fffdf8;border-color:#17323a}
.aikamaasto .wrap{background:#fffdf8;border:1px solid #ddd6ca;border-radius:10px;padding:6px}
.aikamaasto canvas{display:block;width:100%;height:auto;cursor:grab;touch-action:none}
.aikamaasto #am-mode,.aikamaasto .sp{font-size:13px;color:#56666b}
.aikamaasto #am-mode{margin:6px 4px 0}
.aikamaasto #am-readout{min-height:1.5em;font-size:14px;margin:6px 4px 0}
.aikamaasto #am-info{min-height:3.2em;padding:10px 12px;background:#fffdf8;border:1px solid #ddd6ca;border-radius:8px;margin-top:8px;font-size:14px}
.aikamaasto #am-info .muted{color:#56666b}
.aikamaasto .key{display:inline-block;width:12px;height:12px;border-radius:2px;vertical-align:-2px;margin:0 4px 0 10px}
.aikamaasto .notes{font-size:13px;color:#56666b;margin-top:14px;max-width:900px}
.aikamaasto .notes p{margin:4px 0}
`;
