import { createFileRoute, Link } from "@tanstack/react-router";
import {
  DESIGNS,
  HYPOTHESES,
  NAYTTO,
  RESULTS,
  STATUSES,
  predictionState,
  statusOfHypothesis,
  type Hypothesis,
  type Prediction,
  type Result,
  type Status,
  type Test,
} from "@/lib/naytto";

export const Route = createFileRoute("/naytto")({
  head: () => ({
    meta: [
      { title: "Näyttöverkko – Murrosmatriisi" },
      { name: "description", content: "Kartan syy-yhteydet testattavina hypoteeseina: ennalta kirjatut testit, näytön kertymä ja päivätyt ennusteet, jotka ratkeavat uusien tilastojen myötä." },
      { property: "og:title", content: "Näyttöverkko – Murrosmatriisi" },
      { property: "og:description", content: "Mikä yhteys kestää testit, mikä kumoutuu? Ennalta kirjatut hypoteesit, testit ja ennusteet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EvidencePage,
});

const ORDER: Status[] = ["kumottu", "ristiriita", "oletus", "ehdokas", "tuettu", "vahvasti-tuettu"];
const STATUS_CLS: Record<Status, string> = {
  kumottu: "border-foreground/60 bg-foreground/80 text-background",
  oletus: "border-border bg-muted text-muted-foreground",
  ristiriita: "border-foreground/40 border-dashed text-foreground",
  ehdokas: "border-primary/60 text-primary",
  tuettu: "border-primary bg-primary/15 text-primary",
  "vahvasti-tuettu": "border-primary bg-primary text-primary-foreground",
};
const RESULT_CLS: Record<Result, string> = {
  tukee: "text-primary",
  kumoaa: "text-foreground",
  "ei-ratkea": "text-muted-foreground",
  "ei-testattu": "text-muted-foreground",
};
const nf = (v: number, d = 2) => v.toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d });
const REGISTER_URL = "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/naytto-rekisteri.md";

function EvidencePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-5">
        <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <h1 className="mt-2 font-display text-3xl">Näyttöverkko</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Kartan yhteydet ovat toimituksellisia arvioita. Näyttöverkko muuttaa ne testattaviksi väitteiksi: jokaiselle kirjataan
          etukäteen, mitä datan pitäisi näyttää, jos väite pitää, ja mikä tulos sen kumoaisi. Testien jälkeen yhteys nousee
          tai putoaa portailla. Ennusteet ratkeavat, kun uudet tilastot julkaistaan.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {HYPOTHESES.length} hypoteesia, joista kolme tuli seulasta. Tulokset {NAYTTO.built.split("-").reverse().join(".")}. <a href={REGISTER_URL} className="underline underline-offset-4">Hypoteesirekisteri</a> (kirjattu ennen testejä, muutokset uusina merkintöinä).
        </p>
        <p className="mt-2 text-sm">
          Yhteenveto hallituksen värin ja rakenteellisten päätösten testeistä (H93–H99): <Link to="/vari-vai-valine" className="font-medium underline underline-offset-4">Väri vai väline? Mitä hallitus voi muuttaa</Link>
        </p>
      </header>

      <Ladder />

      {HYPOTHESES.map((h) => <HypothesisCard key={h.id} h={h} />)}

      <section className="mt-8 rounded-xl border bg-card p-5 text-sm">
        <h2 className="font-display text-xl">Säännöt</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {(Object.keys(DESIGNS) as (keyof typeof DESIGNS)[]).map((d) => (
            <li key={d}><strong>{DESIGNS[d].label}</strong> ({DESIGNS[d].strength === "vahva" ? "vahva asetelma" : DESIGNS[d].strength === "keski" ? "keskitason asetelma" : "heikko asetelma"}): {DESIGNS[d].question}</li>
          ))}
        </ul>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {ORDER.map((s) => <li key={s}><strong>{STATUSES[s].label}:</strong> {STATUSES[s].info}.</li>)}
        </ul>
        <p className="mt-3 text-muted-foreground">
          Tuettukaan yhteys ei ole todistettu syy. Säännöt kertovat, kuinka monta eri tavalla rakennettua testiä se on läpäissyt. Ennen testiä kirjattu kumoava ehto estää valitsemasta testiä jälkikäteen niin, että tulos näyttää hyvältä.
        </p>
      </section>
    </main>
  );
}

function Ladder() {
  const byStatus = new Map<Status, Hypothesis[]>();
  for (const h of HYPOTHESES) {
    const s = statusOfHypothesis(h);
    byStatus.set(s, [...(byStatus.get(s) ?? []), h]);
  }
  return (
    <section className="rounded-xl border bg-card p-5" aria-labelledby="ladder-h">
      <h2 id="ladder-h" className="font-display text-xl">Yhdeksän väitettä kumoutui, kuusi on tuettu, yhdeksän on ehdokkaita ja viisitoista näyttö on kesken</h2>
      <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {ORDER.map((s) => (
          <div key={s} className={`rounded-lg border p-2 ${s === "kumottu" ? "sm:mr-3" : ""}`}>
            <div className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_CLS[s]}`}>{STATUSES[s].label}</div>
            <ul className="mt-2 space-y-1 text-sm">
              {(byStatus.get(s) ?? []).map((h) => (
                <li key={h.id}><a href={`#${h.id}`} className="underline-offset-4 hover:underline">{h.title}</a></li>
              ))}
              {!byStatus.get(s) && <li className="text-xs text-muted-foreground">–</li>}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Portaat vasemmalta oikealle: kumottu, ristiriitainen, oletus, ehdokas, tuettu, vahvasti tuettu. Vahvasti tuetuksi pääsee vain osuneella ennusteella.</p>
    </section>
  );
}

function HypothesisCard({ h }: { h: Hypothesis }) {
  const s = statusOfHypothesis(h);
  return (
    <section id={h.id} className="mt-6 scroll-mt-4 rounded-xl border bg-card p-5" aria-labelledby={`${h.id}-h`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${STATUS_CLS[s]}`}>{STATUSES[s].label}</span>
        <span className="text-xs text-muted-foreground">{h.id.toUpperCase()} · kirjattu {h.registered.split("-").reverse().join(".")}</span>
      </div>
      <h2 id={`${h.id}-h`} className="mt-2 font-display text-2xl">{h.title}</h2>
      <p className="mt-1 text-sm">{h.claim}</p>
      <dl className="mt-3 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-[10rem_1fr]">
        <dt className="text-muted-foreground">Kartassa</dt>
        <dd>{h.map.edge}{h.map.confidence && <> · toimituksellinen arvio: <strong>{h.map.confidence}</strong></>}</dd>
        <dt className="text-muted-foreground">Ennalta kirjattu</dt>
        <dd>{h.preregistered}</dd>
      </dl>

      <ol className="mt-4 divide-y rounded-lg border">
        {h.tests.map((t) => <TestRow key={t.id} h={h} t={t} />)}
      </ol>

      {h.predictions.length > 0 && (h.id === "h23" ? <EmploymentPrediction p={h.predictions[0]!} /> : h.id === "h79" ? <PensionPredictions list={h.predictions} /> : <Predictions list={h.predictions} />)}
      {h.id === "h1g" && <MoneyStory />}

      <p className="mt-4 text-sm">{h.reading}</p>
      <p className="mt-2 text-sm text-muted-foreground"><strong>Seuraavaksi:</strong> {h.next}</p>
    </section>
  );
}

function MoneyStory() {
  const d = NAYTTO.hypotheses.h1g.describe;
  const W = 640, H = 210, L = 40, R = 600, TOP = 12, BOT = 176;
  const X0 = 2000, X1 = 2025;
  const x = (y: number) => L + ((y - X0) / (X1 - X0)) * (R - L);
  const vals = Object.values(d.income2008).flat().map((p) => p[1]);
  const lo = Math.min(...vals) - 2, hi = Math.max(...vals) + 2;
  const y = (v: number) => BOT - ((v - lo) / (hi - lo)) * (BOT - TOP);
  const NAMES: Record<string, string> = { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" };
  const BW = 640, BH = 150, BL = 40, BR = 600, BTOP = 14, BBOT = 120;
  const bx = (yr: number) => BL + ((yr - X0) / (2021 - X0)) * (BR - BL);
  const bmax = Math.max(...d.moneyGrowth.map((p) => p[1]), ...d.creditGrowth.map((p) => p[1]));
  const bmin = Math.min(0, ...d.creditGrowth.map((p) => p[1]));
  const by = (v: number) => BBOT - ((v - bmin) / (bmax - bmin)) * (BBOT - BTOP);
  const r = d.recovery;
  return (
    <div className="mt-4 rounded-lg border p-3">
      <h3 className="text-sm font-semibold">Mitä finanssikriisin ja määrällisen keventämisen aikana tapahtui rahalle?</h3>
      <p className="mt-1 text-xs text-muted-foreground">Kuvaileva osa, ei testi. Tämä aineisto ei erota EKP:n määrällisen keventämisen vaikutusta muista samaan aikaan tapahtuneista asioista.</p>
      <div className="mt-3 overflow-x-auto">
        <svg viewBox={`0 0 ${BW} ${BH}`} className="h-auto w-full min-w-[460px]" role="img" aria-label="Suomen lavean rahamäärän ja pankkiluottojen vuosikasvu 2000–2020">
          <line x1={BL} x2={BR} y1={by(0)} y2={by(0)} stroke="var(--foreground)" strokeOpacity={0.5} />
          {[2008, 2015].map((t) => <line key={t} x1={bx(t) + 6} x2={bx(t) + 6} y1={BTOP} y2={BBOT} stroke="var(--primary)" strokeDasharray="3 3" />)}
          <text x={bx(2008) + 9} y={BTOP + 8} className="fill-primary text-[10px]">finanssikriisi</text>
          <text x={bx(2015) + 9} y={BTOP + 8} className="fill-primary text-[10px]">EKP:n QE 3/2015</text>
          {d.moneyGrowth.map(([yr, v]) => <rect key={`m${yr}`} x={bx(yr) + 1} y={Math.min(by(v), by(0))} width={5} height={Math.abs(by(v) - by(0))} fill="var(--primary)" />)}
          {d.creditGrowth.map(([yr, v]) => <rect key={`c${yr}`} x={bx(yr) + 7} y={Math.min(by(v), by(0))} width={5} height={Math.abs(by(v) - by(0))} fill="var(--muted-foreground)" />)}
          {[0, 10].map((t) => <text key={t} x={BL - 6} y={by(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t} %</text>)}
          {[2000, 2005, 2010, 2015, 2020].map((t) => <text key={t} x={bx(t) + 6} y={BH - 14} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
          <rect x={BL} y={BH - 8} width={8} height={6} fill="var(--primary)" /><text x={BL + 12} y={BH - 2} className="fill-foreground text-[10px]">lavea rahamäärä</text>
          <rect x={BL + 110} y={BH - 8} width={8} height={6} fill="var(--muted-foreground)" /><text x={BL + 122} y={BH - 2} className="fill-foreground text-[10px]">pankkiluotot yksityisille</text>
        </svg>
      </div>
      <p className="text-xs text-muted-foreground">Suomi, vuosikasvu %. Lähde: Jordà–Schularick–Taylor Macrohistory (R6), aineisto päättyy 2020. Luottojen −5,9 % vuonna 2014 voi olla tilastollinen katko.</p>
      <div className="mt-3 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px]" role="img" aria-label="Kotitalouksien reaalitulot asukasta kohti, 2008 = 100, Suomi, Ruotsi ja Tanska">
          <line x1={L} x2={R} y1={y(100)} y2={y(100)} stroke="var(--foreground)" strokeOpacity={0.4} />
          <text x={L - 6} y={y(100) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">100</text>
          {[2008, 2015].map((t) => <line key={t} x1={x(t)} x2={x(t)} y1={TOP} y2={BOT} stroke="var(--primary)" strokeDasharray="3 3" />)}
          {Object.entries(d.income2008).map(([c, pts]) => {
            const fi = c === "FI";
            const last = pts.at(-1)!;
            return (
              <g key={c}>
                <path d={pts.map(([a, b], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(b).toFixed(1)}`).join(" ")} fill="none"
                  stroke={fi ? "var(--primary)" : "var(--muted-foreground)"} strokeWidth={fi ? 2.4 : 1.4} />
                <text x={R + 4} y={y(last[1]) + 4} className={`text-[11px] ${fi ? "fill-primary font-semibold" : "fill-muted-foreground"}`}>{NAMES[c]}</text>
              </g>
            );
          })}
          {[2000, 2008, 2015, 2025].map((t) => <text key={t} x={x(t)} y={H - 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
        </svg>
      </div>
      <p className="text-xs text-muted-foreground">
        Kotitalouksien oikaistu reaalinen käytettävissä oleva tulo asukasta kohti, 2008 = 100 (Eurostat nasa_10_ki).
        2008–2015: Suomi {r["FI"]!.g2008_2015 > 0 ? "+" : ""}{nf(r["FI"]!.g2008_2015, 1)} %, Ruotsi +{nf(r["SE"]!.g2008_2015, 1)} %, Tanska +{nf(r["DK"]!.g2008_2015, 1)} %.
        Suomessa tulot kääntyivät laskuun {r["FI"]!.dipFrom} ja palasivat vuoden {r["FI"]!.peak2008_2014[1]} tasolle vasta {r["FI"]!.regained}.
        2015–2019: Suomi +{nf(r["FI"]!.g2015_2019, 1)} %, Ruotsi +{nf(r["SE"]!.g2015_2019, 1)} %, Tanska +{nf(r["DK"]!.g2015_2019, 1)} %.
      </p>
    </div>
  );
}

function TestRow({ h, t }: { h: Hypothesis; t: Test }) {
  const d = DESIGNS[t.design];
  const r = RESULTS[t.result];
  return (
    <li className="p-3">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className={`w-24 shrink-0 font-semibold ${RESULT_CLS[t.result]}`}><span aria-hidden="true">{r.symbol}</span> {r.label}</span>
        <span className="text-sm font-medium">{d.label}</span>
        <span className="text-xs text-muted-foreground">{d.strength === "vahva" ? "vahva asetelma" : d.strength === "keski" ? "keskitaso" : "heikko asetelma"} · {d.question}</span>
      </div>
      <p className="mt-1 text-sm sm:pl-26">{t.summary}</p>
      {h.id === "h1" && t.id === "toisto" && <CountryDots detail={t.detail as Replication} />}
      {h.id === "h1" && t.id === "annos" && (
        <p className="mt-1 text-xs text-muted-foreground">Alue- ja vuosivaikutukset poistettu: vertailu kertoo, laskeeko syntyvyys niissä maakunnissa, joissa työttömyys nousi samana vuonna muita enemmän. Permutaatiotesti sekoittaa maakuntien työttömyyssarjat 2 000 kertaa.</p>
      )}
      {h.id === "h3" && t.id === "annos" && <RegionStrip detail={t.detail as Regions} />}
      {(h.id === "h1" || h.id === "h1b") && t.id === "odotukset" && <ExpectationDots detail={t.detail as Expect} />}
      {h.id === "h1c" && t.id === "maaraaikaisuus" && <TemporaryDots detail={t.detail as Temporary} />}
      {h.id === "h1d" && t.id === "esikoiset" && <FirstbornDots detail={t.detail as Firstborn} />}
      {h.id === "h4" && t.id === "toisto-maat" && <SimpleDots rows={toDots(t.detail as Pooled, "Palvelut")} side="neg" band="H4:n ennuste: vasemmalla" note="Työttömyyden muutos ja julkisten palvelujen (D63) reaalikasvu 1–2 vuotta myöhemmin. Yhdistetty Ruotsi ja Tanska; Suomi näytetään vertailuksi." />}
      {h.id === "h4" && t.id === "palvelut-vs-rahat" && <ServicesVsCash detail={t.detail as SvC} />}
      {h.id === "h5" && t.id === "pysyvyys" && <PersistenceDots detail={t.detail as Persist} />}
      {h.id === "h11" && t.id === "annos" && <ChecksTable detail={t.detail as { b: number; p: number; checks: Record<string, { b: number; p: number }> }} />}
      {h.id === "h10" && t.id === "katkos" && <NeetChart a18={(t.detail as { series: [number, number][] }).series} a21={(h.tests[1]!.detail as { series: [number, number][] }).series} />}
      {h.id === "h18" && t.id === "tyonto" && <MigrationChart detail={t.detail as { toSweden: [number, number][]; fromSweden: [number, number][]; unemployment: [number, number][] }} />}
      {h.id === "h17" && t.id !== "kontrolli" && <BreakChart detail={t.detail as Break} cfg={t.id === "imevaiset"
        ? { trend: [1927, 1938], win: [1946, 1951], from: 1915, label: "neuvolalaki", ticks: [1915, 1927, 1946, 1975], zeroTicks: [0, 50, 100], caption: "Imeväiskuolleisuus, kuolleita alle 1-vuotiaita 1 000 elävänä syntynyttä kohden (StatFin 12aq). Katkoviiva: vuosien 1927–1938 trendi jatkettuna vuosiin 1946–1951." }
        : { trend: [1927, 1938], win: [1946, 1951], from: 1915, label: "neuvolalaki", ticks: [1915, 1927, 1946, 1975], zeroTicks: [0, 200, 400], caption: "Äitiyskuolleisuus, kuolleita äitejä 100 000 synnytystä kohden (OWID). Katkoviiva: vuosien 1927–1938 trendi jatkettuna vuosiin 1946–1951." }} />}
      {h.id === "h16" && <ProhibitionChart detail={t.detail as { series: [number, number][] }} what={t.id === "kumoaminen" ? "Tapot ja murhat" : "Pahoinpitelyt"} />}
      {h.id === "h15" && <EuroBars detail={t.detail as { diff: [number, number][] }} what={t.id === "ravintolat" ? "Ravintoloiden ja kahviloiden hintojen" : "Kuluttajahintojen"} />}
      {h.id === "h19" && <BreakChart detail={{ ...(t.detail as Break), series: (t.detail as unknown as { deaths?: [number, number][]; lethality?: [number, number][] }).deaths ?? (t.detail as unknown as { lethality: [number, number][] }).lethality }} cfg={t.id === "katkos"
        ? { trend: [1961, 1972], win: [1973, 1976], from: 1950, label: "rajoitus 1973", ticks: [1950, 1961, 1973, 1990, 2025], zeroTicks: [0, 500, 1000], caption: "Tieliikenteessä kuolleet vuodessa (StatFin 11bh). Katkoviiva: vuosien 1961–1972 trendi jatkettuna." }
        : { trend: [1961, 1972], win: [1973, 1976], from: 1950, label: "rajoitus 1973", ticks: [1950, 1961, 1973, 1990, 2025], zeroTicks: [0, 4, 8], caption: "Kuolleita sataa loukkaantunutta kohden (StatFin 11bh). Katkoviiva: vuosien 1961–1972 trendi jatkettuna." }} />}
      {h.id === "h20" && t.id === "myynti" && <LinesChart from={1960} to={1985} event={1969} eventLabel="laki 1/1969"
        lines={Object.entries((t.detail as unknown as { series: Record<string, [number, number][]> }).series).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", NO: "Norja", DK: "Tanska" }[c] ?? c, s, main: c === "FI" }))}
        caption="Alkoholin myynti litroina 100 % alkoholia asukasta kohden. Suomi korostettuna." />}
      {h.id === "h20" && t.id === "pahoinpitelyt" && <LinesChart from={1955} to={1985} event={1969} eventLabel="laki 1/1969"
        lines={[{ label: "pahoinpitelyt", s: (t.detail as unknown as { assault: [number, number][] }).assault, main: true }, { label: "petokset", s: (t.detail as unknown as { fraud: [number, number][] }).fraud, main: false }]}
        caption="Poliisin tietoon tulleet pahoinpitelyt ja petokset 100 000 asukasta kohden (HCS-sarjat ja StatFin 121v)." />}
      {h.id === "h21" && t.id === "ryostot" && <LinesChart from={1950} to={2019} event={1965} eventLabel="1965: 146 vankia / 100 000"
        lines={[{ label: "vankeja", s: (t.detail as unknown as { prison: [number, number][] }).prison, main: true }]}
        caption="Vankeja keskimäärin päivässä 100 000 asukasta kohden (HCS ja StatFin 121v)." />}
      {h.id === "h21" && <LinesChart from={1950} to={2019} event={1965} eventLabel="1965"
        lines={[{ label: t.id === "ryostot" ? "ryöstöt" : "pahoinpitelyt", s: (t.detail as unknown as { crime: [number, number][] }).crime, main: false }]}
        caption={`Poliisin tietoon tulleet ${t.id === "ryostot" ? "ryöstöt" : "pahoinpitelyt"} 100 000 asukasta kohden.`} />}
      {h.id === "h22" && t.id === "vuosi" && <LinesChart from={1985} to={2010} event={1995} eventLabel="EU 1/1995" min={80}
        lines={Object.entries((t.detail as unknown as { index: Record<string, [number, number][]> }).index).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", NO: "Norja", DK: "Tanska" }[c] ?? c, s, main: c === "FI" }))}
        caption="Ruoan hinta suhteessa kaikkiin kulutusmenoihin, 1994 = 100 (Eurostat nama_10_co3_p3, käypien ja kiinteiden hintojen suhde). Ruotsin tiedot alkavat 1993." />}
      {h.id === "h23" && t.id === "tyolliset" && <LinesChart from={2005} to={2024} event={2018} eventLabel="eläkeikä nousee" 
        lines={Object.entries((t.detail as unknown as { employment: Record<string, [number, number][]> }).employment).filter(([a]) => ["61", "62", "63", "64", "65"].includes(a)).map(([a, s]) => ({ label: `${a} v`, s, main: a === "63" || a === "64" }))}
        caption="Työllisten osuus ikäryhmästä vuoden lopussa, % (StatFin 115c). Alin eläkeikä nousi 63-vuotiaiden kohdalla 2018–2021 ja 64-vuotiaiden kohdalla 2023 alkaen." />}
      {h.id === "h24" && t.id === "osuus" && <LinesChart from={1948} to={2025} event={1957} eventLabel="1957" marks={[1967, 1977, 1982, 1991]} min={15}
        lines={[{ label: "vienti / BKT", s: (t.detail as unknown as { share: [number, number][] }).share, main: true }]}
        caption="Tavaroiden ja palvelujen viennin osuus BKT:sta käyvin hinnoin, % (StatFin 15ai). Katkoviivat: devalvaatiovuodet." />}
      {h.id === "h24b" && t.id === "kesto" && <DevalBars two={(NAYTTO.hypotheses.h24.tests[0]!.detail as unknown as { events: Record<string, number> }).events}
        five={(t.detail as unknown as { events: Record<string, number> }).events} />}
      {h.id === "h24c" && <WearScatter rows={(t.detail as unknown as { rows: { event: number; exposurePct: number; wearPct: number }[] }).rows} xLabel={t.id === "inflaatio" ? "hintojen nousu t0 → t0+3, %" : "palkkojen nousu t0 → t0+3, %"} />}
      {h.id === "h24d" && t.id !== "vuosittain" && <PointScatter
        pts={(NAYTTO.hypotheses.h24d.tests[0]!.detail as unknown as { rows: { event: number; after: number; total: number; wear: number; five: number }[] }).rows.map((r) => ({ label: String(r.event), x: t.id === "kuluminen" ? r.after : r.total, y: t.id === "kuluminen" ? r.wear : r.five }))}
        xLabel={t.id === "kuluminen" ? "reaalisen kurssin muutos t0+2 → t0+5, % (+ = vahvistui)" : "reaalisen kurssin muutos t0−1 → t0+5, % (− = heikkeni)"}
        yLabel={t.id === "kuluminen" ? "viennin osuuden muutos t0+2 → t0+5, %" : "viennin osuuden muutos t0 → t0+5, %"} />}
      {h.id === "h24e" && t.id === "annos" && <PointScatter dots
        pts={(t.detail as unknown as { events: { iso: string; t: number; x: number; y: number }[] }).events.map((e) => ({ label: `${e.iso} ${e.t}`, x: e.x, y: e.y }))}
        xLabel="reaalisen kurssin muutos t0−1 → t0+5, % (− = heikkeni)" yLabel="viennin osuuden muutos t0 → t0+5, %" />}
      {h.id === "h24f" && t.id === "hajotelma" && <PointScatter dots
        pts={(t.detail as unknown as { events: { iso: string; t: number; e: number; g: number }[] }).events.map((e) => ({ label: `${e.iso} ${e.t}`, x: e.g, y: e.e }))}
        xLabel="reaalinen BKT viidessä vuodessa, poikkeama maan tavallisesta, %" yLabel="viennin arvo (BKT-deflaattorilla), poikkeama maan tavallisesta, %" />}
      {h.id === "h25" && t.id === "korkoero" && <LinesChart from={1985} to={2019} event={1999} eventLabel="EMU 1999" marks={[1996]}
        lines={Object.entries((t.detail as unknown as { spreads: Record<string, [number, number][]> }).spreads).map(([c, s]) => ({ label: { FIN: "Suomi", SWE: "Ruotsi", DNK: "Tanska", ITA: "Italia" }[c] ?? c, s, main: c === "FIN" }))} min={-1}
        caption="Pitkän koron ero Saksaan, %-yks. (Global Macro Database); 0 = sama korko kuin Saksassa. 1996: Suomi ERM:ään." />}
      {h.id === "h25b" && t.id === "kasvu" && <PointScatter dots={false}
        legend={["euromaat", "oma valuutta"]}
        pts={(t.detail as unknown as { points: { iso: string; name: string; group: string; reer: number; gdp: number }[] }).points.map((p) => ({ label: p.name, x: p.reer, y: p.gdp, muted: p.group === "oma", show: ["FIN", "DNK", "ISL", "GBR", "IRL", "GRC", "ITA", "JPN", "SWE", "DEU"].includes(p.iso) }))}
        xLabel="reaalikurssin muutos 2007 → 2009, % (− = heikkeni)" yLabel="BKT asukasta kohden 2007 → 2015, %" />}
      {h.id === "h25c" && t.id === "annos" && <PointScatter
        pts={(t.detail as unknown as { points: { iso: string; name: string; rr: number; hp: number }[] }).points.map((p) => ({ label: p.name, x: p.rr, y: p.hp }))}
        xr={[-0.5, 2]} xLabel="reaalikorko 1999–2007, % (lyhyt korko − inflaatio)" yLabel="asuntojen reaalihinnat 1998 → 2007, %" />}
      {(h.id === "h26b" || h.id === "h26c" || h.id === "h26d") && t.id === "annos" && <PointScatter dots
        pts={(t.detail as unknown as { points: { name: string; exposure: number; change: number }[] }).points.map((p) => ({ label: p.name, x: p.exposure, y: p.change, show: ["Salo", "Jämsä", "Imatra", "Oulu", "Helsinki"].includes(p.name) }))}
        xr={[0, 20]} xLabel="elektroniikan ja paperin osuus seutukunnan työpaikoista 2007, %"
        yLabel={h.id === "h26c" ? "muut työpaikat 2007 → 2015, %" : h.id === "h26d" ? "työpaikat 2015 → 2019, %" : "työpaikat 2007 → 2015, %"} />}
      {h.id === "h26e" && t.id === "kurssi" && <LinesChart from={2005} to={2024} event={2008} eventLabel="finanssikriisi" marks={[2016]} min={80}
        lines={["Suomi", "Ruotsi", "Tanska"].map((c) => ({ label: c, s: (h.tests[2]!.detail as unknown as { countries: Record<string, { reer: [number, number][] }> }).countries[c]!.reer, main: c === "Suomi" }))}
        caption="Reaalinen efektiivinen valuuttakurssi yksikkötyökustannuksin, 2015 = 100 (Eurostat ert_eff_ic_a). Nousu = kustannustaso kauppakumppaneihin nähden nousi. Katkoviiva 2016: kilpailukykysopimus." />}
      {h.id === "h26e" && t.id === "vienti" && <LinesChart from={2005} to={2024} event={2008} eventLabel="2008 = 100" min={60}
        lines={["Suomi", "Ruotsi", "Tanska"].map((c) => ({ label: c, s: (t.detail as unknown as { countries: Record<string, { exports: [number, number][] }> }).countries[c]!.exports, main: c === "Suomi" }))}
        caption="Tavaroiden ja palvelujen vienti volyymina, 2008 = 100 (Eurostat nama_10_gdp)." />}
      {(h.id === "h27" || h.id === "h27b") && <ContribBars rows={(t.detail as unknown as { rows: { id: string; label: string; fi: number; se: number; diff: number }[] }).rows}
        highlight={h.id === "h27" ? ["B-E*"] : ["F", "G-I", "L", "O-Q", "R-U"]} />}
      {(h.id === "h28" || h.id === "h28b") && <ContribBars highlight={h.id === "h28" ? ["vienti"] : ["kotitaloudet", "julkinen kulutus", "investoinnit"]}
        rows={Object.entries((t.detail as unknown as { diff: Record<string, number>; fi: Record<string, number>; se: Record<string, number> }).diff).sort((a, b) => a[1] - b[1]).map(([k, v]) => ({ id: k, label: k[0]!.toUpperCase() + k.slice(1), fi: 0, se: 0, diff: v }))}
        caption="palvelujen arvonlisä, jonka erä synnyttää: Suomi miinus Ruotsi, %-yks. koko arvonlisästä 2007" />}
      {(h.id === "h29" || h.id === "h29b") && <ContribBars highlight={h.id === "h29" ? ["tulot"] : ["saasto"]}
        rows={[{ id: "tulot", label: "Reaalitulot", fi: 0, se: 0, diff: (t.detail as { gapY: number }).gapY }, { id: "saasto", label: "Säästäminen (kulutus / tulot)", fi: 0, se: 0, diff: (t.detail as { gapS: number }).gapS }]}
        caption="kulutuksen kasvuero Ruotsiin osiin jaettuna, log-%-yks." />}
      {h.id === "h29c" && <ContribBars highlight={["palkat"]} rows={(t.detail as unknown as { rows: { id: string; label: string; fi: number; se: number; diff: number }[] }).rows}
        caption="kontribuutio reaalisten käytettävissä olevien tulojen kasvuun, Suomi miinus Ruotsi, %-yks." />}
      {(h.id === "h30" || h.id === "h30b" || h.id === "h30c") && <ContribBars highlight={[{ h30: "tuottavuus", h30b: "palkkaosuus", h30c: "hintakiila" }[h.id]!]}
        rows={(t.detail as unknown as { rows: { id: string; label: string; fi: number; se: number; diff: number }[] }).rows}
        caption="reaalipalkan (palkansaajaa kohden) kasvuero Ruotsiin osiin jaettuna, log-%-yks." />}
      {h.id === "h31" && <LinesChart from={2000} to={2024} event={2008} eventLabel="finanssikriisi" marks={[2012, 2015]} min={60}
        lines={Object.entries((t.detail as unknown as { yearly: Record<string, [number, number][]> }).yearly).map(([c, s]) => ({ label: c === "FI" ? "Suomi" : "Ruotsi", s, main: c === "FI" }))}
        caption="Teollisuuden kapasiteetin käyttöaste, % (Eurostat ei_bsin_q_r2, vuosikeskiarvo neljännesvuosista). Testi vertaa vuosia 2012–2015 vuosiin 2000–2007." />}
      {h.id === "h31b" && <ContribBars highlight={["deep"]} rows={(t.detail as unknown as { rows: { id: string; label: string; fi: number; se: number; diff: number }[] }).rows}
        caption="tuottavuuden kasvuero Ruotsiin (ilman elektroniikkaa ja paperia), log-%-yks." />}
      {h.id === "h31c" && <ContribBars highlight={["shift"]}
        rows={(() => {
          const d = t.detail as unknown as { rows: { id: string; label: string; fi: number; se: number; diff: number }[]; byInd: Record<string, Record<string, { within: number }>> };
          const L: Record<string, string> = { A: "Alkutuotanto", "B-E": "Muu teollisuus ja energia", F: "Rakentaminen", "G-I": "Kauppa, kuljetus, majoitus", J: "Informaatio", K: "Rahoitus", L: "Kiinteistöt", M_N: "Asiantuntija- ja hallintopalvelut", "O-Q": "Julkinen hallinto, koulutus, terveys", "R-U": "Muut palvelut" };
          const within = Object.keys(L).map((k) => ({ id: k, label: `${L[k]} (sisäinen)`, fi: 0, se: 0, diff: Math.round((d.byInd["FI"]![k]!.within - d.byInd["SE"]![k]!.within) * 10) / 10 }));
          return [...within, d.rows.find((r) => r.id === "shift")!].sort((a, b) => a.diff - b.diff);
        })()}
        caption="tuottavuuden kasvuero Ruotsiin: toimialojen sisäinen muutos ja työn siirtyminen alojen välillä, %-yks." />}
      {h.id === "h32" && <PointScatter dots
        pts={(t.detail as unknown as { points: { code: string; x: number; y: number }[] }).points.filter((p) => Math.abs(p.y) <= 60).map((p) => ({ label: p.code, x: p.x, y: p.y }))}
        xLabel={t.id === "erot" ? "kysyntäaltistuksen ero Suomi − Ruotsi 2007 → 2015, %-yks." : "kysyntäaltistus 2007 → 2015, %"}
        yLabel={`${t.id === "erot" ? "tuottavuuden muutoksen ero, log-%-yks." : "tuottavuus (arvonlisä / työllinen), log-%"}; yli ±60 rajattu kuvasta (${(t.detail as unknown as { points: { code: string; y: number }[] }).points.filter((p) => Math.abs(p.y) > 60).map((p) => p.code).join(", ") || "ei yhtään"}), testissä mukana`} />}
      {(h.id === "h33" || h.id === "h33b") && t.id !== "vientialat" && <PointScatter dots
        pts={(t.detail as unknown as { points: { code: string; x: number; y: number }[] }).points.filter((p) => Math.abs(p.y) <= 60 && Math.abs(p.x) <= 60).map((p) => ({ label: p.code, x: p.x, y: p.y }))}
        xLabel={t.id === "erot" ? "suhteellisen hinnan muutoksen ero Suomi − Ruotsi 2007 → 2015, log-%-yks." : "suhteellisen hinnan muutos 2007 → 2015, log-%"}
        yLabel={`tuottavuus (volyymi / työllinen)${t.id === "erot" ? ", ero" : ""}; yli ±60 rajattu kuvasta (${(t.detail as unknown as { points: { code: string; x: number; y: number }[] }).points.filter((p) => Math.abs(p.y) > 60 || Math.abs(p.x) > 60).map((p) => p.code).join(", ") || "ei yhtään"}), testissä mukana`} />}
      {(h.id === "h33" || h.id === "h33b") && t.id === "vientialat" && <ContribBars highlight={["price"]}
        rows={(() => { const a = (t.detail as unknown as { aggregates: Record<string, Record<string, number>> }).aggregates["2015"]!;
          return [{ id: "price", label: "Suhteellinen hinta", fi: a["priceFI"]!, se: a["priceSE"]!, diff: (t.detail as unknown as { gap: number }).gap },
            { id: "prod", label: "Volyymituottavuus", fi: a["prodFI"]!, se: a["prodSE"]!, diff: Math.round((a["prodFI"]! - a["prodSE"]!) * 10) / 10 },
            { id: "value", label: "Arvon tuottavuus (yhteensä)", fi: a["valueFI"]!, se: a["valueSE"]!, diff: Math.round((a["valueFI"]! - a["valueSE"]!) * 10) / 10 }]; })()}
        caption="vientialat 2007 → 2015, Suomi miinus Ruotsi, log-%-yks. (painotettu Suomen työllisillä)" />}
      {h.id === "h34" && t.id === "lapimeno" && <LinesChart from={2000} to={2019} event={2008} eventLabel="kruunu heikkenee" marks={[2015]} min={-35}
        lines={Object.entries((t.detail as unknown as { series: Record<string, [number, number][]> }).series).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s, main: c === "FI" }))}
        caption="Vientialojen arvonlisän hinta suhteessa BKT:n hintoihin, kertynyt log-muutos vuodesta 2000, %-yks. (14 alaa, arvonlisäpainot). Tanskan sarjaa hallitsevat öljy, kaasu ja merenkulku." />}
      {h.id === "h34" && t.id === "lapimeno" && <LinesChart from={2000} to={2024} event={2008} eventLabel="2008" marks={[2015]} min={80}
        lines={Object.entries((t.detail as unknown as { neer: Record<string, [number, number][]> }).neer).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s, main: c === "SE" }))}
        caption="Nimellinen efektiivinen valuuttakurssi, 2015 = 100 (Eurostat ert_eff_ic_a, NEER_IC37). Lasku = valuutta heikkenee." />}
      {h.id === "h35" && (t.id === "ryhmat" || t.id === "arvo") && <ContribBars
        highlight={Object.entries((h.tests[0]!.detail as unknown as { countries: Record<string, { group: string }> }).countries).filter(([, v]) => v.group === "kelluva").map(([k]) => k)}
        rows={Object.entries((h.tests[0]!.detail as unknown as { countries: Record<string, { group: string; price: number | null; value: number | null }> }).countries)
          .filter(([, v]) => (t.id === "ryhmat" ? v.price : v.value) != null)
          .map(([k, v]) => ({ id: k, label: `${COUNTRY_FI[k] ?? k}${v.group === "vertailu" ? " (ei testissä)" : ""}`, fi: 0, se: 0, diff: (t.id === "ryhmat" ? v.price : v.value)! }))
          .sort((a, b) => a.diff - b.diff)}
        caption={`vientialat 2007 → 2015, ${t.id === "ryhmat" ? "suhteellinen hinta" : "arvon tuottavuus"}, log-%-yks.; korostettu = kelluva kurssi`} />}
      {((h.id === "h36b" && t.id === "merkki") || h.id === "h36c") && <ContribBars highlight={[]}
        rows={(NAYTTO.hypotheses.h36b.tests[1]!.detail as unknown as { table: { code: string; name: string; vFI: number; vDK: number; dlFI: number; dlDK: number }[] }).table
          .map((r) => ({ id: r.code, label: r.name, fi: 0, se: 0, diff: h.id === "h36c" ? Math.round(-(r.dlFI - r.dlDK) * 10) / 10 : Math.round((r.vFI - r.vDK) * 10) / 10 }))
          .sort((a, b) => a.diff - b.diff)}
        caption={h.id === "h36c" ? "työllisyysosa 2007 → 2015, log-%-yks.; negatiivinen = Tanska vähensi työllisiä enemmän" : "vientialojen arvon tuottavuus 2007 → 2015, Suomi miinus Tanska, log-%-yks."} />}
      {h.id === "h37" && <LinesChart from={2009} to={2019} event={2009} eventLabel="2009" marks={[2015]} min={0}
        lines={[{ label: "lomautusaste, %", s: (t.detail as unknown as { rate: [number, number][] }).rate, main: true }]}
        caption="Teollisuuden ammattiryhmien lomautetut ja puolella painolla lyhennetyllä työviikolla olevat, % teollisuuden työllisistä (StatFin 12tj, nama_10_a64_e). Tunnit työllistä kohden: 1 552 (2009), 1 587 (2011), 1 544 (2015), 1 542 (2019)." />}
      {h.id === "h37b" && <ContribBars highlight={["DK"]}
        rows={(["FI", "SE", "DK"] as const).map((g) => ({ id: g, label: `${{ FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[g]}: ${t.id === "tuntijousto" ? "tunnit" : "työlliset"}`, fi: 0, se: 0,
          diff: Math.round(((h.tests[0]!.detail as unknown as { elasticities: Record<string, { normal: { emp: [number, number]; hours: [number, number] } }> }).elasticities[g]!.normal[t.id === "tuntijousto" ? "hours" : "emp"][0]) * 1000) / 10 }))}
        caption="jousto tuotokseen × 100 (eli muutos %, kun tuotos muuttuu 100 %), teollisuus 2001–2019 ilman vuosia 2009–2010; keskivirheet 3–14" />}
      {(h.id === "h38" || h.id === "h38b" || h.id === "h38c") && <ContribBars highlight={[{ h38: "osa-aikaistuminen", h38b: "poissaoloviikot", h38c: "kokoaikaisten sopimustunnit" }[h.id]!]}
        rows={(t.detail as unknown as { rows: { id: string; label: string; fi: number; se: number; diff: number }[] }).rows}
        caption="Suomen teollisuuden vuositunnit työllistä kohden, muutos osiin jaettuna, log-%-yks." />}
      {h.id === "h39" && t.id === "lomat" && <LinesChart from={2006} to={2020} event={2011} eventLabel="2011" marks={[2019]} min={0}
        lines={Object.entries((t.detail as unknown as { series: Record<string, Record<string, [number, number][]>> }).series["FI"]!).filter(([k]) => k !== "yhteensä").map(([k, s]) => ({ label: k, s, main: k === "lomat" }))}
        caption="Koko viikon poissa olleet syyn mukaan, % 20–64-vuotiaista työllisistä, Suomi (Eurostat lfsi_abs_q_h, neljännesvuosien keskiarvo). Yhteensä 14,8 % (2011) ja 13,6 % (2019)." />}
      {h.id === "h40" && t.id === "teollisuus" && <LinesChart from={2009} to={2024} event={2011} eventLabel="2011" marks={[2019]} min={1400}
        lines={[["NA_C", "teoll. KT"], ["LFS_C", "teoll. TVT"], ["NA_TOTAL", "kaikki KT"], ["LFS_TOTAL", "kaikki TVT"]].map(([k, l]) => ({ label: l!, s: (t.detail as unknown as { series: Record<string, [number, number][]> }).series[k!]!, main: k!.endsWith("_C") }))}
        caption="Tehdyt vuositunnit työllistä kohden. KT = kansantalouden tilinpito (Eurostat nama_10_a64_e), TVT = työvoimatutkimus (StatFin 13at); teoll. = teollisuus, kaikki = koko talous." />}
      {h.id === "h41" && <LinesChart from={2008} to={2024} event={2008} eventLabel="2008" marks={[2015, 2019]} min={30}
        lines={Object.entries((t.detail as unknown as { series: Record<string, [number, number][]> }).series).map(([c, s]) => ({ label: c === "FI" ? "Suomi" : "Tanska", s, main: c === "FI" }))}
        caption={`Teollisuuden työllisten ${t.id === "todelliset" ? "todelliset" : "tavanomaiset"} viikkotunnit (Eurostat ${t.id === "todelliset" ? "lfsa_ewhan2" : "lfsa_ewhun2"}).`} />}
      {h.id === "h42" && t.id === "palkkaosuus" && <LinesChart from={1980} to={2024} event={1993} eventLabel="lama" marks={[2000]} min={45}
        lines={Object.entries((t.detail as unknown as { series: Record<string, [number, number][]> }).series).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s, main: c === "FI" }))}
        caption="Oikaistu palkkaosuus, % BKT:sta (palkansaajakorvaukset / BKT × työlliset / palkansaajat; Eurostat nama_10_gdp, nama_10_pe). Ruotsi ja Tanska vuodesta 2000." />}
      {h.id === "h42b" && t.id === "kotitaloudet" && <LinesChart from={1980} to={2024} event={2000} eventLabel="2000 = 100" marks={[2007, 2015]} min={40}
        lines={[{ label: "kotitalouksien reaalitulot / asukas", s: (t.detail as unknown as { index: Record<string, [number, number, number][]> }).index["FI"]!.map((r) => [r[0], r[1]] as [number, number]), main: true },
          { label: "reaalinen BKT / asukas", s: (t.detail as unknown as { index: Record<string, [number, number, number][]> }).index["FI"]!.map((r) => [r[0], r[2]] as [number, number]), main: false }]}
        caption="Suomi, indeksi 2000 = 100. Kotitalouksien käytettävissä olevat tulot (S14_S15, B6G) deflatoitu kulutuksen hintaindeksillä." />}
      {h.id === "h42c" && t.id === "paperi" && <LinesChart from={1980} to={2024} event={2007} eventLabel="2007" min={0}
        lines={(["C17", "K64"] as const).map((k) => ({ label: k === "C17" ? "paperi ja sellu, tuhatta työllistä" : "rahoituspalvelut, tuhatta työllistä", s: (t.detail as unknown as Record<string, { decades: [number, number, number][] }>)[k]!.decades.map((r) => [r[0], r[2]] as [number, number]), main: k === "C17" }))}
        caption="Työlliset, tuhatta (Eurostat nama_10_a64_e). Tuotos 1980 → 2024: paperi ja sellu 1,15-kertainen, rahoituspalvelut 2,4-kertainen." />}
      {h.id === "h43c" && t.id === "gini" && <LinesChart from={1966} to={2024} event={1993} eventLabel="lama" marks={[2000]} min={15}
        lines={[{ label: "Gini", s: (t.detail as unknown as { series: [number, number][] }).series, main: true }]}
        caption="Gini-kerroin, käytettävissä olevat rahatulot (Tilastokeskus 11x3, kokonaisaineisto; ennen 1987 viiden vuoden välein)." />}
      {h.id === "h43b" && t.id === "p10" && <ContribBars highlight={["P10"]}
        rows={(["P10", "P50", "tjt-Keskiarvo", "tjt-p90"] as const).map((k) => ({ id: k, label: { P10: "Pienituloisin kymmenys (P10)", P50: "Mediaani", "tjt-Keskiarvo": "Keskiarvo", "tjt-p90": "Suurituloisin kymmenys (P90)" }[k], fi: 0, se: 0,
          diff: (NAYTTO.hypotheses.h43.tests[0]!.detail as unknown as { real: Record<string, Record<string, number>> }).real["2015_2024"]![k]! }))}
        caption="reaalitulot kulutusyksikköä kohden 2015 → 2024, log-muutos % (Tilastokeskus 11x3)" />}
      {h.id === "h44" && t.id === "perusturva" && <LinesChart from={2010} to={2024} event={2015} eventLabel="2015" marks={[2020]} min={80}
        lines={(["perusturva", "mediaani"] as const).map((k) => { const s = (t.detail as unknown as { series: Record<string, [number, number][]> }).series[k]!; const b = s.find((x) => x[0] === 2015)![1]; return { label: k === "perusturva" ? "perusturva" : "mediaani", s: s.map(([y, v]) => [y, Math.round((v / b) * 1000) / 10] as [number, number]), main: k === "perusturva" }; })}
        caption="Käytettävissä oleva rahatulo kulutusyksikköä kohden, kiinteähintainen, indeksi 2015 = 100 (Tilastokeskus 15bu). Perusturva: kokonaan perusturvan varassa olevien keskitulo; mediaani: koko väestö." />}
      {h.id === "h44b" && t.id === "kymmenys1" && <ContribBars highlight={["saadut tulonsiirrot"]}
        rows={[...(t.detail as unknown as { rows: { id: string; label: string; fi: number; se: number; diff: number }[] }).rows,
          ...Object.entries((t.detail as unknown as { transfers: Record<string, number> }).transfers).filter(([, v]) => Math.abs(v) >= 1).map(([k, v]) => ({ id: k, label: `  josta ${k}`, fi: 0, se: 0, diff: v }))]}
        caption="kymmenys I 2015 → 2024: kontribuutio tuloihin kulutusyksikköä kohden, % (TK 128c)" />}
      {h.id === "h45b" && t.id === "toisto" && <ContribBars highlight={[]}
        rows={(t.detail as unknown as { yearly: [number, number, number][] }).yearly.flatMap(([y, inf, dec]) => [{ id: `${y}i`, label: `${y} inflaatio ja viive`, fi: 0, se: 0, diff: inf }, { id: `${y}p`, label: `${y} päätökset ja kokoonpano`, fi: 0, se: 0, diff: dec }])}
        caption="perusturvan varassa olevien reaalitulon muutos vuosittain osiin jaettuna, log-%-yks." />}
      {h.id === "h46" && t.id === "siirtyma" && <LinesChart from={2011} to={2024} event={2015} eventLabel="2015" marks={[2019]} min={0}
        lines={Object.entries((t.detail as unknown as { annualUE: Record<string, [number, number][]> }).annualUE).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s, main: c === "FI" }))}
        caption="Työttömistä seuraavalla neljänneksellä töissä, % (Eurostat lfsi_long_q, neljännesten vuosikeskiarvo; 2021 puuttuu)." />}
      {h.id === "h46" && t.id === "pitkaaikais" && <LinesChart from={2009} to={2024} event={2009} eventLabel="2009" min={0}
        lines={Object.entries((t.detail as unknown as { series: Record<string, [number, number][]> }).series).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s: s.filter(([y]) => y >= 2009), main: c === "FI" }))}
        caption="Vähintään 12 kuukautta työttömänä olleet, % työttömistä (Eurostat une_ltu_a)." />}
      {h.id === "h46" && t.id === "tyollisyysaste" && <LinesChart from={2005} to={2024} event={2008} eventLabel="2008" min={65}
        lines={Object.entries((t.detail as unknown as { series: Record<string, [number, number][]> }).series).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s, main: c === "FI" }))}
        caption="Työllisyysaste 20–64-vuotiaat, % (Eurostat lfsa_ergan)." />}
      {h.id === "h70" && t.id === "rca" && <ContribBars highlight={["FI940610", "FI4418", "FI4412"]}
        rows={(() => { const b = (t.detail as unknown as { byProduct: Record<string, Record<string, number>> }).byProduct; const P: Record<string, string> = { "940610": "valmiit puurakennukset", "4418": "liimapuu, CLT, ikkunat, ovet", "4412": "vaneri ja LVL" };
          return ["940610", "4418", "4412"].flatMap((pr) => ["FI", "EE", "SE", "AT"].map((c) => ({ id: `${c}${pr}`, label: `${COUNTRY_FI[c] ?? c}: ${P[pr]}`, fi: 0, se: 0, diff: b[c]![pr]! }))); })()}
        caption="vienti maailmaan, milj. € vuodessa, keskiarvo 2022–2024 (Eurostat Comext)" />}
      {h.id === "h69" && t.id === "merchanting" && <LinesChart from={2010} to={2024} event={2010} eventLabel="" min={0}
        lines={Object.entries((t.detail as unknown as { countries: Record<string, { merchPctGdp: Record<string, number> }> }).countries).map(([c, v]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s: Object.entries(v.merchPctGdp).map(([y, x]) => [Number(y), x] as [number, number]), main: c === "DK" }))}
        caption="Merchanting-nettovienti (ulkomailla tapahtuva kauppa), % BKT:sta (Eurostat bop_c6_a)." />}
      {h.id === "h68" && t.id === "tanska" && <ContribBars highlight={["DKH50", "DKG46"]}
        rows={(() => { const gi = (t.detail as unknown as { gi: Record<string, Record<string, number>> }).gi; const N: Record<string, string> = { G45: "autokauppa", G46: "tukkukauppa", G47: "vähittäiskauppa", H50: "merikuljetus", I: "majoitus ja ravitsemus" };
          return ["DK", "FI"].flatMap((c) => ["G45", "G46", "G47", "H50", "I"].map((k) => ({ id: `${c}${k}`, label: `${c === "DK" ? "Tanska" : "Suomi"}: ${N[k]}`, fi: 0, se: 0, diff: gi[c]![k] ?? 0 }))); })()}
        caption="kontribuutio arvonlisän kasvuun ilman lääketeollisuutta 2010 → 2023, %-yks." />}
      {h.id === "h66" && t.id === "maat" && <ContribBars highlight={["FI", "DK", "SE"]}
        rows={(t.detail as unknown as { rows: { geo: string; share: number; gdp: number }[] }).rows.map((r) => ({ id: r.geo, label: `${COUNTRY_FI[r.geo] ?? r.geo} · BKT ${r.gdp > 0 ? "+" : r.gdp < 0 ? "−" : ""}${Math.abs(r.gdp).toLocaleString("fi-FI")}`, fi: 0, se: 0, diff: r.share })).sort((a, b) => a.diff - b.diff)}
        caption="vientimarkkinaosuuden muutos 2010 → 2019, % · nimen perässä BKT:n kasvu asukasta kohden, %" />}
      {h.id === "h67" && t.id === "arvonlisa" && <ContribBars highlight={["DKC21"]}
        rows={(() => { const by = (t.detail as unknown as { by: Record<string, Record<string, { contrib: number }>> }).by; const N: Record<string, string> = { C21: "lääkkeet", C27: "sähkölaitteet", C28: "koneet" };
          return ["DK", "FI"].flatMap((c) => ["C21", "C27", "C28"].map((sc) => ({ id: `${c}${sc}`, label: `${c === "DK" ? "Tanska" : "Suomi"}: ${N[sc]}`, fi: 0, se: 0, diff: by[c]![sc]!.contrib }))); })()}
        caption="kontribuutio koko talouden arvonlisän kasvuun 2010 → 2023, %-yks." />}
      {h.id === "h64" && t.id === "oppilas" && <ContribBars highlight={["FIED5-8"]}
        rows={(() => { const L = (t.detail as unknown as { levels: Record<string, Record<string, number>> }).levels; const N: Record<string, string> = { FI: "Suomi", DK: "Tanska", SE: "Ruotsi" }, A: Record<string, string> = { ED1_2: "perusaste", ED3_4: "toinen aste", "ED5-8": "korkea-aste" };
          return ["ED1_2", "ED3_4", "ED5-8"].flatMap((lv) => ["FI", "DK", "SE"].map((c) => ({ id: `${c}${lv}`, label: `${N[c]}: ${A[lv]}`, fi: 0, se: 0, diff: L[c]![lv] ?? 0 }))); })()}
        caption="oppilaitosten menot oppilasta kohden, reaalimuutos %, 2012 → 2023" />}
      {h.id === "h65" && t.id === "pitkaaikais" && <LinesChart from={2008} to={2019} event={2017} eventLabel="2017" min={80}
        lines={Object.entries(t.detail as unknown as Record<string, { spend: Record<string, number> }>).map(([c, v]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s: Object.entries(v.spend).map(([y, x]) => [Number(y), x] as [number, number]), main: c === "FI" }))}
        caption="Asumistuen ja toimeentulotuen reaalimenot asukasta kohden, 2008 = 100 (COFOG GF1006 + GF1007, koko julkinen talous)." />}
      {h.id === "h63" && t.id === "suomi" && <ContribBars highlight={["FIs", "FIg"]}
        rows={(() => { const d = t.detail as unknown as { groups: Record<string, { unemp: { realChange: number } }>; general: Record<string, { unemp: { realChange: number } }> }; const N: Record<string, string> = { FI: "Suomi", DK: "Tanska", SE: "Ruotsi" };
          return ["FI", "DK", "SE"].flatMap((c) => [{ id: `${c}s`, label: `${N[c]}: valtio`, fi: 0, se: 0, diff: d.groups[c]!.unemp.realChange }, { id: `${c}g`, label: `${N[c]}: koko julkinen talous`, fi: 0, se: 0, diff: d.general[c]!.unemp.realChange }]); })()}
        caption="työttömyyteen liittyvät menot, reaalimuutos asukasta kohden, %, 2007–2008 → 2018–2019" />}
      {h.id === "h62" && t.id === "suomi" && <ContribBars highlight={["FIexp", "FIrev"]}
        rows={(() => { const r = (t.detail as unknown as { real: Record<string, { gdp: number; rev: number; exp: number }> }).real; const N: Record<string, string> = { FI: "Suomi", DK: "Tanska", SE: "Ruotsi" };
          return ["FI", "DK", "SE"].flatMap((c) => [{ id: `${c}gdp`, label: `${N[c]}: BKT/as.`, fi: 0, se: 0, diff: r[c]!.gdp }, { id: `${c}rev`, label: `${N[c]}: valtion tulot`, fi: 0, se: 0, diff: r[c]!.rev }, { id: `${c}exp`, label: `${N[c]}: valtion perusmenot`, fi: 0, se: 0, diff: r[c]!.exp }]); })()}
        caption="reaalimuutos asukasta kohden, %, 2007–2008 → 2018–2019 (perusmenot = menot ilman korkoja)" />}
      {h.id === "h60" && <LinesChart from={2008} to={2024} event={2023} eventLabel="2023" min={0}
        lines={Object.entries((t.detail as unknown as { countries: Record<string, { series: Record<string, Record<string, number>> }> }).countries["FI"]!.series).map(([sec, v]) => ({ label: { S1311: "Valtio", S1313: "Kunnat ja alueet", S1314: "Työeläke ja Kela" }[sec] ?? sec, s: Object.entries(v).map(([y, x]) => [Number(y), x] as [number, number]), main: sec === "S1311" }))}
        caption="Suomen vanhuusmenot osasektoreittain, % BKT:sta (COFOG; sisältää osasektorien väliset siirrot). 2023: hyvinvointialueuudistus." />}
      {h.id === "h61" && t.id === "rakenteellinen" && <LinesChart from={2010} to={2025} event={2015} eventLabel="2015–2019" marks={[2019]} min={-4}
        lines={Object.entries((t.detail as unknown as { series: Record<string, Record<string, number>> }).series).map(([c, v]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s: Object.entries(v).map(([y, x]) => [Number(y), x] as [number, number]), main: c === "FI" }))}
        caption="Rakenteellinen perusjäämä, % potentiaalisesta BKT:sta (AMECO, julkinen talous)." />}
      {h.id === "h58" && t.id === "hajotelma" && <LinesChart from={2008} to={2024} event={2009} eventLabel="2009" min={0}
        lines={Object.entries((t.detail as unknown as { series: Record<string, [number, number][]> }).series).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s, main: c === "FI" }))}
        caption="Valtion (keskushallinnon) velka, % BKT:sta, vuoden lopussa (Eurostat gov_10q_ggdebt)." />}
      {h.id === "h59" && t.id === "suomi" && <ContribBars highlight={["old"]}
        rows={(() => { const d = t.detail as unknown as { year: number; levels: Record<string, Record<string, Record<string, number>>> }; const L = d.levels["FI"]!, a = L["2008"]!, b = L[String(d.year)]!;
          return [["build", "Investoinnit ja koulutus"], ["maint", "Sosiaaliturva ilman vanhuutta"], ["unemp", "– josta työttömyys"], ["old", "Vanhuus"]].map(([k, label]) => ({ id: k!, label: label!, fi: b[k!]!, se: a[k!]!, diff: Math.round((b[k!]! - a[k!]!) * 10) / 10 })); })()}
        caption="Suomen julkiset menot, muutos 2008 → 2024, %-yks. BKT:sta" />}
      {h.id === "h56" && t.id === "rekisteri" && <BeveridgeChart years={(t.detail as unknown as { years: Record<string, { u: number; v: number }> }).years} />}
      {h.id === "h57" && t.id === "toimialat" && <ContribBars highlight={[]}
        rows={(t.detail as unknown as { rows: { id: string; fi: number; dk: number }[] }).rows.map((r) => ({ id: r.id, label: { C: "Teollisuus", F: "Rakentaminen", G: "Kauppa", H: "Kuljetus", I: "Majoitus ja ravitsemus", J: "Informaatio", M: "Asiantuntijapalvelut", N: "Hallinto- ja tukipalvelut" }[r.id] ?? r.id, fi: r.fi, se: r.dk, diff: Math.round((r.dk - r.fi) * 10) / 10 })).sort((a, b) => a.diff - b.diff)}
        caption="syntyneiden ja kuolleiden yritysten työlliset, % työllisistä, Tanska − Suomi, %-yks." />}
      {h.id === "h53" && t.id === "menot" && <SpendBars rows={((h.tests[1]!.detail as unknown as { rows: { geo: string; act: number; ue: number }[] }).rows).filter((r) => r.act >= 300)} />}
      {h.id === "h54" && t.id === "siirtyma" && <LinesChart from={2008} to={2019} event={2012} eventLabel="ensimmäiset päättyvät" min={0}
        lines={Object.entries((t.detail as unknown as { benefit: Record<string, Record<string, number>> }).benefit).filter(([k]) => k.endsWith("M_GE24")).map(([k, v]) => ({ label: { DK: "Tanska", FI: "Suomi", SE: "Ruotsi" }[k.split("|")[0]!] ?? k, s: Object.entries(v).map(([y, x]) => [Number(y), x] as [number, number]), main: k.startsWith("DK") }))}
        caption="Etuutta saavien osuus vähintään 24 kk työttömänä olleista, % (Eurostat lfsa_ugadra)." />}
      {h.id === "h55" && <LinesChart from={2011} to={2024} event={2018} eventLabel="aktiivimalli" min={20}
        lines={Object.entries((t.detail as unknown as { annual: Record<string, [number, number][]> }).annual).map(([c, s]) => ({ label: { FI: "Suomi", SE: "Ruotsi", DK: "Tanska" }[c] ?? c, s, main: c === "FI" }))}
        caption="Työttömistä seuraavalla neljänneksellä töissä, % (lfsi_long_q, vuosikeskiarvo). Vuodesta 2021 uusi menetelmä." />}
      {h.id === "h50" && t.id === "koulutus" && <ContribBars highlight={[]}
        rows={Object.entries((t.detail as unknown as { edu: Record<string, { FI: number; DK: number }> }).edu).filter(([e]) => e !== "TOTAL").map(([e, v]) => ({ id: e, label: { "ED0-2": "Perusaste", ED3_4: "Keskiaste", "ED5-8": "Korkea-aste" }[e] ?? e, fi: v.FI, se: v.DK, diff: Math.round((v.FI - v.DK) * 10) / 10 }))}
        caption="pitkäaikaistyöttömien osuus työttömistä 2021–2025, Suomi − Tanska, %-yks." />}
      {h.id === "h50" && t.id === "palkkakayra" && <WageCurve fit={(t.detail as unknown as { fit: Record<string, { b: number; pts: [number, number, number][] }> }).fit} />}
      {h.id === "h49" && t.id === "seutu-annos" && <SeutuDots rows={(t.detail as unknown as { rows: SeutuRow[] }).rows} />}
      {h.id === "h48" && t.id === "tihea-alue" && <DensityDots rows={(t.detail as unknown as { rows: DensRow[] }).rows} />}
      {h.id === "h47" && <ContribBars highlight={[]}
        rows={(t.detail as unknown as { rows: { id: string; vFI: number; vDK: number }[] }).rows.map((r) => ({ id: r.id, label: { C: "Teollisuus", F: "Rakentaminen", G: "Kauppa", H: "Kuljetus", I: "Majoitus ja ravitsemus", J: "Informaatio", M: "Asiantuntijapalvelut", N: "Hallinto- ja tukipalvelut" }[r.id] ?? r.id, fi: r.vFI, se: r.vDK, diff: Math.round((r.vDK - r.vFI) * 100) / 100 })).sort((a, b) => a.diff - b.diff)}
        caption="avointen työpaikkojen aste 2010–2019, Tanska − Suomi, %-yks. (− = Tanskassa vähemmän)" />}
      {h.id === "h14" && t.id === "katkos" && <BreakChart detail={t.detail as Break} cfg={{ trend: [1976, 1987], win: [1988, 1991], from: 1960, label: "laki voimaan 1/1988", ticks: [1960, 1976, 1988, 2000, 2025], zeroTicks: [0, 1, 2, 3], caption: "Avioerot 1 000 asukasta kohden (StatFin 121v). Katkoviiva: vuosien 1976–1987 trendi jatkettuna. Poikkeama 1988–1991 oli suurempi kuin kaikissa tavallisissa jaksoissa." }} />}
      {h.id === "h13" && t.id === "suomi" && <DecouplingChart detail={t.detail as { co2: [number, number][]; gdp: [number, number][] }} />}
      {h.id === "h12" && t.id === "toisto" && <CountryCorr h="h12" detail={t.detail as Pooled & Rc} />}
      {(h.id === "h8" || h.id === "h9") && t.id === "toisto" && <CountryCorr h={h.id} detail={t.detail as Pooled & Rc} />}
      {h.id === "h7" && t.id === "ajoitus" && <SuicideChart detail={t.detail as Suicide} />}
      {h.id === "h6" && t.id === "katkos" && <BreakChart detail={t.detail as Break} />}
      {h.id === "h6" && t.id === "hinta" && <PriceChart price={(t.detail as { realPrice: [number, number][] }).realPrice} mort={(h.tests[0]!.detail as Break).series} />}
      {h.id === "h5" && t.id === "ikaluokat" && <CohortChart detail={t.detail as Cohorts} />}
      {t.id === "esikoisika" && <CohortChart detail={t.detail as Cohorts} outcomeLabel="Esikoisia naista kohden 30 ikävuoteen mennessä (20–29-v.)" scale={100} unit="/100" zero={false}
        note={`Jos huono tulovaihe lykkäisi perheen perustamista, alemman käyrän pitäisi painua laman ikäluokkien ja finanssikriisin ikäluokkien kohdalla trendin alle. Testissä molemmista poistettiin ikäluokkien suora trendi. Esikoiset 40 ikävuoteen mennessä: r = ${nf((t.detail as { by40: { r: number } }).by40.r)}.`} />}
      {(h.id === "h1f" || h.id === "h1g") && (t.id === "hinnat" || t.id === "korot" || t.id === "tulot" || t.id === "luotto") && <HousingDots h={h.id} id={t.id} detail={t.detail as Housing} />}
    </li>
  );
}

type Rc = { r: number; n: number; lag: number; p: number };
type Replication = { countries: Record<string, Rc>; pooled: Rc; others: Rc };

function CountryDots({ detail }: { detail: Replication }) {
  const rows: [string, Rc, boolean][] = [
    ["Suomi", detail.countries["FI"]!, false],
    ["Ruotsi", detail.countries["SE"]!, false],
    ["Norja", detail.countries["NO"]!, false],
    ["Tanska", detail.countries["DK"]!, false],
    ["Kaikki yhdessä", detail.pooled, true],
    ["Ilman Suomea", detail.others, true],
  ];
  const W = 520, L = 110, R = 500, ROW = 20;
  const x = (r: number) => L + ((r + 1) / 1.4) * (R - L); // −1 … 0,4
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${rows.length * ROW + 24}`} className="h-auto w-full min-w-[420px] max-w-xl" role="img"
        aria-label={rows.map(([n, c]) => `${n} r ${nf(c.r)}`).join(", ")}>
        <line x1={x(0)} x2={x(0)} y1={4} y2={rows.length * ROW + 4} stroke="var(--foreground)" strokeOpacity={0.5} />
        {rows.map(([name, c, pooled], i) => {
          const y = 14 + i * ROW;
          return (
            <g key={name}>
              <text x={L - 8} y={y + 4} textAnchor="end" className={`text-[11px] ${pooled ? "fill-foreground font-semibold" : "fill-muted-foreground"}`}>{name}</text>
              <line x1={x(0)} x2={x(c.r)} y1={y} y2={y} stroke="var(--primary)" strokeOpacity={0.35} strokeWidth={2} />
              <circle cx={x(c.r)} cy={y} r={pooled ? 5.5 : 4} fill={c.p < 0.05 ? "var(--primary)" : "var(--card)"} stroke="var(--primary)" strokeWidth={1.5} />
              <text x={x(c.r) - 8} y={y + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{nf(c.r)}</text>
            </g>
          );
        })}
        {[-1, -0.5, 0].map((t) => <text key={t} x={x(t)} y={rows.length * ROW + 20} textAnchor="middle" className="fill-muted-foreground text-[10px]">{nf(t, 1)}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">Korrelaatio: naisten 25–34 työttömyyden muutos ja syntyvyyden muutos 1–2 vuotta myöhemmin (sarjojen oma jatkuvuus poistettu). Täytetty pallo: p &lt; 0,05.</p>
    </div>
  );
}

type Expect = { confidence: Rc; unemployment: Rc; confidenceLong: Rc; countries: Record<string, Rc> };
type Temporary = { temporary: Rc; unemployment: Rc; partial: Rc; countries: Record<string, Rc> };
type Firstborn = { first: Rc; later: Rc; countries: Record<string, { first: Rc; later: Rc }>; check: number };

function FirstbornDots({ detail }: { detail: Firstborn }) {
  const c = detail.countries;
  return (
    <CompareDots
      rows={[
        ["Esikoiset: Suomi", c["FI"]!.first, "test", false],
        ["Esikoiset: Ruotsi", c["SE"]!.first, "test", false],
        ["Esikoiset: Norja", c["NO"]!.first, "test", false],
        ["Esikoiset: Tanska", c["DK"]!.first, "test", false],
        ["Esikoiset yhdessä", detail.first, "test", true],
        ["Myöhemmät yhdessä", detail.later, "unemp", true],
      ]}
      side="neg"
      band="H1d:n ennuste esikoisille"
      note={`Selittäjä on naisten 25–34 työttömyys. Jos H1d pitää, esikoisten pallojen pitäisi olla nollan vasemmalla puolella ja kauempana kuin myöhempien lasten. Esikoisten hedelmällisyys on laskettu TFR:stä ja esikoisten osuudesta syntyneistä; Suomen tarkan sarjan kanssa vuosimuutosten korrelaatio on ${nf(detail.check, 3)}.`}
    />
  );
}

type Housing = { predictor: Rc; employment: Rc; countries: Record<string, Rc> };
const CNAME: Record<string, string> = { FI: "Suomi", SE: "Ruotsi", NO: "Norja", DK: "Tanska" };

const DOT_LABEL: Record<string, { label: string; side: "pos" | "neg"; band: string }> = {
  hinnat: { label: "Reaalihinnat", side: "neg", band: "H1f:n ennuste: hinnat vasemmalla" },
  korot: { label: "Korko", side: "neg", band: "H1f:n ennuste: korot vasemmalla" },
  tulot: { label: "Reaalitulot", side: "pos", band: "H1g:n ennuste: tulot oikealla" },
  luotto: { label: "Velka / tulot", side: "pos", band: "H1g:n ennuste: luotto oikealla" },
};

function HousingDots({ h, id, detail }: { h: string; id: string; detail: Housing }) {
  const cfg = DOT_LABEL[id]!;
  const label = cfg.label;
  return (
    <CompareDots
      rows={[
        ...Object.entries(detail.countries).map(([c, r]) => [`${label}: ${CNAME[c]}`, r, "test", false] as DotRow),
        [`${label} yhdessä`, detail.predictor, "test", true],
        ["Työllisyys 30–34 yhdessä", detail.employment, "unemp", true],
      ]}
      side={cfg.side}
      band={cfg.band}
      note={h === "h1f"
        ? "Jos H1f pitäisi, asuntomarkkinoiden pallojen pitäisi olla nollan vasemmalla puolella vähintään yhtä kaukana kuin työllisyyden pallo on oikealla."
        : "Jos H1g pitäisi, pallojen pitäisi olla nollan oikealla puolella vähintään yhtä kaukana kuin työllisyyden pallo. Maittainen tulos on kunkin maan vahvimmalla viiveellä, yhdistetty yhteisellä viiveellä."}
    />
  );
}

type Pooled = { predictor: Rc; countries: Record<string, Rc> };
const toDots = (d: Pooled, label: string): DotRow[] => [
  ...Object.entries(d.countries).map(([c, r]) => [`${label}: ${CNAME[c]}`, r, "test", false] as DotRow),
  ["Ruotsi + Tanska", d.predictor, "test", true],
];

function SimpleDots({ rows, side, band, note }: { rows: DotRow[]; side: "pos" | "neg"; band: string; note: string }) {
  return <CompareDots rows={rows} side={side} band={band} note={note} lead="Korrelaatio:" />;
}

type SvC = { d63: Rc; d62: Rc; d62Countries: Record<string, Rc> };
function ServicesVsCash({ detail }: { detail: SvC }) {
  return (
    <CompareDots
      rows={[
        ["Palvelut (D63) yhdessä", detail.d63, "test", true],
        ["Rahaetuudet (D62) yhdessä", detail.d62, "unemp", true],
        ...Object.entries(detail.d62Countries).map(([c, r]) => [`Rahaetuudet: ${CNAME[c]}`, r, "unemp", false] as DotRow),
      ]}
      side="neg"
      band="H4:n ennuste: palvelut vasemmalla, rahaetuudet oikealla"
      lead="Korrelaatio:"
      note="Työttömyyden muutos ja menojen reaalikasvu 1–2 vuotta myöhemmin, Suomi, Ruotsi ja Tanska. Jos H4 pitäisi, rahaetuuksien pallojen pitäisi olla palvelujen oikealla puolella."
    />
  );
}

type Persist = { r: number; n: number; neff: number; p: number; countries: Record<string, { r: number; n: number } | null> };
function PersistenceDots({ detail }: { detail: Persist }) {
  const rows: DotRow[] = [
    ...Object.entries(detail.countries).filter(([, v]) => v).map(([c, v]) => [CNAME[c]!, { r: v!.r, n: v!.n, lag: 3, p: 1 }, "test", false] as DotRow),
    ["Neljä maata yhdessä", { r: detail.r, n: detail.n, lag: 3, p: detail.p }, "test", true],
  ];
  return (
    <CompareDots rows={rows} side="pos" band="H5:n ennuste: oikealla" lead="Korrelaatio:"
      note={`Työttömyyden muutos vuonna t ja pitkäaikaistyöttömien osuuden muutos vuodesta t vuoteen t + 3. Maittaisille ei laskettu p-arvoa, koska havaintoja on vähän (Norja ${detail.countries["NO"]?.n ?? 0}). Yhdistetyn p-arvo efektiivisellä otoskoolla ${detail.neff}.`} />
  );
}

type Cohorts = { r: number; p: number; n: number; per5: number; rows: { born: number; exposure: number; outcome: number }[]; women: { r: number }; men: { r: number } };

function CohortChart({ detail, outcomeLabel = "Työllisyys 33–37-vuotiaana miinus 30–44-vuotiaat samoina vuosina, %-yks.", scale = 1, unit = "", zero = true, note }: {
  detail: Cohorts; outcomeLabel?: string; scale?: number; unit?: string; zero?: boolean; note?: string;
}) {
  const rows = detail.rows;
  const W = 620, L = 46, R = 600, H1 = 120, H2 = 120;
  const b0 = rows[0]!.born, b1 = rows.at(-1)!.born;
  const x = (b: number) => L + ((b - b0) / (b1 - b0)) * (R - L);
  const ex = rows.map((r) => r.exposure), ou = rows.map((r) => r.outcome * scale);
  const y1 = (v: number) => 12 + (1 - (v - 0) / (Math.max(...ex) + 1)) * (H1 - 28);
  const omin = zero ? Math.min(...ou, -1.5) : Math.min(...ou) - 1, omax = zero ? Math.max(...ou, 0.6) : Math.max(...ou) + 1;
  const y2 = (v: number) => H1 + 12 + (1 - (v - omin) / (omax - omin)) * (H2 - 34);
  const lama = rows.filter((r) => r.born >= 1969 && r.born <= 1975);
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H1 + H2}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img"
        aria-label={`Ikäluokat ${b0}–${b1}: työttömyys työmarkkinoille tullessa ja työllisyysero 33–37-vuotiaana`}>
        <rect x={x(1969) - 6} y={4} width={x(1975) - x(1969) + 12} height={H1 + H2 - 24} fill="var(--primary)" fillOpacity={0.07} />
        <text x={x(1972)} y={H1 + H2 - 26} textAnchor="middle" className="fill-primary text-[10px]">laman ikäluokat</text>
        <text x={L} y={10} className="fill-muted-foreground text-[10px]">Työttömyys (25–54 v), kun ikäluokka oli 21–24-vuotias, %</text>
        {rows.map((r) => <rect key={r.born} x={x(r.born) - 5} y={y1(r.exposure)} width={10} height={y1(0) - y1(r.exposure)} fill="var(--muted-foreground)" fillOpacity={0.55} />)}
        <text x={L} y={H1 + 8} className="fill-muted-foreground text-[10px]">{outcomeLabel}</text>
        {zero && <line x1={L} x2={R} y1={y2(0)} y2={y2(0)} stroke="var(--foreground)" strokeOpacity={0.4} />}
        {(zero ? [0] : [Math.round(Math.min(...ou)), Math.round(Math.max(...ou))]).map((t) => (
          <text key={t} x={L - 6} y={y2(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t}{unit}</text>
        ))}
        <path d={rows.map((r, i) => `${i ? "L" : "M"}${x(r.born).toFixed(1)},${y2(r.outcome * scale).toFixed(1)}`).join(" ")} fill="none" stroke="var(--primary)" strokeWidth={2.2} />
        {lama.map((r) => <circle key={r.born} cx={x(r.born)} cy={y2(r.outcome * scale)} r={3} fill="var(--primary)" />)}
        {[...new Set([b0, 1970, 1975, 1980, 1985, 1990, b1])].filter((t) => t >= b0 && t <= b1).map((t) => <text key={t} x={x(t)} y={H1 + H2 - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">
        Syntymävuosi vaaka-akselilla. {note ?? `Jos huono tulovaihe jättäisi pysyvän jäljen, alemman käyrän pitäisi painua alas laman ikäluokkien kohdalla. Testissä molemmista poistettiin ikäluokkien suora trendi. Naiset r = ${nf(detail.women.r)}, miehet r = ${nf(detail.men.r)}.`}
      </p>
    </div>
  );
}

type Break = { dev: number; pct: number; percentile: number; placebo: number; above: number; series: [number, number][] };

type BreakCfg = { trend: [number, number]; win: [number, number]; from: number; label: string; ticks: number[]; zeroTicks: number[]; caption: string };
const ALCOHOL_BREAK: BreakCfg = { trend: [1992, 2003], win: [2004, 2007], from: 1985, label: "veronalennus 3/2004", ticks: [1985, 1995, 2004, 2015, 2025], zeroTicks: [0, 20, 40], caption: "" };

function BreakChart({ detail, cfg = ALCOHOL_BREAK }: { detail: Break; cfg?: BreakCfg }) {
  const pts = detail.series.filter(([y]) => y >= cfg.from);
  const pre = detail.series.filter(([y]) => y >= cfg.trend[0] && y <= cfg.trend[1]);
  const n = pre.length;
  const mx = pre.reduce((a, p) => a + p[0], 0) / n, my = pre.reduce((a, p) => a + Math.log(p[1]), 0) / n;
  const b = pre.reduce((a, p) => a + (p[0] - mx) * (Math.log(p[1]) - my), 0) / pre.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  const trend = (y: number) => Math.exp(my + b * (y - mx));
  const W = 620, H = 200, L = 40, R = 600, TOP = 12, BOT = 170;
  const x0 = pts[0]![0], x1 = pts.at(-1)![0];
  const x = (y: number) => L + ((y - x0) / (x1 - x0)) * (R - L);
  const hi = Math.max(...pts.map((p) => p[1])) * 1.05, lo = 0;
  const y = (v: number) => BOT - ((v - lo) / (hi - lo)) * (BOT - TOP);
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img"
        aria-label={`Alkoholiperäinen kuolleisuus ${x0}–${x1}, trendi 1992–2003 jatkettuna vuoteen 2007`}>
        <rect x={x(cfg.win[0])} y={TOP} width={x(cfg.win[1]) - x(cfg.win[0])} height={BOT - TOP} fill="var(--primary)" fillOpacity={0.08} />
        <text x={x(cfg.win[0]) + 3} y={TOP + 10} className="fill-primary text-[10px]">{cfg.label}</text>
        <path d={[cfg.trend[0], cfg.win[1]].map((yr, i) => `${i ? "L" : "M"}${x(yr)},${y(trend(yr))}`).join(" ")} fill="none" stroke="var(--muted-foreground)" strokeDasharray="5 4" strokeWidth={1.5} />
        <path d={pts.map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(v).toFixed(1)}`).join(" ")} fill="none" stroke="var(--primary)" strokeWidth={2.2} />
        {cfg.zeroTicks.filter((t) => t < hi).map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t}</text>)}
        {cfg.ticks.map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      {cfg.caption ? <p className="text-xs text-muted-foreground">{cfg.caption}</p> : <p className="text-xs text-muted-foreground">
        Alkoholiperäiset taudit ja alkoholimyrkytykset, ikävakioitu kuolleisuus / 100 000 (StatFin 11ay). Katkoviiva: vuosien 1992–2003 trendi jatkettuna. Poikkeama 2004–2007 oli suurempi kuin {detail.above}:ssä {detail.placebo} tavallisesta jaksosta; kirjattu raja oli 95 %.
      </p>}
    </div>
  );
}

function PriceChart({ price, mort }: { price: [number, number][]; mort: [number, number][] }) {
  const W = 620, H = 200, L = 40, R = 560, TOP = 14, BOT = 168;
  const X0 = price[0]![0], X1 = price.at(-1)![0];
  const x = (y: number) => L + ((y - X0) / (X1 - X0)) * (R - L);
  const m = mort.filter(([y]) => y >= X0 && y <= X1);
  const base = (s: [number, number][]) => { const b = s.find(([y]) => y === 2003)![1]; return s.map(([y, v]) => [y, (v / b) * 100] as [number, number]); };
  const P = base(price), M = base(m);
  const all = [...P, ...M].map((p) => p[1]);
  const lo = Math.min(...all) - 5, hi = Math.max(...all) + 5;
  const y = (v: number) => BOT - ((v - lo) / (hi - lo)) * (BOT - TOP);
  const line = (s: [number, number][]) => s.map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`Alkoholin reaalihinta ja alkoholikuolleisuus ${X0}–${X1}, 2003 = 100`}>
        <line x1={L} x2={R} y1={y(100)} y2={y(100)} stroke="var(--foreground)" strokeOpacity={0.3} />
        <text x={L - 6} y={y(100) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">100</text>
        <line x1={x(2004)} x2={x(2004)} y1={TOP} y2={BOT} stroke="var(--primary)" strokeDasharray="3 3" />
        <path d={line(P)} fill="none" stroke="var(--foreground)" strokeOpacity={0.7} strokeWidth={1.8} />
        <path d={line(M)} fill="none" stroke="var(--primary)" strokeWidth={2.2} />
        {(() => {
          const yp = y(P.at(-1)![1]), ym = y(M.at(-1)![1]);
          const gap = Math.abs(yp - ym) < 13 ? (13 - Math.abs(yp - ym)) / 2 : 0;
          const up = yp <= ym ? -1 : 1;
          return (
            <>
              <text x={R + 4} y={yp + 4 + up * gap} className="fill-foreground text-[11px]">reaalihinta</text>
              <text x={R + 4} y={ym + 4 - up * gap} className="fill-primary text-[11px] font-semibold">kuolleisuus</text>
            </>
          );
        })()}
        {[X0, 2004, 2008, 2012, 2018, X1].map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">Alkoholijuomien reaalihinta (kuluttajahintaindeksi 02.1 / kokonaisindeksi, StatFin 15b5) ja alkoholikuolleisuus, molemmat 2003 = 100. Hinta laski 2004 ja nousi veronkorotusten myötä 2008–2014.</p>
    </div>
  );
}

type Suicide = { series: [number, number][]; unemployment: [number, number][]; men: Rc; women: Rc };

function SuicideChart({ detail }: { detail: Suicide }) {
  const S = detail.series.filter(([y]) => y <= 2018), U = detail.unemployment;
  const W = 620, H = 200, L = 44, R = 560, TOP = 14, BOT = 168;
  const X0 = 1975, X1 = 2018;
  const x = (y: number) => L + ((y - X0) / (X1 - X0)) * (R - L);
  const sMax = Math.max(...S.map((p) => p[1])) * 1.05, uMax = Math.max(...U.map((p) => p[1])) * 1.05;
  const ys = (v: number) => BOT - (v / sMax) * (BOT - TOP), yu = (v: number) => BOT - (v / uMax) * (BOT - TOP);
  const line = (s: [number, number][], f: (v: number) => number) => s.map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${f(v).toFixed(1)}`).join(" ");
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label="Itsemurhat 25–64-vuotiailla ja työttömyysaste 1975–2018">
        <rect x={x(1991)} y={TOP} width={x(1994) - x(1991)} height={BOT - TOP} fill="var(--primary)" fillOpacity={0.07} />
        <text x={x(1991) + 3} y={BOT - 4} className="fill-primary text-[10px]">lama</text>
        <path d={line(U, yu)} fill="none" stroke="var(--foreground)" strokeOpacity={0.6} strokeWidth={1.6} strokeDasharray="5 3" />
        <path d={line(S, ys)} fill="none" stroke="var(--primary)" strokeWidth={2.2} />
        {(() => {
          const a = ys(S.at(-1)![1]), b = yu(U.at(-1)![1]);
          const g = Math.abs(a - b) < 13 ? (13 - Math.abs(a - b)) / 2 : 0, d = a <= b ? -1 : 1;
          return (
            <>
              <text x={R + 4} y={a + 4 + d * g} className="fill-primary text-[11px] font-semibold">itsemurhat</text>
              <text x={R + 4} y={b + 4 - d * g} className="fill-foreground text-[11px]">työttömyys</text>
            </>
          );
        })()}
        {[0, 500, 1000].map((t) => <text key={t} x={L - 6} y={ys(t) + 4} textAnchor="end" className="fill-primary text-[10px]">{t}</text>)}
        {[1975, 1985, 1990, 1995, 2005, 2018].map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">Itsemurhat 25–64-vuotiailla, lukumäärä (StatFin 11by, punainen asteikko) ja työttömyysaste (työvoimatutkimuksen historiallinen sarja, katkoviiva, oma asteikko). Miehet r = {nf(detail.men.r)}, naiset r = {nf(detail.women.r)}.</p>
    </div>
  );
}

function CountryCorr({ h, detail }: { h: string; detail: Pooled & Rc }) {
  const pooledLabel = h === "h9" ? "Neljä maata yhdessä" : "Ruotsi + Norja + Tanska";
  const rows: DotRow[] = [
    ...Object.entries(detail.countries).map(([c, r]) => [CNAME[c]!, r, h !== "h9" && c === "FI" ? "unemp" : "test", false] as DotRow),
    [pooledLabel, detail, "test", true],
  ];
  const cfg = {
    h8: { side: "pos" as const, band: "H8:n ennuste: oikealla", note: "Alkoholin myynnin muutos ja itsemurhakuolleisuuden muutos samana tai seuraavana vuonna (Eurostat 1995–2023). Suomi näytetään vertailuksi; yhdistetty luku on ilman Suomea." },
    h9: { side: "neg" as const, band: "H9:n ennuste: vasemmalla", note: "Masennuslääkkeiden käytön muutos ja itsemurhakuolleisuuden muutos samana tai seuraavana vuonna (2001–2023)." },
    h12: { side: "neg" as const, band: "H12:n ennuste: vasemmalla", note: "Työttömyyden muutos ja tieliikennekuolemien muutos samana tai seuraavana vuonna (Eurostat 2000–2024). Suomi näytetään vertailuksi; yhdistetty luku on ilman Suomea." },
  }[h as "h8" | "h9" | "h12"];
  return <CompareDots rows={rows} side={cfg.side} lead="Korrelaatio:" band={cfg.band} note={cfg.note} />;
}

function NeetChart({ a18, a21 }: { a18: [number, number][]; a21: [number, number][] }) {
  const S18 = a18.filter(([y]) => y >= 2000), S21 = a21.filter(([y]) => y >= 2000);
  const pre = S18.filter(([y]) => y >= 2011 && y <= 2022);
  const n = pre.length, mx = pre.reduce((a, p) => a + p[0], 0) / n, my = pre.reduce((a, p) => a + p[1], 0) / n;
  const b = pre.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pre.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  const tr = (y: number) => my + b * (y - mx);
  const W = 620, H = 200, L = 40, R = 560, TOP = 14, BOT = 168;
  const x = (y: number) => L + ((y - 2000) / 24) * (R - L);
  const hi = Math.max(...S21.map((p) => p[1]), ...S18.map((p) => p[1])) * 1.1;
  const y = (v: number) => BOT - (v / hi) * (BOT - TOP);
  const line = (s: [number, number][]) => s.map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label="Ei opiskele eikä ole töissä: osuus 18- ja 21-vuotiaista 2000–2024">
        <rect x={x(2022.5)} y={TOP} width={x(2024) - x(2022.5) + 6} height={BOT - TOP} fill="var(--primary)" fillOpacity={0.08} />
        <text x={x(2022.5) - 4} y={TOP + 10} textAnchor="end" className="fill-primary text-[10px]">laajennuksen ikäluokat 18-vuotiaina</text>
        <path d={line(S21)} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.5} />
        <path d={`M${x(2011)},${y(tr(2011))} L${x(2024)},${y(tr(2024))}`} fill="none" stroke="var(--foreground)" strokeOpacity={0.5} strokeDasharray="5 4" />
        <path d={line(S18)} fill="none" stroke="var(--primary)" strokeWidth={2.2} />
        <text x={R + 4} y={y(S18.at(-1)![1]) + 4} className="fill-primary text-[11px] font-semibold">18-v.</text>
        <text x={R + 4} y={y(S21.at(-1)![1]) + 4} className="fill-muted-foreground text-[11px]">21-v.</text>
        {[0, 10, 20].filter((t) => t < hi).map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t} %</text>)}
        {[2000, 2005, 2010, 2015, 2021, 2024].map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">Ei opiskele eikä ole töissä (työttömät ja muut työvoiman ulkopuolella olevat), osuus ikäluokasta 31.12. (StatFin 115c). Katkoviiva: 18-vuotiaiden trendi 2011–2022 jatkettuna. 21-vuotiaat eivät olleet uudistuksen piirissä.</p>
    </div>
  );
}

function ChecksTable({ detail }: { detail: { b: number; p: number; checks: Record<string, { b: number; p: number }> } }) {
  const c = detail.checks;
  const rows: [string, string, { b: number; p: number }][] = [
    ["Päätesti", "osuus vuotta aiemmin", { b: detail.b, p: detail.p }],
    ["R1 Ennakkotesti", "osuus kaksi vuotta myöhemmin (ei voi vaikuttaa)", c["lead"]!],
    ["R2 Aluekohtaiset trendit", "jokaiselle maakunnalle oma kehityssuunta", c["trends"]!],
    ["R3 Poikkeusvuodet pois", "ilman 2015–2017 ja 2022–2024", c["excluded"]!],
  ];
  return (
    <div className="mt-2 overflow-x-auto">
      <table className="w-full min-w-[440px] max-w-2xl text-sm">
        <thead><tr className="text-left text-xs text-muted-foreground"><th className="font-medium">Malli</th><th className="font-medium">Selittäjä</th><th className="font-medium">Kerroin</th><th className="font-medium">p</th></tr></thead>
        <tbody>
          {rows.map(([a, b, v]) => (
            <tr key={a} className="border-t"><td className="py-1">{a}</td><td className="text-xs">{b}</td><td className="tabular-nums">{v.b > 0 ? "+" : ""}{nf(v.b)}</td><td className="tabular-nums">{nf(v.p, 3)}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 text-xs text-muted-foreground">Kerroin: Suomen kansalaisten työllisyysasteen muutos (%-yks.), kun ulkomaan kansalaisten osuus on 1 %-yks. suurempi kuin muualla. Ennakkotestin yhtä suuri kerroin ja trendien jälkeen katoava yhteys osoittavat, että yhteys syntyy alueiden pitkistä kehityssuunnista.</p>
    </div>
  );
}

function DecouplingChart({ detail }: { detail: { co2: [number, number][]; gdp: [number, number][] } }) {
  const X0 = 1970, X1 = 2022;
  const idx = (s: [number, number][]) => { const b = s.find(([y]) => y === 2005)![1]; return s.filter(([y]) => y >= X0 && y <= X1).map(([y, v]) => [y, (v / b) * 100] as [number, number]); };
  const C = idx(detail.co2), G = idx(detail.gdp);
  const W = 620, H = 200, L = 40, R = 560, TOP = 14, BOT = 168;
  const x = (y: number) => L + ((y - X0) / (X1 - X0)) * (R - L);
  const all = [...C, ...G].map((p) => p[1]);
  const lo = Math.min(...all) - 5, hi = Math.max(...all) + 5;
  const y = (v: number) => BOT - ((v - lo) / (hi - lo)) * (BOT - TOP);
  const line = (s: [number, number][]) => s.map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label="Suomen BKT ja hiilidioksidipäästöt 1970–2022, 2005 = 100">
        <line x1={x(2005)} x2={x(2005)} y1={TOP} y2={BOT} stroke="var(--primary)" strokeDasharray="3 3" />
        <line x1={L} x2={R} y1={y(100)} y2={y(100)} stroke="var(--foreground)" strokeOpacity={0.3} />
        <text x={L - 6} y={y(100) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">100</text>
        <path d={line(G)} fill="none" stroke="var(--foreground)" strokeOpacity={0.7} strokeWidth={1.8} />
        <path d={line(C)} fill="none" stroke="var(--primary)" strokeWidth={2.2} />
        <text x={R + 4} y={y(G.at(-1)![1]) + 4} className="fill-foreground text-[11px]">BKT</text>
        <text x={R + 4} y={y(C.at(-1)![1]) + 4} className="fill-primary text-[11px] font-semibold">CO₂</text>
        {[1970, 1980, 1990, 2005, 2022].map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">Suomi: BKT (Maddison) ja alueperusteiset hiilidioksidipäästöt (OWID), 2005 = 100. Vuosivaihtelut kulkevat yhdessä, mutta pitkä suunta erkanee 2000-luvun puolivälistä.</p>
    </div>
  );
}

function EuroBars({ detail, what }: { detail: { diff: [number, number][] }; what: string }) {
  const D = detail.diff.filter(([y]) => y <= 2019);
  const W = 620, H = 170, L = 40, R = 600, TOP = 10, BOT = 140;
  const x0 = D[0]![0], x1 = D.at(-1)![0];
  const bw = (R - L) / (x1 - x0 + 1);
  const x = (y: number) => L + (y - x0) * bw;
  const m = Math.max(...D.map((p) => Math.abs(p[1])), 1) * 1.1;
  const y = (v: number) => (TOP + BOT) / 2 - (v / m) * ((BOT - TOP) / 2);
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label="Suomen inflaatio miinus Ruotsin, Tanskan ja Norjan keskiarvo vuosittain 1997–2019">
        <line x1={L} x2={R} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeOpacity={0.4} />
        {D.map(([yr, v]) => (
          <rect key={yr} x={x(yr) + 2} y={Math.min(y(v), y(0))} width={bw - 4} height={Math.abs(y(v) - y(0))}
            fill={yr === 2002 ? "var(--primary)" : "var(--muted-foreground)"} fillOpacity={yr === 2002 ? 1 : yr === 2001 || yr === 2003 ? 0.6 : 0.35} />
        ))}
        {[-1, 0, 1].map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t > 0 ? "+" : ""}{t}</text>)}
        {[1997, 2002, 2010, 2019].map((t) => <text key={t} x={x(t) + bw / 2} y={H - 12} textAnchor="middle" className={`text-[10px] ${t === 2002 ? "fill-primary font-semibold" : "fill-muted-foreground"}`}>{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">{what} vuosimuutos Suomessa miinus Ruotsin, Tanskan ja Norjan keskiarvo, %-yks. (Eurostat, yhdenmukaistettu kuluttajahintaindeksi). Punainen: 2002, euron käyttöönotto.</p>
    </div>
  );
}

function ProhibitionChart({ detail, what }: { detail: { series: [number, number][] }; what: string }) {
  const S = detail.series.filter(([y]) => y <= 1960);
  const W = 620, H = 180, L = 44, R = 600, TOP = 14, BOT = 148;
  const x0 = S[0]![0], x1 = S.at(-1)![0];
  const x = (y: number) => L + ((y - x0) / (x1 - x0)) * (R - L);
  const hi = Math.max(...S.map((p) => p[1])) * 1.1;
  const y = (v: number) => BOT - (v / hi) * (BOT - TOP);
  const mean = (a: number, b: number) => { const v = S.filter(([yy]) => yy >= a && yy <= b).map((p) => p[1]); return v.reduce((s, z) => s + z, 0) / v.length; };
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`${what} 100 000 asukasta kohden ${x0}–${x1}`}>
        <rect x={x(1939)} y={TOP} width={x(1945) - x(1939)} height={BOT - TOP} fill="var(--muted)" />
        <text x={x(1942)} y={TOP + 10} textAnchor="middle" className="fill-muted-foreground text-[10px]">sodat</text>
        <line x1={x(1932.3)} x2={x(1932.3)} y1={TOP} y2={BOT} stroke="var(--primary)" strokeDasharray="3 3" />
        <text x={x(1932.3) + 4} y={TOP + 10} className="fill-primary text-[10px]">kieltolaki kumottiin 4/1932</text>
        {[[1927, 1931], [1933, 1937]].map(([a, b]) => <line key={a} x1={x(a!)} x2={x(b!)} y1={y(mean(a!, b!))} y2={y(mean(a!, b!))} stroke="var(--foreground)" strokeOpacity={0.6} strokeWidth={2} />)}
        <path d={S.map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(v).toFixed(1)}`).join(" ")} fill="none" stroke="var(--primary)" strokeWidth={2.2} />
        {[0, Math.round(hi / 2), Math.round(hi * 0.9)].map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t}</text>)}
        {[1927, 1932, 1940, 1950, 1960].map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">{what} 100 000 asukasta kohden, poliisin tietoon tulleet (Vuorela, historiallinen rikostilasto; väkiluku StatFin 121v). Vaakaviivat: viiden vuoden keskiarvot ennen ja jälkeen kumoamisen.</p>
    </div>
  );
}

function MigrationChart({ detail }: { detail: { toSweden: [number, number][]; fromSweden: [number, number][]; unemployment: [number, number][] } }) {
  const X0 = 1945, X1 = 1992;
  const W = 620, H = 200, L = 50, R = 560, TOP = 14, BOT = 168;
  const x = (y: number) => L + ((y - X0) / (X1 - X0)) * (R - L);
  const hi = Math.max(...detail.toSweden.map((p) => p[1])) * 1.05;
  const y = (v: number) => BOT - (v / hi) * (BOT - TOP);
  const U = detail.unemployment.filter(([yy]) => yy >= X0 && yy <= X1);
  const uh = Math.max(...U.map((p) => p[1])) * 1.1;
  const yu = (v: number) => BOT - (v / uh) * (BOT - TOP);
  const line = (s: [number, number][], f: (v: number) => number) => s.filter(([yy]) => yy >= X0 && yy <= X1).map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${f(v).toFixed(1)}`).join(" ");
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label="Muutto Suomesta Ruotsiin ja Ruotsista Suomeen 1945–1992 sekä Suomen työttömyysaste">
        <path d={line(U, yu)} fill="none" stroke="var(--foreground)" strokeOpacity={0.5} strokeDasharray="5 3" strokeWidth={1.5} />
        <path d={line(detail.fromSweden, y)} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.6} />
        <path d={line(detail.toSweden, y)} fill="none" stroke="var(--primary)" strokeWidth={2.2} />
        {[0, 20000, 40000].filter((t) => t < hi).map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t.toLocaleString("fi-FI")}</text>)}
        <text x={x(1970) + 4} y={y(detail.toSweden.find(([yy]) => yy === 1970)![1]) - 4} className="fill-primary text-[11px] font-semibold">Suomesta Ruotsiin</text>
        <text x={R + 4} y={y(detail.fromSweden.at(-1)![1]) + 4} className="fill-muted-foreground text-[11px]">paluu</text>
        <text x={R + 4} y={yu(U.at(-1)![1]) + 4} className="fill-foreground text-[11px]">työttömyys</text>
        {[1945, 1960, 1970, 1980, 1992].map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">Muuttaneet henkilöt vuodessa (Korkiasaari 1993) ja Suomen työttömyysaste (katkoviiva, oma asteikko).</p>
    </div>
  );
}

function PointScatter({ pts, xLabel, yLabel, dots = false, legend, xr }: { pts: { label: string; x: number; y: number; show?: boolean; muted?: boolean }[]; xLabel: string; yLabel: string; dots?: boolean; legend?: [string, string]; xr?: [number, number] }) {
  const W = 620, H = 210, L = 50, R = 580, TOP = 18, BOT = 170;
  const nice = (v: number) => Math.ceil(Math.abs(v) / 10) * 10 * Math.sign(v);
  const x0 = xr ? xr[0] : Math.min(0, nice(Math.min(...pts.map((p) => p.x)) - 2)), x1 = xr ? xr[1] : Math.max(0, nice(Math.max(...pts.map((p) => p.x)) + 2));
  const y0 = Math.min(0, nice(Math.min(...pts.map((p) => p.y)) - 2)), y1 = Math.max(0, nice(Math.max(...pts.map((p) => p.y)) + 2));
  const x = (v: number) => L + ((v - x0) / (x1 - x0)) * (R - L);
  const y = (v: number) => BOT - ((v - y0) / (y1 - y0)) * (BOT - TOP);
  const sgn = (v: number) => { const t = Math.abs(v).toLocaleString("fi-FI"); return v > 0 ? `+${t}` : v < 0 ? `−${t}` : "0"; };
  const ticks = (a: number, b: number) => {
    const step = [0.5, 1, 2, 5, 10, 20, 50, 100].find((st) => (b - a) / st <= 6) ?? 200;
    const first = Math.ceil(a / step) * step;
    return Array.from({ length: Math.floor((b - first) / step + 1e-9) + 1 }, (_, i) => Math.round((first + i * step) * 10) / 10);
  };
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`${xLabel} ja ${yLabel}: ${pts.map((p) => `${p.label}: ${p.x} %, ${p.y} %`).join("; ")}`}>
        <line x1={L} x2={R} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeOpacity={0.4} />
        <line x1={x(0)} x2={x(0)} y1={TOP} y2={BOT} stroke="var(--foreground)" strokeOpacity={0.25} />
        {ticks(y0, y1).map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{sgn(t)}</text>)}
        {ticks(x0, x1).map((t) => <text key={t} x={x(t)} y={BOT + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{sgn(t)}</text>)}
        <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">{xLabel}</text>
        <text x={L + 4} y={TOP - 6} className="fill-muted-foreground text-[10px]">{yLabel}</text>
        {legend && <g>
          <circle cx={R - 150} cy={TOP - 9} r={4} fill="var(--primary)" /><text x={R - 142} y={TOP - 5} className="fill-muted-foreground text-[10px]">{legend[0]}</text>
          <circle cx={R - 70} cy={TOP - 9} r={4} fill="var(--muted-foreground)" fillOpacity={0.7} /><text x={R - 62} y={TOP - 5} className="fill-muted-foreground text-[10px]">{legend[1]}</text>
        </g>}
        {pts.map((p, i) => (
          <g key={`${p.label}-${i}`}>
            <circle cx={x(p.x)} cy={y(p.y)} r={dots ? 3.5 : 5} fill={p.muted ? "var(--muted-foreground)" : "var(--primary)"} fillOpacity={dots ? 0.6 : p.muted ? 0.7 : 1}><title>{`${p.label}: ${p.x} %, ${p.y} %`}</title></circle>
            {!dots && p.show !== false && <text x={x(p.x) + 8} y={y(p.y) + 4} className={p.label === "Suomi" ? "fill-primary text-[11px] font-semibold" : "fill-foreground text-[11px]"}>{p.label}</text>}
          </g>
        ))}
      </svg>
    </div>
  );
}

function WearScatter({ rows, xLabel }: { rows: { event: number; exposurePct: number; wearPct: number }[]; xLabel: string }) {
  const W = 620, H = 210, L = 50, R = 580, TOP = 14, BOT = 170;
  const x = (v: number) => L + (v / 40) * (R - L);
  const y = (v: number) => BOT - ((v + 20) / 40) * (BOT - TOP);
  const sgn = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : `${v}`);
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`${xLabel} ja viennin osuuden kuluminen: ${rows.map((r) => `${r.event}: ${r.exposurePct} %, ${r.wearPct} %`).join("; ")}`}>
        <line x1={L} x2={R} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeOpacity={0.4} />
        {[-20, -10, 0, 10, 20].map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{sgn(t)}</text>)}
        {[0, 10, 20, 30, 40].map((t) => <text key={t} x={x(t)} y={BOT + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
        <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">{xLabel}</text>
        <text x={L + 4} y={TOP + 2} className="fill-muted-foreground text-[10px]">viennin osuuden muutos t0+2 → t0+5, %</text>
        {rows.map((r) => (
          <g key={r.event}>
            <circle cx={x(r.exposurePct)} cy={y(r.wearPct)} r={5} fill="var(--primary)" />
            <text x={x(r.exposurePct) + 8} y={y(r.wearPct) + 4} className="fill-foreground text-[11px]">{r.event}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function DevalBars({ two, five }: { two: Record<string, number>; five: Record<string, number> }) {
  const ev = Object.keys(two);
  const W = 620, H = 190, L = 40, R = 600, TOP = 14, BOT = 150;
  const vals = [...Object.values(two), ...Object.values(five)];
  const lo = Math.min(-20, ...vals), hi = Math.max(...vals) + 8;
  const y = (v: number) => BOT - ((v - lo) / (hi - lo)) * (BOT - TOP);
  const gw = (R - L) / ev.length, bw = 26;
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`Viennin BKT-osuuden muutos 2 ja 5 vuodessa devalvaatiosta: ${ev.map((e) => `${e}: ${two[e]} % ja ${five[e]} %`).join("; ")}`}>
        <line x1={L} x2={R} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeOpacity={0.4} />
        {[-20, 0, 20, 40, 60].filter((t) => t >= lo && t <= hi).map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t > 0 ? `+${t}` : t < 0 ? `−${-t}` : t}</text>)}
        {ev.map((e, i) => {
          const cx = L + gw * i + gw / 2;
          return (
            <g key={e}>
              {([[two[e]!, cx - bw - 2, 0.45], [five[e]!, cx + 2, 1]] as [number, number, number][]).map(([v, x0, op]) => (
                <g key={x0}>
                  <rect x={x0} width={bw} y={Math.min(y(0), y(v))} height={Math.abs(y(v) - y(0))} fill="var(--primary)" fillOpacity={op} />
                  <text x={x0 + bw / 2} y={v >= 0 ? y(v) - 3 : y(v) + 11} textAnchor="middle" className="fill-foreground text-[10px] tabular-nums">{Math.round(v) > 0 ? "+" : Math.round(v) < 0 ? "−" : ""}{Math.abs(Math.round(v))}</text>
                </g>
              ))}
              <text x={cx} y={H - 22} textAnchor="middle" className="fill-muted-foreground text-[11px]">{e}</text>
            </g>
          );
        })}
        <rect x={L} y={H - 12} width={10} height={8} fill="var(--primary)" fillOpacity={0.45} /><text x={L + 14} y={H - 4} className="fill-muted-foreground text-[10px]">2 vuotta (H24)</text>
        <rect x={L + 110} y={H - 12} width={10} height={8} fill="var(--primary)" /><text x={L + 124} y={H - 4} className="fill-muted-foreground text-[10px]">5 vuotta</text>
      </svg>
      <p className="text-xs text-muted-foreground">Viennin BKT-osuuden muutos devalvaatiovuodesta, % (StatFin 15ai).</p>
    </div>
  );
}

function LinesChart({ lines, from, to, event, eventLabel, caption, min = 0, marks = [] }: { lines: { label: string; s: [number, number][]; main: boolean }[]; from: number; to: number; event: number; eventLabel: string; caption: string; min?: number; marks?: number[] }) {
  const W = 620, H = 200, L = 40, R = 540, TOP = 14, BOT = 168;
  const x = (yr: number) => L + ((yr - from) / (to - from)) * (R - L);
  const cut = lines.map((l) => ({ ...l, s: l.s.filter(([yr]) => yr >= from && yr <= to) }));
  const hi = Math.max(...cut.flatMap((l) => l.s.map((p) => p[1]))) * 1.05;
  const y = (v: number) => BOT - ((v - min) / (hi - min)) * (BOT - TOP);
  const raw = (hi - min) / 4, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((v) => v >= raw)!;
  const t0 = Math.ceil(min / step) * step;
  const ticks = Array.from({ length: Math.floor((hi - t0) / step) + 1 }, (_, i) => t0 + i * step);
  const ends = cut.map((l) => ({ ...l, ly: y(l.s.at(-1)![1]) })).sort((a, b) => a.ly - b.ly);
  for (let i = 1; i < ends.length; i++) if (ends[i]!.ly - ends[i - 1]!.ly < 12) ends[i]!.ly = ends[i - 1]!.ly + 12;
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={caption}>
        {min < 0 && <line x1={L} x2={R} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeOpacity={0.3} />}
        <line x1={x(event)} x2={x(event)} y1={TOP} y2={BOT} stroke="var(--primary)" strokeOpacity={0.4} strokeDasharray="3 3" />
        <text x={x(event) + 4} y={TOP + 8} className="fill-primary text-[10px]">{eventLabel}</text>
        {marks.map((m) => <g key={m}><line x1={x(m)} x2={x(m)} y1={TOP} y2={BOT} stroke="var(--primary)" strokeOpacity={0.4} strokeDasharray="3 3" />
          <text x={x(m) + 3} y={TOP + 8} className="fill-primary text-[10px]">{m}</text></g>)}
        {ticks.map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t}</text>)}
        {cut.filter((l) => !l.main).concat(cut.filter((l) => l.main)).map((l) => (
          <path key={l.label} d={l.s.map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(v).toFixed(1)}`).join(" ")} fill="none"
            stroke={l.main ? "var(--primary)" : "var(--muted-foreground)"} strokeWidth={l.main ? 2.2 : 1.4} strokeOpacity={l.main ? 1 : 0.8} />
        ))}
        {ends.map((l) => <text key={l.label} x={R + 6} y={l.ly + 4} className={l.main ? "fill-primary text-[11px] font-semibold" : "fill-muted-foreground text-[11px]"}>{l.label}</text>)}
        {[...new Set([from, event, to])].map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">{caption}</p>
    </div>
  );
}

type DotRow = [string, Rc, "test" | "unemp", boolean];

function ExpectationDots({ detail }: { detail: Expect }) {
  return (
    <CompareDots
      rows={[
        ["Luottamus: Suomi", detail.countries["FI"]!, "test", false],
        ["Luottamus: Ruotsi", detail.countries["SE"]!, "test", false],
        ["Luottamus: Tanska", detail.countries["DK"]!, "test", false],
        ["Luottamus yhdessä", detail.confidence, "test", true],
        ["Työttömyys yhdessä", detail.unemployment, "unemp", true],
      ]}
      side="pos"
      band="H1b:n ennuste luottamukselle"
      note="Jos H1b pitäisi, luottamuksen pallojen pitäisi olla nollan oikealla puolella. Norjan luottamustietoa ei ole Eurostatissa."
    />
  );
}

function TemporaryDots({ detail }: { detail: Temporary }) {
  return (
    <CompareDots
      rows={[
        ["Määräaikaisuus: Suomi", detail.countries["FI"]!, "test", false],
        ["Määräaikaisuus: Ruotsi", detail.countries["SE"]!, "test", false],
        ["Määräaikaisuus: Norja", detail.countries["NO"]!, "test", false],
        ["Määräaikaisuus: Tanska", detail.countries["DK"]!, "test", false],
        ["Määräaikaisuus yhdessä", detail.temporary, "test", true],
        ["Työttömyys yhdessä", detail.unemployment, "unemp", true],
      ]}
      side="neg"
      band="H1c:n ennuste määräaikaisuudelle"
      note={`Jos H1c pitäisi, määräaikaisuuden pallojen pitäisi olla nollan vasemmalla puolella ja vähintään yhtä kaukana kuin työttömyyden. Kun työttömyys vakioidaan, määräaikaisuuden osittaiskorrelaatio on ${nf(detail.partial.r)}.`}
    />
  );
}

function CompareDots({ rows, side, band, note, lead = "Korrelaatio: selittäjän muutos ja syntyvyyden muutos 1–2 vuotta myöhemmin, samoissa maissa ja samoina vuosina." }: { rows: DotRow[]; side: "pos" | "neg"; band: string; note: string; lead?: string }) {
  const W = 560, L = 160, R = 540, ROW = 20;
  const x = (r: number) => L + ((r + 1) / 1.6) * (R - L); // −1 … +0,6
  const H = rows.length * ROW;
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H + 40}`} className="h-auto w-full min-w-[440px] max-w-xl" role="img"
        aria-label={rows.map(([n, c]) => `${n} r ${nf(c.r)}`).join(", ")}>
        <rect x={side === "pos" ? x(0) : L} y={4} width={side === "pos" ? R - x(0) : x(0) - L} height={H} fill="var(--primary)" fillOpacity={0.06} />
        <text x={side === "pos" ? R - 4 : L + 4} y={H + 16} textAnchor={side === "pos" ? "end" : "start"} className="fill-primary text-[10px]">{band}</text>
        <line x1={x(0)} x2={x(0)} y1={4} y2={H + 4} stroke="var(--foreground)" strokeOpacity={0.5} />
        {rows.map(([name, c, kind, pooled], i) => {
          const y = 14 + i * ROW;
          const col = kind === "test" ? "var(--primary)" : "var(--foreground)";
          return (
            <g key={name}>
              <text x={L - 8} y={y + 4} textAnchor="end" className={`text-[11px] ${pooled ? "fill-foreground font-semibold" : "fill-muted-foreground"}`}>{name}</text>
              <line x1={x(0)} x2={x(c.r)} y1={y} y2={y} stroke={col} strokeOpacity={0.35} strokeWidth={2} />
              <circle cx={x(c.r)} cy={y} r={pooled ? 5.5 : 4} fill={c.p < 0.05 ? col : "var(--card)"} stroke={col} strokeWidth={1.5} />
              <text x={c.r < 0 ? x(c.r) - 8 : x(c.r) + 8} y={y + 4} textAnchor={c.r < 0 ? "end" : "start"} className="fill-muted-foreground text-[10px]">{nf(c.r)}</text>
            </g>
          );
        })}
        {[-1, -0.5, 0, 0.5].map((t) => <text key={t} x={x(t)} y={H + 34} textAnchor="middle" className="fill-muted-foreground text-[10px]">{nf(t, 1)}</text>)}
      </svg>
      <p className="text-xs text-muted-foreground">
        {lead} Täytetty pallo: p &lt; 0,05. {note}
      </p>
    </div>
  );
}

type Regions = { rank: number; of: number; did: Record<string, number>; median: number };
const REGION_NAMES: Record<string, string> = { HVA14: "Pohjois-Karjala", HVA13: "Pohjois-Savo" };

function RegionStrip({ detail }: { detail: Regions }) {
  const vals = Object.entries(detail.did);
  const lo = Math.min(...vals.map((v) => v[1])), hi = Math.max(...vals.map((v) => v[1]));
  const W = 520, L = 20, R = 500;
  const x = (v: number) => L + ((v - lo) / (hi - lo || 1)) * (R - L);
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} 74`} className="h-auto w-full min-w-[420px] max-w-xl" role="img"
        aria-label={`Verenkiertoelinten kuolleisuuden osuuden muutos 23 alueella; Pohjois-Karjala sijalla ${detail.rank}`}>
        <line x1={L} x2={R} y1={36} y2={36} stroke="var(--border)" />
        {vals.map(([k, v]) => {
          const hl = k in REGION_NAMES;
          return (
            <g key={k}>
              <circle cx={x(v)} cy={36} r={hl ? 6 : 4} fill={k === "HVA14" ? "var(--primary)" : hl ? "var(--card)" : "var(--muted-foreground)"} fillOpacity={hl ? 1 : 0.5}
                stroke={hl ? "var(--primary)" : "none"} strokeWidth={1.5} />
              {hl && <text x={x(v) < L + 50 ? x(v) - 6 : x(v)} y={k === "HVA14" ? 20 : 60} textAnchor={x(v) < L + 50 ? "start" : "middle"} className="fill-foreground text-[11px] font-semibold">{REGION_NAMES[k]}</text>}
            </g>
          );
        })}
        <text x={L} y={72} className="fill-muted-foreground text-[10px]">← suurempi lasku</text>
        <text x={R} y={72} textAnchor="end" className="fill-muted-foreground text-[10px]">pienempi lasku →</text>
      </svg>
      <p className="text-xs text-muted-foreground">Verenkiertoelinten kuolleisuuden suhde muihin tauteihin, muutos 1969–71 → 1977–86 (logaritminen), 23 hyvinvointialuetta. Pohjois-Savo oli Pohjois-Karjala-projektin vertailualue.</p>
    </div>
  );
}

function EmploymentPrediction({ p }: { p: Prediction }) {
  const obs = (NAYTTO.hypotheses.h23.tests[0]!.detail as unknown as { employment: Record<string, [number, number][]> }).employment["64"]!.filter(([yy]) => yy >= 2010);
  const last = obs.at(-1)!;
  const noEffect = Number(/b = 0\) ennuste olisi ([\d,]+)/.exec(p.basis)?.[1]?.replace(",", "."));
  const W = 620, H = 200, L = 46, R = 470, TOP = 12, BOT = 168;
  const x = (yy: number) => L + ((yy - 2010) / (p.year - 2010)) * (R - L);
  const lo = 15, hi = 60;
  const y = (v: number) => BOT - ((v - lo) / (hi - lo)) * (BOT - TOP);
  const state = predictionState(p);
  return (
    <div className="mt-4 rounded-lg border p-3">
      <h3 className="text-sm font-semibold">Päivätty ennuste · {state === "odottaa" ? "odottaa vuoden 2025 tietoa" : state === "osui" ? "osui" : "meni ohi"}</h3>
      <p className="text-xs text-muted-foreground">64-vuotiaiden työllisyysaste {p.year}: {nf(p.point, 1)} % (80 %:n väli {nf(p.lo, 1)}–{nf(p.hi, 1)}). Kirjattu {p.registered.split("-").reverse().map(Number).join(".")}. {p.basis}</p>
      <div className="mt-2 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img"
          aria-label={`64-vuotiaiden työllisyysaste 2010–${last[0]} ja ennuste ${p.year}: ${nf(p.point, 1)} % (${nf(p.lo, 1)}–${nf(p.hi, 1)})`}>
          {[20, 30, 40, 50, 60].map((t) => <text key={t} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{t}</text>)}
          <path d={obs.map(([a, v], i) => `${i ? "L" : "M"}${x(a)},${y(v)}`).join(" ")} fill="none" stroke="var(--foreground)" strokeOpacity={0.7} strokeWidth={2} />
          <path d={`M${x(last[0])},${y(last[1])} L${x(p.year)},${y(p.hi)} L${x(p.year)},${y(p.lo)} Z`} fill="var(--primary)" fillOpacity={0.15} />
          <line x1={x(p.year)} x2={x(p.year)} y1={y(p.lo)} y2={y(p.hi)} stroke="var(--primary)" strokeWidth={2} />
          <circle cx={x(p.year)} cy={y(p.point)} r={4} fill="var(--primary)" />
          <text x={x(p.year) + 8} y={y(p.point) + 4} className="fill-primary text-[11px] font-semibold">{nf(p.point, 1)}</text>
          {Number.isFinite(noEffect) && <>
            <circle cx={x(p.year)} cy={y(noEffect)} r={3.5} fill="none" stroke="var(--muted-foreground)" strokeWidth={1.5} />
            <text x={x(p.year) + 8} y={y(noEffect) + 4} className="fill-muted-foreground text-[10px]">ilman vaikutusta {nf(noEffect, 1)}</text>
          </>}
          {p.actual != null && <circle cx={x(p.year)} cy={y(p.actual)} r={5} fill="var(--foreground)" />}
          {[2010, 2015, 2020, p.year].map((t) => <text key={t} x={x(t)} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
        </svg>
      </div>
    </div>
  );
}

function PensionPredictions({ list }: { list: Prediction[] }) {
  const r = (NAYTTO.hypotheses.h79.tests[0] as unknown as { detail: { r: Record<string, number> } }).detail.r;
  const hist = Object.entries(r).map(([y, v]) => [Number(y), v] as [number, number]).filter(([y]) => y >= 2008);
  return (
    <Predictions list={list} history={hist} pad={1} start={2008} digits={1}
      label="Keskimääräinen vanhuuseläke, % keskiansiosta"
      model="Malli: vuosien 2008–2024 keskimääräinen kasvu, korjattuna takautuvien ennusteiden harhalla."
      footer="Ennuste ratkeaa, kun Eurostat julkaisee vuoden ESSPROS-tiedot (noin kaksi vuotta myöhemmin). Väli on lukittu, eikä sitä siirretä." />
  );
}

function Predictions({ list, history, last: lastIn, pad = 0.02, start = 2010, digits, label, model, footer }: {
  list: Prediction[]; history?: [number, number][]; last?: [number, number]; pad?: number; start?: number; digits?: number; label?: string; model?: string; footer?: string;
}) {
  const tfr = history ?? NAYTTO.hypotheses.h1.nordic.tfr["FI"]!.filter(([y]) => y >= 2010);
  const last = lastIn ?? (history ? history.at(-1)! : NAYTTO.hypotheses.h1.fiTfrLast);
  const nf = (v: number) => v.toLocaleString("fi-FI", { minimumFractionDigits: digits ?? 2, maximumFractionDigits: digits ?? 2 });
  const W = 620, H = 200, L = 46, R = 600, TOP = 12, BOT = 168;
  const yrs = [start, list.at(-1)!.year];
  const vals = [...tfr.map((p) => p[1]), ...list.flatMap((p) => [p.lo, p.hi]), last[1]];
  const lo = Math.min(...vals) - pad, hi = Math.max(...vals) + pad;
  const x = (y: number) => L + ((y - yrs[0]!) / (yrs[1]! - yrs[0]!)) * (R - L);
  const y = (v: number) => BOT - ((v - lo) / (hi - lo)) * (BOT - TOP);
  const obs = [...tfr.filter(([yy]) => yy < last[0]), last] as [number, number][];
  return (
    <div className="mt-4 rounded-lg border p-3">
      <h3 className="text-sm font-semibold">Päivätyt ennusteet</h3>
      <p className="text-xs text-muted-foreground">{model ?? (list[0]?.basis.startsWith("Työllisyys") ? "Malli: syntyvyyden muutos 30–34-vuotiaiden työllisyysasteen muutoksesta kaksi vuotta aiemmin." : "Malli: syntyvyyden muutos naisten 25–34 työttömyyden muutoksesta kaksi vuotta aiemmin.")}</p>
      <div className="mt-2 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px]" role="img"
          aria-label={`${label ?? "Suomen kokonaishedelmällisyysluku"} ${start}–${last[0]} ja ennusteet ${list.map((p) => `${p.year}: ${nf(p.point)} (${nf(p.lo)}–${nf(p.hi)})`).join(", ")}`}>
          {[lo + pad, (lo + hi) / 2, hi - pad].map((t, i) => (
            <text key={i} x={L - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{nf(t)}</text>
          ))}
          <path d={obs.map(([a, b], i) => `${i ? "L" : "M"}${x(a)},${y(b)}`).join(" ")} fill="none" stroke="var(--foreground)" strokeOpacity={0.7} strokeWidth={2} />
          <path d={[`M${x(last[0])},${y(last[1])}`, ...list.map((p) => `L${x(p.year)},${y(p.hi)}`), ...[...list].reverse().map((p) => `L${x(p.year)},${y(p.lo)}`), "Z"].join(" ")}
            fill="var(--primary)" fillOpacity={0.15} />
          <path d={[`M${x(last[0])},${y(last[1])}`, ...list.map((p) => `L${x(p.year)},${y(p.point)}`)].join(" ")} fill="none" stroke="var(--primary)" strokeWidth={2} strokeDasharray="5 4" />
          {list.map((p) => (
            <g key={p.id}>
              <circle cx={x(p.year)} cy={y(p.point)} r={4} fill="var(--primary)" />
              {p.actual != null && <circle cx={x(p.year)} cy={y(p.actual)} r={5} fill="var(--foreground)" />}
              <text x={x(p.year)} y={y(p.lo) + 14} textAnchor="middle" className="fill-primary text-[10px]">{nf(p.point)}</text>
            </g>
          ))}
          <text x={x(last[0])} y={y(last[1]) - 8} textAnchor="middle" className="fill-foreground text-[10px]">{last[0]}: {nf(last[1])}</text>
          {[start, ...[2015, 2020].filter((t) => t > start + 2), list.at(-1)!.year].map((t) => <text key={t} x={x(t)} y={H - 10} textAnchor="middle" className="fill-muted-foreground text-[10px]">{t}</text>)}
        </svg>
      </div>
      <table className="mt-2 w-full text-sm">
        <thead><tr className="text-left text-xs text-muted-foreground"><th className="font-medium">Vuosi</th><th className="font-medium">Ennuste</th><th className="font-medium">80 %:n väli</th><th className="font-medium">Peruste</th><th className="font-medium">Tila</th></tr></thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id} className="border-t align-top">
              <td className="py-1 tabular-nums">{p.year}</td>
              <td className="tabular-nums">{nf(p.point)}</td>
              <td className="tabular-nums">{nf(p.lo)}–{nf(p.hi)}</td>
              <td className="text-xs">{p.basis}</td>
              <td className="text-xs">{predictionState(p) === "odottaa" ? `odottaa (kirjattu ${p.registered.split("-").reverse().join(".")})` : predictionState(p) === "osui" ? "osui" : "meni ohi"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted-foreground">
        {footer ?? <>Pohjoismaiden yhdistetty regressio (Suomi, Ruotsi, Norja, Tanska).
        Ennuste ratkeaa, kun Tilastokeskus julkaisee vuoden syntyvyyden (ennakkotieto keväällä).</>} Ohi mennyt ennuste heikentää hypoteesia, osunut voi nostaa sen vahvasti tuetuksi.
      </p>
    </div>
  );
}

function BeveridgeChart({ years }: { years: Record<string, { u: number; v: number }> }) {
  const pts = Object.entries(years).map(([y, p]) => ({ y: Number(y), ...p })).filter((p) => p.y <= 2019);
  const W = 620, L = 50, R = 600, T = 12, B = 220, H = 262;
  const x = (u: number) => L + ((u - 8) / (14 - 8)) * (R - L), y = (v: number) => B - ((v - 0.8) / (2.6 - 0.8)) * (B - T);
  const nf = (v: number, d = 1) => v.toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d });
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`Beveridge-käyrä 2009–2019: ${pts.map((p) => `${p.y} työttömiä ${nf(p.u)} %, avoimia ${nf(p.v, 2)} %`).join("; ")}`}>
        {[1, 1.5, 2, 2.5].map((v) => <g key={v}><line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke="var(--border)" /><text x={L - 6} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{nf(v)} %</text></g>)}
        {[8, 10, 12, 14].map((u) => <text key={u} x={x(u)} y={B + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{u} %</text>)}
        <path d={pts.map((p, i) => `${i ? "L" : "M"}${x(p.u)} ${y(p.v)}`).join("")} fill="none" stroke="var(--primary)" strokeWidth={2} strokeOpacity={0.7} />
        {pts.map((p) => {
          const early = p.y <= 2011, late = p.y >= 2015;
          return (
            <g key={p.y}>
              <circle cx={x(p.u)} cy={y(p.v)} r={4.5} fill={late ? "var(--primary)" : "var(--foreground)"} fillOpacity={early || late ? 0.9 : 0.35} />
              <text x={x(p.u) + 7} y={y(p.v) + (p.y === 2010 ? 12 : -5)} className="fill-muted-foreground text-[10px]">{p.y}</text>
            </g>
          );
        })}
        <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">työttömät työnhakijat, % työvoimasta (vaaka) · avoimet työpaikat, % työvoimasta (pysty) · työnvälitystilasto</text>
      </svg>
    </div>
  );
}

function SpendBars({ rows }: { rows: { geo: string; act: number; ue: number }[] }) {
  const sorted = [...rows].sort((a, b) => b.act - a.act);
  const W = 620, L = 110, R = 520, rh = 18, TOP = 6, max = Math.max(...sorted.map((r) => r.act));
  const H = TOP + sorted.length * rh + 26, x = (v: number) => L + (v / max) * (R - L);
  const n = (v: number) => v.toLocaleString("fi-FI");
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`Aktiiviset työttömyysmenot työtöntä kohden: ${sorted.map((r) => `${COUNTRY_FI[r.geo] ?? r.geo} ${n(r.act)}`).join("; ")}`}>
        {sorted.map((r, i) => {
          const hl = r.geo === "FI" || r.geo === "DK", y = TOP + i * rh;
          return (
            <g key={r.geo}>
              <text x={L - 8} y={y + 13} textAnchor="end" className={`text-[11px] ${hl ? "fill-foreground font-semibold" : "fill-muted-foreground"}`}>{COUNTRY_FI[r.geo] ?? r.geo}</text>
              <rect x={L} y={y + 3} width={x(r.act) - L} height={13} rx={2} fill={r.geo === "FI" ? "var(--primary)" : "var(--foreground)"} fillOpacity={hl ? 0.85 : 0.3} />
              <text x={x(r.act) + 4} y={y + 13} className="fill-muted-foreground text-[10px]">{n(r.act)} · {r.ue.toLocaleString("fi-FI")} %</text>
            </g>
          );
        })}
        <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">aktiiviset työttömyysmenot työtöntä kohden, PPS/v · työllistyneet neljänneksessä, % (2010–2019; maat ≥ 300)</text>
      </svg>
    </div>
  );
}

function WageCurve({ fit }: { fit: Record<string, { b: number; pts: [number, number, number][] }> }) {
  const W = 620, L = 46, R = 600, T = 12, B = 230, H = 270;
  const x = (u: number) => L + ((u - 2) / (16 - 2)) * (R - L), y = (g: number) => B - ((g + 2) / (4 + 2)) * (B - T);
  const nf2 = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toLocaleString("fi-FI", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const line = (c: string) => {
    const p = fit[c]!.pts, mu = p.reduce((a, q) => a + q[1], 0) / p.length, mg = p.reduce((a, q) => a + q[2], 0) / p.length, b = fit[c]!.b;
    const us = p.map((q) => q[1]), u0 = Math.min(...us), u1 = Math.max(...us);
    return { x1: x(u0), y1: y(mg + b * (u0 - mu)), x2: x(u1), y2: y(mg + b * (u1 - mu)) };
  };
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`Palkkakäyrä: Suomi kulmakerroin ${nf2(fit["FI"]!.b)}, Tanska ${nf2(fit["DK"]!.b)}`}>
        {[-2, 0, 2, 4].map((v) => <g key={v}><line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke="var(--border)" strokeOpacity={v === 0 ? 1 : 0.6} /><text x={L - 6} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{v > 0 ? "+" : v < 0 ? "−" : ""}{Math.abs(v)} %</text></g>)}
        {[4, 8, 12, 16].map((u) => <text key={u} x={x(u)} y={B + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{u} %</text>)}
        {(["DK", "FI"] as const).map((c) => (
          <g key={c}>
            {fit[c]!.pts.map(([yr, u, g]) => <circle key={yr} cx={x(u)} cy={y(g)} r={3.5} fill={c === "FI" ? "var(--primary)" : "var(--foreground)"} fillOpacity={c === "FI" ? 0.8 : 0.35} />)}
            <line {...line(c)} stroke={c === "FI" ? "var(--primary)" : "var(--foreground)"} strokeOpacity={c === "FI" ? 1 : 0.6} strokeWidth={2} />
          </g>
        ))}
        <text x={x(15.8)} y={y(-1.2)} textAnchor="end" className="fill-foreground text-[10px] font-semibold">Suomi {nf2(fit["FI"]!.b)}</text>
        <text x={x(15.8)} y={y(-1.7)} textAnchor="end" className="fill-muted-foreground text-[10px]">Tanska {nf2(fit["DK"]!.b)}</text>
        <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">työttömyysaste (vaaka) ja reaaliansion vuosimuutos palkansaajaa kohden (pysty), 1997–2019</text>
      </svg>
    </div>
  );
}

type SeutuRow = { id: string; name: string; u: number; v: number; vu: number; ltu: number };
function SeutuDots({ rows }: { rows: SeutuRow[] }) {
  const W = 620, L = 46, R = 600, T = 12, B = 230, H = 270, lo = 0.03, hi = 0.6;
  const lx = (v: number) => L + ((Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * (R - L);
  const y = (v: number) => B - ((v - 10) / (40 - 10)) * (B - T);
  const LABEL = new Set(["SK011", "SK064", "SK023", "SK171", "SK142"]);
  const pct = (v: number) => v.toLocaleString("fi-FI", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img"
        aria-label={`Seutukunnat: avoimet paikat työtöntä kohden ja pitkäaikaistyöttömien osuus. ${rows.filter((r) => LABEL.has(r.id)).map((r) => `${r.name} ${r.vu.toLocaleString("fi-FI")} paikkaa, ${pct(r.ltu)} %`).join("; ")}`}>
        {[10, 20, 30, 40].map((v) => <g key={v}><line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke="var(--border)" /><text x={L - 6} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{v} %</text></g>)}
        {[0.05, 0.1, 0.2, 0.5].map((v) => <text key={v} x={lx(v)} y={B + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{v.toLocaleString("fi-FI")}</text>)}
        {[...rows].sort((a, b) => b.u - a.u).map((r) => {
          const hl = r.id === "SK011";
          return <circle key={r.id} cx={lx(r.vu)} cy={y(r.ltu)} r={Math.max(2.5, Math.sqrt(r.u) / 18)} fill={hl ? "var(--primary)" : "var(--foreground)"} fillOpacity={hl ? 0.85 : 0.25} />;
        })}
        {rows.filter((r) => LABEL.has(r.id)).map((r) => (
          <text key={r.id} x={lx(r.vu) + (r.id === "SK011" ? 18 : 8)} y={y(r.ltu) + (r.id === "SK064" ? -8 : r.id === "SK171" ? 12 : 4)} className={`text-[10px] ${r.id === "SK011" ? "fill-foreground font-semibold" : "fill-muted-foreground"}`}>{r.name} {pct(r.ltu)}</text>
        ))}
        <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">avoimet paikat työtöntä kohden (log-asteikko) · pitkäaikaistyöttömät % työttömistä · 66 seutukuntaa 2010–2019, pallon koko = työttömät</text>
      </svg>
    </div>
  );
}

type DensRow = { geo: string; name: string; c: string; dens: number; ltu: number };
function DensityDots({ rows }: { rows: DensRow[] }) {
  const W = 620, L = 46, R = 600, T = 12, B = 230, H = 270;
  const lx = (d: number) => L + ((Math.log10(d) - Math.log10(4)) / (Math.log10(1000) - Math.log10(4))) * (R - L);
  const y = (v: number) => B - ((v - 10) / (28 - 10)) * (B - T);
  const pct = (v: number) => v.toLocaleString("fi-FI", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img"
        aria-label={`Väestötiheys ja pitkäaikaistyöttömyys alueittain: ${rows.map((r) => `${r.name} ${r.dens} as./km², ${pct(r.ltu)} %`).join("; ")}`}>
        {[10, 15, 20, 25].map((v) => <g key={v}><line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke="var(--border)" /><text x={L - 6} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{v} %</text></g>)}
        {[5, 10, 20, 50, 100, 200, 500].map((d) => <text key={d} x={lx(d)} y={B + 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{d}</text>)}
        {rows.map((r) => {
          const fi = r.c === "FI", left = r.geo === "DK01" || r.geo === "DK02" || r.geo === "DK03";
          return (
            <g key={r.geo}>
              <circle cx={lx(r.dens)} cy={y(r.ltu)} r={6} fill={fi ? "var(--primary)" : "var(--foreground)"} fillOpacity={fi ? 0.9 : 0.45} />
              <text x={lx(r.dens) + (left ? -9 : 9)} y={y(r.ltu) + (r.geo === "DK04" ? 14 : r.geo === "DK03" ? 8 : r.geo === "DK02" ? 0 : 4)} textAnchor={left ? "end" : "start"}
                className={`text-[10px] ${fi ? "fill-foreground font-semibold" : "fill-muted-foreground"}`}>{r.name} {pct(r.ltu)}</text>
            </g>
          );
        })}
        <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">väestötiheys, as./km² (log-asteikko) · tumma = Suomi, vaalea = Tanska · pitkäaikaistyöttömät % työttömistä 2021–2025</text>
      </svg>
    </div>
  );
}

function ContribBars({ rows, highlight, caption = "kontribuutio kasvuun, Suomi miinus Ruotsi, %-yks. (vaalea: Nokia ja paperi, H26)" }: { rows: { id: string; label: string; fi: number; se: number; diff: number }[]; highlight: string[]; caption?: string }) {
  const W = 620, L = 230, R = 560, rh = rows.length > 15 ? 16 : 20, TOP = 6;
  const lo = Math.min(-4, ...rows.map((r) => r.diff)) * 1.35, hi = Math.max(1, ...rows.map((r) => r.diff));
  const x = (v: number) => L + ((v - lo) / (hi - lo)) * (R - L);
  const H = TOP + rows.length * rh + 26;
  const fmt = (v: number) => { const r = Math.round(v * 10) / 10; return (r > 0 ? "+" : r < 0 ? "−" : "") + Math.abs(r).toLocaleString("fi-FI", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
  return (
    <div className="mt-2 overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[460px] max-w-2xl" role="img" aria-label={`Kontribuutioero Ruotsiin toimialoittain: ${rows.map((r) => `${r.label} ${fmt(r.diff)}`).join("; ")}`}>
        {rows.map((r, i) => {
          const y = TOP + i * rh, nokia = r.id === "C17" || r.id === "C26", hl = highlight.includes(r.id);
          return (
            <g key={r.id}>
              <text x={L - 8} y={y + 13} textAnchor="end" className={`text-[11px] ${hl ? "fill-foreground font-semibold" : "fill-muted-foreground"}`}>{r.label}</text>
              <rect x={Math.min(x(0), x(r.diff))} y={y + 3} width={Math.abs(x(r.diff) - x(0))} height={13} rx={2}
                fill={hl ? "var(--primary)" : "var(--foreground)"} fillOpacity={nokia ? 0.15 : hl ? 0.85 : 0.35} />
              <text x={r.diff < 0 ? Math.min(x(0), x(r.diff)) - 4 : x(r.diff) + 4} y={y + 13} textAnchor={r.diff < 0 ? "end" : "start"} className="fill-muted-foreground text-[10px]">{fmt(r.diff)}</text>
            </g>
          );
        })}
        <line x1={x(0)} x2={x(0)} y1={TOP} y2={TOP + rows.length * rh} stroke="var(--foreground)" strokeOpacity={0.5} />
        <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">{caption}</text>
      </svg>
    </div>
  );
}

const COUNTRY_FI: Record<string, string> = {
  AT: "Itävalta", BE: "Belgia", DE: "Saksa", EE: "Viro", EL: "Kreikka", ES: "Espanja", FR: "Ranska", IE: "Irlanti", IT: "Italia", LT: "Liettua",
  LU: "Luxemburg", LV: "Latvia", MT: "Malta", NL: "Alankomaat", PT: "Portugali", SI: "Slovenia", CY: "Kypros", BG: "Bulgaria", UK: "Iso-Britannia",
  PL: "Puola", CZ: "Tšekki", HR: "Kroatia", SK: "Slovakia", CH: "Sveitsi", HU: "Unkari", RO: "Romania", NO: "Norja", IS: "Islanti", FI: "Suomi", SE: "Ruotsi", DK: "Tanska",
};
