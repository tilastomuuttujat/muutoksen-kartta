import { createFileRoute, Link } from "@tanstack/react-router";
import { COUNTRY, SCORE_LABEL, type Score } from "@/lib/kuntotesti";
import { COUNTRIES, OVERLAPS, TESTS, counts, dimsWith, strip } from "@/lib/kuntotestit";

export const Route = createFileRoute("/kuntotestit")({
  head: () => ({
    meta: [
      { title: "Kuntotestit yhdellä silmäyksellä – Murrosmatriisi" },
      { name: "description", content: "Kuusi kuntotestiä rinnakkain: kasvu, uudistuvuus, siirtymä, väestö, kotitaloudet ja julkinen velka Suomessa, Ruotsissa, Tanskassa ja Norjassa." },
      { property: "og:title", content: "Kuntotestit yhdellä silmäyksellä – Murrosmatriisi" },
      { property: "og:description", content: "36 kohtaa, neljä maata, ei kokonaispistettä." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const COLOR: Record<Score, string> = { 2: "#06685e", 1: "#b7791f", 0: "#a03f28" };

function Cell({ s, label }: { s: Score | null; label: string }) {
  const text = `${label}: ${s === null ? "ei tietoa" : SCORE_LABEL[s].toLowerCase()}`;
  return (
    <span title={text} aria-label={text} role="img"
      className="block h-7 flex-1 rounded-sm"
      style={s === null ? { background: "repeating-linear-gradient(45deg, transparent 0 3px, rgba(127,127,127,.35) 3px 4px)", border: "1px solid rgba(127,127,127,.35)" } : { background: COLOR[s] }} />
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      {([2, 1, 0] as Score[]).map((s) => <span key={s} className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: COLOR[s] }} />{SCORE_LABEL[s]}</span>)}
      <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: "repeating-linear-gradient(45deg, transparent 0 2px, rgba(127,127,127,.5) 2px 3px)", border: "1px solid rgba(127,127,127,.35)" }} />ei tietoa</span>
    </div>
  );
}

function DimList({ score, title }: { score: Score; title: string }) {
  const items = dimsWith("FI", score);
  return (
    <div className="rounded-lg border p-4">
      <h3 className="flex items-center gap-2 font-semibold"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: COLOR[score] }} />{title} ({items.length})</h3>
      <ul className="mt-2 space-y-1.5 text-sm">
        {items.map((x) => (
          <li key={x.test.key + x.dim}>
            <Link to={x.test.to} className="font-medium underline-offset-4 hover:underline">{x.test.name} · {x.name}</Link>
            <span className="text-muted-foreground"> – {x.question}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Page() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-5">
        <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <h1 className="mt-2 font-display text-3xl">Kuntotestit yhdellä silmäyksellä</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Kuusi kuntotestiä, kussakin kuusi kohtaa, neljä maata. Jokainen ruutu on yhden kohdan tulos niillä säännöillä, jotka kirjattiin ennen
          laskentaa. Kokonaispistettä ei lasketa: testit mittaavat eri asioita, eivätkä ne laske yhteen. Ruutu kertoo tilan, ei syytä.
        </p>
        <div className="mt-3"><Legend /></div>
      </header>

      <section className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[760px] table-fixed text-sm">
          <colgroup><col style={{ width: "28%" }} />{COUNTRIES.map((c) => <col key={c} style={{ width: "18%" }} />)}</colgroup>
          <thead>
            <tr className="bg-muted/40 text-left">
              <th className="p-3">Testi</th>
              {COUNTRIES.map((c) => <th key={c} className="p-3">{COUNTRY[c]}</th>)}
            </tr>
          </thead>
          <tbody>
            {TESTS.map((t) => {
              const names = Object.values(t.data.dims).map((d) => d.name);
              return (
                <tr key={t.key} className="border-t align-top">
                  <td className="p-3">
                    <Link to={t.to} className="font-semibold underline-offset-4 hover:underline">{t.name} →</Link>
                    <div className="text-xs text-muted-foreground">{t.question}</div>
                    <ol className="mt-1.5 grid grid-cols-2 gap-x-3 text-[11px] leading-4 text-muted-foreground">
                      {names.map((n, i) => <li key={n}>{i + 1}. {n}</li>)}
                    </ol>
                  </td>
                  {COUNTRIES.map((c) => {
                    const s = strip(t, c); const n = counts(t, c);
                    return (
                      <td key={c} className="p-3">
                        <div className="flex gap-0.5">{s.map((x, i) => <Cell key={i} s={x} label={`${i + 1}. ${names[i]}`} />)}</div>
                        <div className="mt-0.5 flex gap-0.5 text-center text-[10px] text-muted-foreground">{s.map((_, i) => <span key={i} className="flex-1">{i + 1}</span>)}</div>
                        <div className="mt-1 text-xs tabular-nums text-muted-foreground">
                          <span className="whitespace-nowrap">{n.kunnossa} kunnossa ·</span> <span className="whitespace-nowrap">{n.huomio} huomio ·</span>{" "}
                          <span className="whitespace-nowrap">{n.heikko} heikko</span>{n.puuttuu ? <span className="whitespace-nowrap"> · {n.puuttuu} ei tietoa</span> : null}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-xl">Suomen vahvat ja heikot kohdat</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <DimList score={0} title="Heikko" />
          <DimList score={2} title="Kunnossa" />
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
          Suomi ei ole heikko yhdessäkään kasvun, uudistuvuuden tai siirtymän kohdassa, mutta ei myöskään usein kunnossa: suurin osa kohdista on
          muiden Pohjoismaiden ja EU-mediaanin välissä. Heikot kohdat ovat julkisessa velassa, kotitalouksissa ja väestössä.
        </p>
      </section>

      <section className="mt-6 text-sm text-muted-foreground">
        <h2 className="font-display text-xl text-foreground">Lukuohje</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Kaikissa testeissä samat säännöt: kunnossa = vähintään muiden Pohjoismaiden mediaanin tasolla eikä heikentynyt; heikko = EU-mediaania heikompi ja heikentynyt. Kohdan tulos on mittarien keskiarvo pyöristettynä alaspäin.</li>
          <li>Heikko voi tarkoittaa naapureita parempaa tasoa, jos taso on EU-mediaania heikompi ja suunta huono (esimerkiksi kotitalouksien velka).</li>
          <li>Kohtien lukumäärät on tarkoitettu yhden testin sisäiseen lukemiseen. Niitä ei pidä laskea yhteen testien yli.</li>
          {OVERLAPS.map((o) => <li key={o}>{o}</li>)}
          <li>Syitä testataan erikseen <Link to="/naytto" className="underline underline-offset-4">Näyttöverkossa</Link>.</li>
        </ul>
      </section>
    </main>
  );
}
