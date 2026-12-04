import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BLUE, Chart, Claim, NodeTimeline, OCHRE, RED, SeriesNote, TEAL, fmt } from "@/components/Publication";
import { LAMA, LAMA_FACTS, LAMA_FROM, LAMA_TO, lamaYear } from "@/lib/lukijapolut";

export const Route = createFileRoute("/polku-lama")({
  head: () => ({
    meta: [
      { title: "Miten 1990-luvun lama muutti valtion rahankäyttöä? – Murrosmatriisi" },
      { name: "description", content: "Luottobuumista pankkikriisiin ja menokehyksiin: miten lama siirtyi pankeista valtion talouteen. Lamakone näyttää jokaisen vuoden luvut." },
      { property: "og:title", content: "Miten 1990-luvun lama muutti valtion rahankäyttöä?" },
      { property: "og:description", content: "Velka nousi neljässä vuodessa 14 prosentista 56 prosenttiin BKT:sta. Lamakone näyttää, miten kriisi eteni vuosi vuodelta." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const TILES = [
  { k: "gdp", label: "BKT asukasta kohden", unit: "1990 = 100", d: 1, color: TEAL },
  { k: "unemp", label: "Työttömyysaste", unit: "%", d: 1, color: RED },
  { k: "credit", label: "Yksityiset luotot / BKT", unit: "%", d: 0, color: OCHRE },
  { k: "debt", label: "Julkinen velka / BKT", unit: "%", d: 1, color: BLUE },
  { k: "balance", label: "Julkisen talouden yli-/alijäämä", unit: "% BKT:sta", d: 1, color: BLUE },
  { k: "spending", label: "Julkiset menot / BKT", unit: "%", d: 1, color: RED },
] as const;

const CAPTION: Record<number, string> = {
  1986: "Korkosäännöstelyä puretaan. Pankit kilpailevat asiakkaista, ja luotonanto kiihtyy.",
  1989: "Talous ylikuumenee: työttömyys on alimmillaan ja julkinen talous selvästi ylijäämäinen.",
  1990: "Korot nousevat ja kasvu pysähtyy.",
  1991: "Neuvostokauppa romahtaa. Tuotanto supistuu, ja pankkien luottotappiot alkavat kasvaa.",
  1992: "Pankkikriisi syvenee, ja valtio alkaa tukea pankkeja. Markka päästetään kellumaan.",
  1993: "Pohja: tuotanto on pienimmillään, alijäämä suurimmillaan ja menot suhteessa BKT:hen huipussaan.",
  1994: "Työttömyys on huipussaan, vaikka tuotanto on jo kääntynyt kasvuun.",
  1997: "Tuotanto asukasta kohden ohittaa vuoden 1990 tason. Velka alkaa supistua suhteessa BKT:hen.",
  2000: "Julkiset menot ovat suhteessa BKT:hen palanneet vuoden 1990 tasolle, mutta työttömyys on edelleen noin 10 %.",
  2003: "Valtion menot sidotaan hallituskausittaisiin kehyksiin.",
};

function LamaMachine() {
  const [y, setY] = useState(1993);
  const v = lamaYear(y);
  const cap = Object.entries(CAPTION).filter(([k]) => Number(k) <= y).at(-1);
  return (
    <section className="my-6 rounded-xl border p-4" aria-label="Lamakone">
      <h3 className="font-display text-xl">Lamakone</h3>
      <p className="mt-1 text-sm text-muted-foreground">Siirrä vuotta ja katso, miten kriisi kulki pankeista tuotantoon, työhön ja valtion talouteen.</p>
      <label className="mt-3 flex items-center gap-3">
        <span className="w-14 font-display text-3xl tabular-nums">{y}</span>
        <input type="range" min={LAMA_FROM} max={LAMA_TO} value={y} onChange={(e) => setY(Number(e.target.value))} className="w-full accent-[#a03f28]" aria-label="Vuosi" />
      </label>
      <p className="mt-1 min-h-[2.5rem] text-sm" aria-live="polite">{cap && Number(cap[0]) === y ? cap[1] : cap ? <span className="text-muted-foreground">{cap[0]}: {cap[1]}</span> : null}</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {TILES.map((t) => {
          const val = v[t.k];
          return (
            <div key={t.k} className="rounded-lg border p-2">
              <p className="text-xs text-muted-foreground">{t.label}</p>
              <p className="font-display text-2xl tabular-nums" style={{ color: t.color }}>{val == null ? "–" : (t.k === "balance" && val > 0 ? "+" : "") + fmt(val, t.d)}</p>
              <p className="text-[11px] text-muted-foreground">{t.unit}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Chart compact cursor={y} height={170} label="BKT asukasta kohden (1990 = 100) ja työttömyysaste" yUnit=""
          lines={[{ label: "BKT/asukas, 1990 = 100", color: TEAL, points: LAMA.gdp }]} yMin={80} />
        <Chart compact cursor={y} height={170} label="Työttömyysaste" yUnit="" lines={[{ label: "Työttömyysaste, %", color: RED, points: LAMA.unemp }]} />
        <Chart compact cursor={y} height={170} label="Yksityiset luotot ja julkinen velka suhteessa BKT:hen" yUnit=""
          lines={[{ label: "Yksityiset luotot / BKT, %", color: OCHRE, points: LAMA.credit }, { label: "Julkinen velka / BKT, %", color: BLUE, points: LAMA.debt }]} />
        <Chart compact cursor={y} height={170} label="Julkiset menot suhteessa BKT:hen ja julkisen talouden rahoitusjäämä" yUnit=""
          lines={[{ label: "Menot / BKT, %", color: RED, points: LAMA.spending }, { label: "Yli-/alijäämä, % BKT", color: BLUE, points: LAMA.balance }]} yMin={-10} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Vuositekstit ovat toimituksellisia tiivistyksiä; luvut tulevat Tilastokeskuksen sarjoista.</p>
    </section>
  );
}

function Page() {
  const F = LAMA_FACTS;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <Link to="/tahtikartta" search={{ kysymys: "lama" }} className="font-medium underline-offset-4 hover:underline">Lukijapolku tähtikartalla →</Link>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Rakennemuutosten sarja · lukijapolku</p>
      <h1 className="mt-1 font-display text-4xl leading-tight">Miten 1990-luvun lama muutti valtion rahankäyttöä?</h1>

      <article className="mt-4 space-y-4 leading-relaxed">
        <p className="text-lg">
          1990-luvun lama alkoi pankeista ja päättyi valtion budjettiin. Kriisi, joka syntyi yksityisestä velasta, siirtyi muutamassa
          vuodessa julkiseksi velaksi. Sen jälkeen valtion menoja ryhdyttiin ohjaamaan uudella tavalla.
        </p>

        <h2 className="pt-4 font-display text-2xl">Luottobuumi</h2>
        <p>
          1980-luvun puolivälissä rahoitusmarkkinoiden säännöstelyä purettiin nopeasti. Kun korkoja ja luotonantoa ei enää säännelty,
          pankit kilpailivat asiakkaista ja velkaa sai helpommin kuin ennen. Asuntojen ja osakkeiden hinnat nousivat, ja talous ylikuumeni.
        </p>
        <Claim status="data">
          Yksityiset luotot olivat {fmt(LAMA.credit[0]![1], 0)} % BKT:sta vuonna {LAMA.credit[0]![0]} ja {fmt(F.credit.peak[1], 0)} % vuonna
          {" "}{F.credit.peak[0]}. Vuonna {F.credit.low[0]} ne olivat pudonneet {fmt(F.credit.low[1], 0)} prosenttiin.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Romahdus</h2>
        <p>
          Kun korot nousivat, Neuvostoliiton-kauppa romahti ja omaisuuden hinnat kääntyivät laskuun, velalla ostetusta tuli taakka.
          Yritykset kaatuivat, ja pankkien luottotappiot kasvoivat. Pankkikriisi vaikeutti rahoituksen saantia, mikä syvensi lamaa, joka
          puolestaan lisäsi pankkien tappioita.
        </p>
        <Claim status="data">
          Bruttokansantuote asukasta kohden supistui {fmt(F.gdpDrop, 1)} % vuodesta 1990 vuoteen {F.trough} ja palasi vuoden 1990 tasolle
          vasta {F.recovered}. Työttömyysaste nousi {fmt(F.unemp.from, 1)} prosentista {fmt(F.unemp.peak[1], 1)} prosenttiin ({F.unemp.peak[0]}).
        </Claim>
        <LamaMachine />

        <h2 className="pt-4 font-display text-2xl">Kriisi siirtyi valtion kirjanpitoon</h2>
        <p>
          Työttömyyden kasvu ja tuotannon supistuminen näkyivät julkisessa taloudessa kahdesta suunnasta. Verotuloja kertyi vähemmän, ja
          työttömyydestä aiheutuvat menot kasvoivat. Lisäksi valtio tuki pankkijärjestelmää. Velka kasvoi nopeammin kuin
          kertaakaan sen jälkeen, kun sarja alkaa vuodesta 1975.
        </p>
        <Claim status="data">
          Julkinen velka nousi {fmt(F.debt.from, 1)} prosentista BKT:sta {fmt(F.debt.peak[1], 1)} prosenttiin ({F.debt.peak[0]}). Alijäämä oli
          suurimmillaan {F.deficit[0]} ({fmt(F.deficit[1], 1)} % BKT:sta). Korkomenot nousivat {fmt(F.interest.from, 1)} prosentista
          {" "}{fmt(F.interest.peak[1], 1)} prosenttiin BKT:sta ({F.interest.peak[0]}).
        </Claim>
        <Claim status="tulkinta">
          Julkisten menojen osuus BKT:sta nousi {fmt(F.spending.from, 1)} prosentista {fmt(F.spending.peak[1], 1)} prosenttiin ({F.spending.peak[0]})
          ja palasi {fmt(F.spending.y2000, 1)} prosenttiin vuonna 2000. Osa noususta johtui siitä, että BKT pieneni, ja osa paluusta siitä,
          että se kasvoi. Suhdeluku ei yksin kerro, kuinka paljon menoja leikattiin.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Uusi tapa hallita menoja</h2>
        <p>
          Laman jälkeen julkisen talouden hallittavuudesta tuli keskeinen tavoite. 2000-luvun alussa valtion menot sidottiin
          hallituskausittaisiin kehyksiin: hallitus päättää kautensa alussa, paljonko menoja voi enintään olla, ja yksittäisistä menoista
          sovitaan tämän rajan sisällä. Pankeissa ja yrityksissä kärjistynyt kriisi vaikutti näin myös siihen, millä tavalla julkisia
          menoja suunniteltiin kriisin jälkeen.
        </p>
        <NodeTimeline title="Polku kartalla" ids={["markka-1860", "rahoitusmarkkinoiden_vapauttaminen", "pankkikriisi", "1990-luvun-lama", "kehysmenettely"]} />
        <Claim status="tulkinta">
          Kartta kuvaa laman pitkäksi vaikutukseksi "uuden finanssipoliittisen varovaisuuden ja pysyvämmän työttömyysongelman". Kumpaakaan ei
          ole tällä sivulla testattu. Pysyvän työttömyyden selityksiä vertaillaan{" "}
          <Link to="/selittamaton" className="underline underline-offset-2">Selittämätön-sivulla</Link>.
        </Claim>

        <section className="mt-6 rounded-xl border p-4 text-sm">
          <h2 className="font-display text-lg">Avoin kysymys</h2>
          <p className="mt-1">
            Miten menokehykset vaikuttivat eri palveluihin ja ihmisryhmiin? Vastaus edellyttäisi menoja tehtävittäin ennen ja jälkeen kehysten
            sekä vertailua maihin, joilla kehyksiä ei ollut. Sivuston aineistossa ei ole vielä tehtäväkohtaisia menoja laman ajalta.
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Link to="/velan-kuntotesti" className="font-medium underline underline-offset-4">Velan kuntotesti →</Link>
            <Link to="/paatokset" search={{ valittu: "rahoitus" }} className="font-medium underline underline-offset-4">Rahoitusmarkkinoiden kaari →</Link>
            <Link to="/skanneri" className="font-medium underline underline-offset-4">Kriisin jälki →</Link>
          </p>
        </section>
        <SeriesNote>Lähteet: Tilastokeskus (kansantalouden tilinpito, julkisyhteisöjen EDP-velka ja -alijäämä, työvoimatutkimus); Jordà–Schularick–Taylor (yksityiset luotot).</SeriesNote>
      </article>
    </main>
  );
}
