import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { COUNTRY, SCORE_LABEL, type Indicator, type KuntotestiData, type Score } from "@/lib/kuntotesti";

const COLOR: Record<Score, string> = { 2: "#06685e", 1: "#b7791f", 0: "#a03f28" };
const nf = (v: number, d = 1) => { const t = Math.abs(v).toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d }); return v < 0 ? `−${t}` : t; };
const sg = (v: number) => (v > 0 ? `+${nf(v)}` : nf(v));

function Badge({ s }: { s: Score | null }) {
  if (s === null) return <span className="text-xs text-muted-foreground">ei tietoa</span>;
  return (
    <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ background: COLOR[s] }}>
      {SCORE_LABEL[s]}
    </span>
  );
}

function IndicatorRow({ data, code, ind }: { data: KuntotestiData; code: string; ind: Indicator }) {
  const m = data.meta[code]!;
  return (
    <tr className="border-t align-top">
      <td className="py-1.5 pr-3">{m.name}</td>
      <td className="py-1.5 pr-3 tabular-nums">{ind ? nf(ind.level) : "–"}</td>
      <td className="py-1.5 pr-3 tabular-nums">{ind?.nordicMedian != null ? nf(ind.nordicMedian) : "–"}</td>
      <td className="py-1.5 pr-3 tabular-nums">{ind?.euMedian != null ? nf(ind.euMedian) : "–"}</td>
      <td className="py-1.5 pr-3 tabular-nums">{m.trend ? (ind?.trend != null ? `${sg(ind.trend)}${ind.worsened ? " (heikkeni)" : ""}` : "–") : "ei suuntaa"}</td>
      <td className="py-1.5">{ind ? <Badge s={ind.score} /> : <span className="text-xs text-muted-foreground">puuttuu</span>}</td>
    </tr>
  );
}

type KTRoute = "/velan-kuntotesti" | "/kasvun-kuntotesti" | "/uudistuvuuden-kuntotesti" | "/siirtyman-kuntotesti" | "/vaeston-kuntotesti" | "/kotitalouksien-kuntotesti";
export const KUNTOTESTIT: { to: KTRoute; label: string }[] = [
  { to: "/kasvun-kuntotesti", label: "Kasvun kuntotesti" },
  { to: "/uudistuvuuden-kuntotesti", label: "Uudistuvuuden kuntotesti" },
  { to: "/siirtyman-kuntotesti", label: "Siirtymän kuntotesti" },
  { to: "/vaeston-kuntotesti", label: "Väestön kuntotesti" },
  { to: "/kotitalouksien-kuntotesti", label: "Kotitalouksien kuntotesti" },
  { to: "/velan-kuntotesti", label: "Velan kuntotesti" },
];

export function KuntotestiView({ data, title, intro, docs, limits, self }: { data: KuntotestiData; title: string; intro: ReactNode; docs: string; limits: string[]; self: KTRoute }) {
  const dims = Object.keys(data.dims);
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-5">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
          <Link to="/kuntotestit" className="font-medium underline-offset-4 hover:underline">Kaikki kuntotestit →</Link>
          <Link to="/maavertailu" className="font-medium underline-offset-4 hover:underline">Pohjoismaiden sormenjäljet →</Link>
          {KUNTOTESTIT.filter((k) => k.to !== self).map((k) => <Link key={k.to} to={k.to} className="font-medium underline-offset-4 hover:underline">{k.label} →</Link>)}
        </div>
        <h1 className="mt-2 font-display text-3xl">{title}</h1>
        <div className="mt-2 max-w-3xl text-muted-foreground">{intro}</div>
        <p className="mt-2 text-sm text-muted-foreground">
          Mittari on <strong>kunnossa</strong>, kun se on vähintään muiden Pohjoismaiden mediaanin tasolla eikä ole heikentynyt; <strong>heikko</strong>,
          kun se on EU-mediaania heikompi ja heikentynyt (tai EU:n heikoimmassa neljänneksessä, jos suuntaa ei ole). Kohdan tulos on mittarien
          keskiarvo pyöristettynä alaspäin. Kokonaispistettä ei lasketa. <a href={docs} className="underline underline-offset-4">Säännöt ja poikkeamat</a> · laskettu {data.generated}.
        </p>
      </header>

      <section className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="bg-muted/40 text-left">
              <th className="p-3">Kohta</th>
              {data.countries.map((c) => <th key={c} className="p-3">{COUNTRY[c]}</th>)}
            </tr>
          </thead>
          <tbody>
            {dims.map((d) => (
              <tr key={d} className="border-t">
                <td className="p-3"><div className="font-semibold">{d}. {data.dims[d]!.name}</div><div className="text-xs text-muted-foreground">{data.dims[d]!.question}</div></td>
                {data.countries.map((c) => <td key={c} className="p-3"><Badge s={data.results[c]![d]!.score} /></td>)}
              </tr>
            ))}
            {data.context && (
              <tr className="border-t bg-muted/20 text-xs text-muted-foreground">
                <td className="p-3">{data.context.label}</td>
                {data.countries.map((c) => <td key={c} className="p-3 tabular-nums">{data.context!.values[c] != null ? `${sg(data.context!.values[c]!)} %` : "–"}</td>)}
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="font-display text-xl">Mihin tulokset perustuvat</h2>
        {data.countries.map((c) => (
          <details key={c} className="rounded-lg border p-3" open={c === "FI"}>
            <summary className="cursor-pointer font-semibold">{COUNTRY[c]}</summary>
            {dims.map((d) => {
              const dim = data.results[c]![d]!;
              return (
                <div key={d} className="mt-3 overflow-x-auto">
                  <div className="mb-1 flex items-center gap-2 text-sm font-semibold">{d}. {dim.name} <Badge s={dim.score} /></div>
                  <table className="w-full min-w-[640px] table-fixed text-xs">
                    <colgroup><col style={{ width: "42%" }} /><col style={{ width: "9%" }} /><col style={{ width: "14%" }} /><col style={{ width: "11%" }} /><col style={{ width: "13%" }} /><col style={{ width: "11%" }} /></colgroup>
                    <thead><tr className="text-left text-muted-foreground"><th className="pr-3">Mittari</th><th className="pr-3">Arvo</th><th className="pr-3">Muut Pohjoismaat, mediaani</th><th className="pr-3">EU-mediaani</th><th className="pr-3">Suunta</th><th>Tulos</th></tr></thead>
                    <tbody>{Object.entries(dim.indicators).map(([code, ind]) => <IndicatorRow key={code} data={data} code={code} ind={ind} />)}</tbody>
                  </table>
                </div>
              );
            })}
          </details>
        ))}
      </section>

      <section className="mt-6 text-sm text-muted-foreground">
        <h2 className="font-display text-xl text-foreground">Rajaukset</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">{limits.map((l) => <li key={l}>{l}</li>)}</ul>
      </section>
    </main>
  );
}
