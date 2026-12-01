import { createFileRoute, Link } from "@tanstack/react-router";
import { COUNTRY, SCORE_LABEL, VK, type Indicator, type Score } from "@/lib/velan-kuntotesti";

export const Route = createFileRoute("/velan-kuntotesti")({
  head: () => ({
    meta: [
      { title: "Velan kuntotesti – Murrosmatriisi" },
      { name: "description", content: "Velkasuhde on yksi luku. Velan kuntotesti kysyy velasta kuusi asiaa Suomelle, Ruotsille, Tanskalle ja Norjalle." },
      { property: "og:title", content: "Velan kuntotesti – Murrosmatriisi" },
      { property: "og:description", content: "Määrä, syntytapa, käyttö, kestävyys, näkymätön velka ja kantajat – ennalta kirjatuin säännöin." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: DebtTestPage,
});

const DOCS = "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/velan-kuntotesti.md";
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

function IndicatorRow({ code, ind }: { code: string; ind: Indicator }) {
  const m = VK.meta[code]!;
  return (
    <tr className="border-t align-top">
      <td className="py-1.5 pr-3">{m.name}</td>
      <td className="py-1.5 pr-3 tabular-nums">{ind ? `${nf(ind.level)}` : "–"}</td>
      <td className="py-1.5 pr-3 tabular-nums">{ind?.nordicMedian != null ? nf(ind.nordicMedian) : "–"}</td>
      <td className="py-1.5 pr-3 tabular-nums">{ind?.euMedian != null ? nf(ind.euMedian) : "–"}</td>
      <td className="py-1.5 pr-3 tabular-nums">{m.trend ? (ind?.trend != null ? `${sg(ind.trend)}${ind.worsened ? " (heikkeni)" : ""}` : "–") : "ei suuntaa"}</td>
      <td className="py-1.5">{ind ? <Badge s={ind.score} /> : <span className="text-xs text-muted-foreground">puuttuu</span>}</td>
    </tr>
  );
}

function DebtTestPage() {
  const dims = Object.keys(VK.dims);
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-5">
        <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <h1 className="mt-2 font-display text-3xl">Velan kuntotesti</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Velkasuhde on yksi luku. Kuntotesti kysyy velasta kuusi asiaa: paljonko sitä on, mistä se syntyi, mihin se käytettiin, kantaako talous
          sen, mitä velkaa ei näy ja kuka sen kantaa. Jokainen kohta saa tuloksen <em>kunnossa</em>, <em>huomio</em> tai <em>heikko</em> säännöillä,
          jotka kirjattiin ennen ensimmäistä laskentaa. Kokonaispistettä ei lasketa, jotta heikkoudet eivät peity vahvuuksien alle.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Mittari on <strong>kunnossa</strong>, kun se on vähintään muiden Pohjoismaiden mediaanin tasolla eikä ole heikentynyt; <strong>heikko</strong>,
          kun se on EU-mediaania heikompi ja heikentynyt (tai EU:n heikoimmassa neljänneksessä, jos suuntaa ei ole). Kohdan tulos on mittarien
          keskiarvo pyöristettynä alaspäin. <a href={DOCS} className="underline underline-offset-4">Säännöt ja poikkeamat</a> · laskettu {VK.generated}.
        </p>
      </header>

      <section className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="bg-muted/40 text-left">
              <th className="p-3">Kohta</th>
              {VK.countries.map((c) => <th key={c} className="p-3">{COUNTRY[c]}</th>)}
            </tr>
          </thead>
          <tbody>
            {dims.map((d) => (
              <tr key={d} className="border-t">
                <td className="p-3"><div className="font-semibold">{d}. {VK.dims[d]!.name}</div><div className="text-xs text-muted-foreground">{VK.dims[d]!.question}</div></td>
                {VK.countries.map((c) => <td key={c} className="p-3"><Badge s={VK.results[c]![d]!.score} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="font-display text-xl">Mihin tulokset perustuvat</h2>
        {VK.countries.map((c) => (
          <details key={c} className="rounded-lg border p-3" open={c === "FI"}>
            <summary className="cursor-pointer font-semibold">{COUNTRY[c]}</summary>
            {dims.map((d) => {
              const dim = VK.results[c]![d]!;
              return (
                <div key={d} className="mt-3 overflow-x-auto">
                  <div className="mb-1 flex items-center gap-2 text-sm font-semibold">{d}. {dim.name} <Badge s={dim.score} /></div>
                  <table className="w-full min-w-[640px] table-fixed text-xs">
                    <colgroup><col style={{ width: "42%" }} /><col style={{ width: "9%" }} /><col style={{ width: "14%" }} /><col style={{ width: "11%" }} /><col style={{ width: "13%" }} /><col style={{ width: "11%" }} /></colgroup>
                    <thead><tr className="text-left text-muted-foreground"><th className="pr-3">Mittari</th><th className="pr-3">Arvo</th><th className="pr-3">Muut Pohjoismaat, mediaani</th><th className="pr-3">EU-mediaani</th><th className="pr-3">Suunta</th><th>Tulos</th></tr></thead>
                    <tbody>{Object.entries(dim.indicators).map(([code, ind]) => <IndicatorRow key={code} code={code} ind={ind} />)}</tbody>
                  </table>
                </div>
              );
            })}
          </details>
        ))}
      </section>

      <section className="mt-6 text-sm text-muted-foreground">
        <h2 className="font-display text-xl text-foreground">Rajaukset</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Kuntotesti kertoo tilan, ei syitä. Kohtien 1–3 syitä on testattu Näyttöverkossa (H58–H64).</li>
          <li>Norjalta puuttuu Eurostatista useita julkisen talouden mittareita, ja sen öljyrahasto tekee velan vertailusta poikkeuksellisen.</li>
          <li>EU-vertailussa ovat mukana myös nopeasti kasvavat uudet jäsenmaat, mikä nostaa esimerkiksi koulutusmenojen kasvun mediaania.</li>
          <li>Suomen työeläkkeet ovat osin rahastoituja, mikä keventää tulevaa ikääntymistä; vanhushuoltosuhde kuvaa väestöä, ei menoja.</li>
          <li>Osa tauluista alkaa vasta 2021–2022, joten velan maturiteetin ja haltijoiden suunta on lyhyeltä ajalta (kirjattu poikkeama).</li>
        </ul>
      </section>
    </main>
  );
}
