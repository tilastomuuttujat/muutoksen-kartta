import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Chart, Claim, NodeTimeline, RED, SeriesNote, TEAL, fmt } from "@/components/Publication";
import { INTERNAL, INTERNAL_LAST, INTERNAL_PEAK, POP_SORTED, POP_YEARS, PREDICTORS, REGIONS, REGION_SOURCE, URBAN_ROWS, popChange, regionName, rho } from "@/lib/lukijapolut";
import { URBAN } from "@/lib/varaa-lahtea";

export const Route = createFileRoute("/polku-kaupungistuminen")({
  head: () => ({
    meta: [
      { title: "Miksi Suomi muutti kaupunkeihin? – Murrosmatriisi" },
      { name: "description", content: "Maatalouden koneellistumisesta lähiöihin: miksi Suomi kaupungistui myöhään ja nopeasti, ja mikä ennusti maakuntien kasvua 1990–2025." },
      { property: "og:title", content: "Miksi Suomi muutti kaupunkeihin?" },
      { property: "og:description", content: "Kun pelto ei enää tarvinnut käsiä, ihmiset lähtivät. Data näyttää, milloin muutto oli kiivaimmillaan ja mikä erottaa kasvaneet maakunnat." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Predictors() {
  const [id, setId] = useState(PREDICTORS[0]!.id);
  const p = PREDICTORS.find((x) => x.id === id)!;
  const r = rho(p);
  const pts = REGIONS.map((k) => ({ k, x: p.value(k), y: popChange(k) }));
  const W = 460, H = 260, L = 52, R = 14, T = 12, B = 34;
  const xs = pts.map((q) => q.x), ys = pts.map((q) => q.y);
  const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys) / 10) * 10, y1 = Math.ceil(Math.max(...ys) / 10) * 10;
  const sx = (v: number) => L + ((v - x0) / (x1 - x0)) * (W - L - R), sy = (v: number) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  const strength = Math.abs(r) >= 0.6 ? "vahva" : Math.abs(r) >= 0.3 ? "kohtalainen" : "heikko";
  return (
    <section className="my-6 rounded-xl border p-4" aria-label="Mikä ennusti maakunnan kasvua">
      <h3 className="font-display text-xl">Mikä ennusti maakunnan kasvua?</h3>
      <p className="mt-1 text-sm text-muted-foreground">Väkiluvun muutos {POP_YEARS[0]}–{POP_YEARS[1]} pystyakselilla. Valitse, mitä vaaka-akselilla verrataan.</p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Vertailtava tekijä">
        {PREDICTORS.map((q) => (
          <button key={q.id} type="button" role="radio" aria-checked={q.id === id} onClick={() => setId(q.id)}
            className={`rounded-full border px-3 py-1 text-sm ${q.id === id ? "border-foreground bg-foreground text-background" : "hover:bg-muted"}`}>{q.label}</button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-3 h-auto w-full max-w-xl" role="img" aria-label={`${p.label} ja väkiluvun muutos maakunnittain; järjestyskorrelaatio ${fmt(r, 2)}.`}>
        {[y0, 0, y1].map((v) => <g key={v}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} className="stroke-border" strokeWidth={v === 0 ? 1.5 : 1} /><text x={L - 4} y={sy(v) + 4} textAnchor="end" className="fill-muted-foreground text-[14px]">{fmt(v)} %</text></g>)}
        {[x0, (x0 + x1) / 2, x1].map((v) => <text key={v} x={sx(v)} y={H - 10} textAnchor="middle" className="fill-muted-foreground text-[14px]">{fmt(v, v % 1 ? 1 : 0)}</text>)}
        {pts.map((q) => (
          <g key={q.k}>
            <title>{`${regionName(q.k)}: ${fmt(q.x, 1)} · väkiluku ${q.y > 0 ? "+" : ""}${fmt(q.y, 1)} %`}</title>
            <circle cx={sx(q.x)} cy={sy(q.y)} r={6} fill={q.y >= 0 ? TEAL : RED} opacity={0.8} />
            {(q.k === "MK01" || q.k === "MK18" || q.k === "MK06" || q.k === "MK10") && <text x={sx(q.x) > W - 110 ? sx(q.x) - 9 : sx(q.x) + 9} y={sy(q.y) + 4} textAnchor={sx(q.x) > W - 110 ? "end" : "start"} className="fill-foreground text-[13px]">{regionName(q.k)}</text>}
          </g>
        ))}
      </svg>
      <p className="text-xs text-muted-foreground">Vaaka-akseli: {p.label.toLowerCase()}, {p.unit}. 18 maakuntaa, Ahvenanmaa pois.</p>
      <p className="mt-2 text-sm font-semibold" aria-live="polite">Järjestyskorrelaatio ρ = {fmt(r, 2)}: {strength} {r >= 0 ? "myönteinen" : "kielteinen"} yhteys.</p>
    </section>
  );
}

function Page() {
  const rs = Object.fromEntries(PREDICTORS.map((p) => [p.id, rho(p)]));
  const top = POP_SORTED[0]!, bottom = POP_SORTED.at(-1)!;
  const grow = POP_SORTED.filter((x) => x.change > 0).length;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <Link to="/tahtikartta" search={{ kysymys: "kaupungistuminen" }} className="font-medium underline-offset-4 hover:underline">Lukijapolku tähtikartalla →</Link>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Rakennemuutosten sarja · lukijapolku</p>
      <h1 className="mt-1 font-display text-4xl leading-tight">Miksi Suomi muutti kaupunkeihin?</h1>

      <article className="mt-4 space-y-4 leading-relaxed">
        <p className="text-lg">
          Suomi kaupungistui myöhään ja nopeasti. Muutos ei alkanut kaupungeista vaan maaseudulta: kun tila tarvitsi entistä vähemmän
          käsiä, ihmisten oli etsittävä toimeentulonsa muualta. Kaupunki tarjosi työtä, mutta asettuminen edellytti myös asuntoa.
        </p>

        <h2 className="pt-4 font-display text-2xl">Kun pelto ei enää tarvinnut käsiä</h2>
        <p>
          Sodan jälkeen traktorit, puimurit ja lypsykoneet yleistyivät. Sama työ tehtiin vähemmällä väellä, ja pienten tilojen
          toimeentulo kävi tiukemmaksi. Maatalouden rakennemuutos vähensi tiloja vuosikymmenten ajan. Samaan aikaan teollisuus ja palvelut
          kasvoivat kaupungeissa ja Ruotsissa. Maaseudulla vähentynyt työ ja muualla avautuneet työpaikat vetivät samaan suuntaan.
        </p>
        <NodeTimeline title="Polku kartalla" ids={["muuttorajoitukset-1817", "maatalouden-koneellistuminen-1945", "maatalouden-rakennemuutos-1959", "kaupungistuminen", "ruotsiin_muutto", "lahiot"]} />

        <h2 className="pt-4 font-display text-2xl">Muutto oli kiivaimmillaan 1970-luvulla</h2>
        <Chart label={`Kuntien välinen muutto tuhatta asukasta kohden ${INTERNAL[0]![0]}–${INTERNAL_LAST[0]}.`} yUnit="kuntien välisiä muuttoja / 1 000 asukasta"
          shade={[1965, 1980]} lines={[{ label: "Kuntien välinen muutto", color: RED, points: INTERNAL }]} />
        <Claim status="data">
          Kuntien välinen muutto oli suhteessa väkilukuun suurimmillaan {INTERNAL_PEAK[0]}: {fmt(INTERNAL_PEAK[1], 0)} muuttoa tuhatta asukasta kohden.
          Vuonna {INTERNAL_LAST[0]} luku oli {fmt(INTERNAL_LAST[1], 0)}. Muuttaminen ei siis loppunut, mutta sen suunta ja syyt muuttuivat.
          Kuntaliitokset muuttavat osan kuntien välisistä muutoista kunnan sisäisiksi, joten uusimmat luvut ovat aliarvioita.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Asunto ratkaisi asettumisen</h2>
        <p>
          Työpaikka toi muuttajan kaupunkiin, mutta jääminen edellytti kotia. Kaupunkien väestö kasvoi nopeammin kuin asuntokanta, ja
          1960–1980-luvuilla vastaus oli lähiö: elementeistä nopeasti rakennettuja asuinalueita kaupunkien reunoille. Maatalouden
          rakennemuutos näkyi lopulta kaupunkien katukuvassa.
        </p>
        <Claim status="tulkinta">Asuntotuotannon määrää ei ole vielä sivuston aineistossa, joten lähiöiden osuutta muuton mahdollistajana ei voi mitata täällä. Kuvaus perustuu kartan ilmiöön Lähiörakentamisen aikakausi 1965–1985.</Claim>

        <h2 className="pt-4 font-display text-2xl">Myöhään ja vähemmän kuin naapurit</h2>
        <Chart label={`Kaupunkiväestön osuus: Suomi ja Ruotsin, Tanskan ja Norjan vaihteluväli ${URBAN_ROWS[0]!.year}–${URBAN_ROWS.at(-1)!.year}.`}
          shade={[URBAN.lockStart, URBAN.last.year]} yMin={40} yUnit="kaupunkiväestön osuus, % · korostettu: lukkojakso"
          band={{ lo: URBAN_ROWS.map((r) => [r.year, r.lo]), hi: URBAN_ROWS.map((r) => [r.year, r.hi]), label: "Ruotsi, Tanska ja Norja (pienin–suurin)" }}
          lines={[{ label: "Suomi", color: RED, points: URBAN_ROWS.map((r) => [r.year, r.fi]), width: 2.8 }]} />
        <Claim status="data">
          Nopeasta muutosta huolimatta Suomi on ollut kaikkia muita Pohjoismaita vähemmän kaupungistunut vuodesta {URBAN.lockStart},
          {" "}{URBAN.years} vuotta yhtäjaksoisesti. Vuonna {URBAN.last.year} kaupungeissa asui {fmt(URBAN.last.fi, 0)} % suomalaisista ja
          {" "}{fmt(URBAN.last.lo, 0)}–{fmt(URBAN.last.hi, 0)} % naapurimaiden asukkaista. Taustaa:{" "}
          <Link to="/varaa-lahtea" className="underline underline-offset-2">Kenellä on varaa lähteä työn perässä?</Link>
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Mikä erottaa kasvaneet maakunnat?</h2>
        <p>
          1990-luvulta lähtien kaupungistuminen on jatkunut maakuntien välisenä erona. {POP_YEARS[0]}–{POP_YEARS[1]} väkiluku kasvoi{" "}
          {grow} maakunnassa 18:sta. Eniten kasvoi {top.name} ({fmt(top.change, 0)} %), eniten väheni {bottom.name} ({fmt(bottom.change, 0)} %).
          Mikä lähtötilanne ennusti kasvua?
        </p>
        <Predictors />
        <Claim status="data">
          Vuoden 1990 korkeakoulutettujen osuus ennusti kasvua parhaiten (ρ = {fmt(rs["tert1990"]!, 2)}). Myös vuoden 1990 työllisyysaste
          (ρ = {fmt(rs["emp1990"]!, 2)}) ja työttömyysaste (ρ = {fmt(rs["unemp1990"]!, 2)}) olivat yhteydessä kasvuun. Vuoden 2024
          työllisyysaste ei enää juuri ole (ρ = {fmt(rs["emp2024"]!, 2)}).
        </Claim>
        <Claim status="tulkinta">
          Kun työikäiset muuttavat pois, jäljelle jäävien työllisyysaste voi nousta: lähtijät eivät näy työttöminä. Siksi tämän päivän
          työllisyysaste kertoo huonosti, minne muutetaan. Yhteys on kuvaileva, eikä se kerro syytä. 18 maakuntaa on pieni joukko, ja
          koulutus, työllisyys ja kaupunkien koko kulkevat pitkälti yhdessä.
        </Claim>

        <section className="mt-6 rounded-xl border p-4 text-sm">
          <h2 className="font-display text-lg">Avoin kysymys</h2>
          <p className="mt-1">
            Kuinka paljon eri alueiden muuttoa selittivät työpaikat, asuntotarjonta tai muut tekijät? Aineisto ei vielä erota niitä:
            työpaikat ja koulutus kulkevat yhdessä, eikä asuntotuotantoa ole mukana. Seuraava askel olisi lisätä asuntojen valmistuminen
            maakunnittain ja testata ennalta kirjatulla säännöllä.
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Link to="/paatokset" search={{ valittu: "maa" }} className="font-medium underline underline-offset-4">Päätöksen pitkä kaari →</Link>
            <Link to="/vaeston-kuntotesti" className="font-medium underline underline-offset-4">Väestön kuntotesti →</Link>
          </p>
        </section>
        <SeriesNote>Lähteet: {REGION_SOURCE}; StatFin 11ad; Gapminder/Maailmanpankki.</SeriesNote>
      </article>
    </main>
  );
}

