import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BLUE, Chart, Claim, GREY, NodeTimeline, RED, SeriesNote, TEAL, fmt } from "@/components/Publication";
import { GENDER, MEN, NORDIC_TERT, REGIONS, REGION_SOURCE, TERTIARY, TERT_YEARS, WOMEN, at, regionName, spread } from "@/lib/lukijapolut";

export const Route = createFileRoute("/polku-peruskoulu")({
  head: () => ({
    meta: [
      { title: "Mitä peruskoulu-uudistus muutti? – Murrosmatriisi" },
      { name: "description", content: "Oppivelvollisuudesta peruskouluun ja keskiasteelle: miten yhteinen koulu siirsi valintoja myöhemmäksi ja mitä koulutustasolle sen jälkeen tapahtui." },
      { property: "og:title", content: "Mitä peruskoulu-uudistus muutti?" },
      { property: "og:description", content: "Yhteinen koulu siirsi koulutien valinnan myöhemmäksi. Data näyttää, kenelle ovet avautuivat ja missä nousu pysähtyi." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function RegionPicker() {
  const [k, setK] = useState("MK18");
  const s = TERTIARY[k]!, first = s[0]!, last = s.at(-1)!;
  const c0 = at(TERTIARY["SSS"]!, first[0])!, c1 = at(TERTIARY["SSS"]!, last[0])!;
  return (
    <section className="my-6 rounded-xl border p-4" aria-label="Korkeakoulutettujen osuus maakunnittain">
      <h3 className="font-display text-xl">Oma maakunta</h3>
      <label className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Valitse maakunta</span>
        <select value={k} onChange={(e) => setK(e.target.value)} className="rounded-md border bg-background px-2 py-1">
          {REGIONS.map((r) => <option key={r} value={r}>{regionName(r)}</option>)}
        </select>
      </label>
      <Chart compact label={`Korkea-asteen tutkinnon suorittaneiden osuus 18–64-vuotiaista: ${regionName(k)}, koko maa ja Uusimaa ${first[0]}–${last[0]}.`}
        yUnit="% 18–64-vuotiaista, korkea-asteen tutkinto" yMin={10}
        lines={[
          { label: regionName(k), color: RED, points: s, width: 2.8 },
          { label: "Koko maa", color: TEAL, points: TERTIARY["SSS"]!, dash: true },
          ...(k !== "MK01" ? [{ label: "Uusimaa", color: GREY, points: TERTIARY["MK01"]! }] : []),
        ]} />
      <p className="mt-2 text-sm" aria-live="polite">
        {regionName(k)}: {fmt(first[1], 1)} % vuonna {first[0]} ja {fmt(last[1], 1)} % vuonna {last[0]}. Ero koko maahan muuttui
        {" "}{fmt(first[1] - c0, 1)} → {fmt(last[1] - c1, 1)} prosenttiyksikköä.
      </p>
    </section>
  );
}

function Page() {
  const a = spread(TERT_YEARS[0]), b = spread(TERT_YEARS[1]);
  const N = NORDIC_TERT;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <Link to="/tahtikartta" search={{ kysymys: "peruskoulu" }} className="font-medium underline-offset-4 hover:underline">Lukijapolku tähtikartalla →</Link>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Rakennemuutosten sarja · lukijapolku</p>
      <h1 className="mt-1 font-display text-4xl leading-tight">Mitä peruskoulu-uudistus muutti?</h1>

      <article className="mt-4 space-y-4 leading-relaxed">
        <p className="text-lg">
          Ennen peruskoulua lapsen koulutie saattoi ratketa jo ennen kuin hän itse osasi sitä valita. Kansakoulu ja oppikoulu olivat eri
          teitä, ja se, kumpaa pitkin lapsi kulki, vaikutti siihen, mitkä ovet aukesivat myöhemmin. Peruskoulu-uudistus ei poistanut valintoja,
          mutta siirsi ne myöhemmäksi. Tämä artikkeli kysyy, mitä siitä seurasi.
        </p>

        <h2 className="pt-4 font-display text-2xl">Kaksi koulutietä</h2>
        <p>
          Vuoden 1921 oppivelvollisuus antoi kaikille lapsille yhteisen lähtökohdan: perustiedot oli hankittava. Yhteistä koulua se ei
          tarkoittanut. Kansakoulu oli kaikille, mutta jatko-opintoihin johti oppikoulu, johon pyrittiin kesken kansakoulun. Oppikoulut olivat
          usein maksullisia ja keskittyivät kaupunkeihin ja kirkonkyliin. Perheen varallisuus ja asuinpaikka vaikuttivat siis siihen,
          kuka pääsi jatkamaan.
        </p>
        <p>
          Rinnakkaiskoulu ei estänyt kaikkia nousemasta. Monelle se kuitenkin tarkoitti, että koulutien suunta valittiin lapsen puolesta
          ennen kuin tämän kiinnostuksen kohteet tai kyvyt olivat ehtineet näkyä.
        </p>

        <h2 className="pt-4 font-display text-2xl">Yksi koulu koko ikäluokalle</h2>
        <p>
          Vuoden 1968 peruskoululaki kokosi kansakoulun ja oppikoulun alaluokat yhdeksänvuotiseksi peruskouluksi. Uudistus toteutettiin
          vaiheittain 1970-luvulla, ja se ulottui koko maahan 1970-luvun loppuun mennessä. Kun koko ikäluokka kävi saman koulun, kysymys
          siirtyi peruskoulun jälkeiseen aikaan: millaiset jatkoväylät olisivat kaikkien käytössä?
        </p>
        <p>
          Keskiasteen uudistus vastasi tähän. Lukio ja ammatillinen koulutus laajenivat rinnakkaisiksi väyliksi, ja toisen asteen
          tutkinnosta tuli vähitellen työelämän vähimmäistaso. Samaan aikaan korkeakouluverkko oli laajentunut eri puolille maata.
        </p>

        <NodeTimeline title="Polku kartalla" ids={["kansakouluasetus-1866", "oppivelvollisuus-1921", "korkeakoulutuksen-massoittuminen-1960", "peruskoulu-1968", "keskiasteen-koulutusjarjestelma-1971"]} />

        <h2 className="pt-4 font-display text-2xl">Kenelle ovet aukesivat?</h2>
        <p>
          Yksi tapa nähdä muutos on katsoa, kuinka suurella osalla 30–34-vuotiaista on korkea-asteen tutkinto. Tämän ikäiset ovat yleensä
          ehtineet opiskella loppuun, joten luku kertoo, miten koulutus on tavoittanut kunkin ikäpolven.
        </p>
        <Chart label={`Korkea-asteen tutkinnon suorittaneiden osuus 30–34-vuotiaista naisista ja miehistä ${GENDER.first}–${GENDER.last}.`}
          yUnit="% 30–34-vuotiaista" lines={[{ label: "Naiset", color: RED, points: WOMEN }, { label: "Miehet", color: BLUE, points: MEN }]} />
        <Claim status="data">
          Vuonna {GENDER.first} korkea-asteen tutkinto oli {fmt(GENDER.firstM, 1)} %:lla 30–34-vuotiaista miehistä ja {fmt(GENDER.firstW, 1)} %:lla naisista.
          Naiset ohittivat miehet {GENDER.cross}. Vuonna {GENDER.last} osuudet olivat {fmt(GENDER.lastW, 1)} % ja {fmt(GENDER.lastM, 1)} %.
        </Claim>
        <Claim status="tulkinta">
          Ensimmäiset koko peruskoulun käyneet ikäluokat olivat 30–34-vuotiaita vasta 1990-luvulla. Naisten ohitus alkoi siis jo ennen sitä,
          eikä nousua voi lukea pelkästään peruskoulun ansioksi: koulutuksen laajeneminen ja naisten työssäkäynti etenivät samaan aikaan.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Kaventuiko alueiden ero?</h2>
        <p>
          Peruskoulun tavoite oli tasata myös alueiden eroja. Maakuntien vertailu kertoo, että tutkinnon suorittaneiden osuus nousi
          kaikkialla, mutta ero kärjen ja hännän välillä ei kadonnut.
        </p>
        <Claim status="data">
          Vuonna {TERT_YEARS[0]} korkea-asteen tutkinto oli {fmt(a.lo, 1)} %:lla 18–64-vuotiaista ({a.loName}) ja {fmt(a.hi, 1)} %:lla ({a.hiName}).
          Vuonna {TERT_YEARS[1]} vastaavat luvut olivat {fmt(b.lo, 1)} % ({b.loName}) ja {fmt(b.hi, 1)} % ({b.hiName}). Suhteellinen ero
          kaventui ({fmt(a.ratio, 1)}-kertaisesta {fmt(b.ratio, 1)}-kertaiseksi), mutta prosenttiyksikköinä ero pysyi lähes samana
          ({fmt(a.diff, 1)} → {fmt(b.diff, 1)}).
        </Claim>
        <RegionPicker />
        <Claim status="tulkinta">
          Luku kertoo, missä tutkinnon suorittaneet asuvat, ei sitä, missä he ovat opiskelleet. Kun koulutetut muuttavat kasvukeskuksiin,
          alueiden ero voi säilyä, vaikka koulutus olisi tasa-arvoistunut. Muutosta käsittelee{" "}
          <Link to="/polku-kaupungistuminen" className="underline underline-offset-2">kaupungistumisen polku</Link>.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Nousu pysähtyi</h2>
        <p>
          Peruskoulu ja keskiaste nostivat Suomen koulutustason nopeasti. 2010-luvulla nousu kuitenkin pysähtyi, ja muut Pohjoismaat
          jatkoivat ohi.
        </p>
        <Chart label={`Korkea-asteen tutkinto 25–34-vuotiailla: Suomi ja Ruotsin, Tanskan ja Norjan vaihteluväli ${N.rows[0]!.year}–${N.last.year}.`}
          shade={[N.lockStart, N.last.year]} yMin={10} yUnit="% 25–34-vuotiaista · korostettu: lukkojakso"
          band={{ lo: N.rows.map((r) => [r.year, r.lo]), hi: N.rows.map((r) => [r.year, r.hi]), label: "Ruotsi, Tanska ja Norja (pienin–suurin)" }}
          lines={[{ label: "Suomi", color: RED, points: N.rows.map((r) => [r.year, r.fi]), width: 2.8 }]} />
        <Claim status="data">
          Suomi on ollut kaikkia muita Pohjoismaita alempana vuodesta {N.lockStart}. Vuonna {N.last.year} korkea-asteen tutkinto oli
          {" "}{fmt(N.last.fi, 1)} %:lla 25–34-vuotiaista, naapureissa {fmt(N.last.lo, 0)}–{fmt(N.last.hi, 0)} %:lla. Norja on ollut muiden
          yläpuolella vielä pidempään ({N.placeboMax} vuotta), joten pitkä erillisyys ei yksin ole poikkeuksellista. Lukon vuosi on lähellä
          koulutusluokituksen muutosta (2014).{" "}
          <Link to="/paatokset" search={{ valittu: "koulutus" }} className="underline underline-offset-2">Laskentasäännöt →</Link>
        </Claim>
        <p>
          Peruskoulu-uudistus muutti sitä, missä vaiheessa ja kenen toimesta koulutien suunta valitaan. Se, kuinka pitkälle tie kantaa,
          riippuu kuitenkin myös jatko-opintojen paikoista, aloituspaikkojen jakautumisesta ja siitä, kannattaako tutkinnon jälkeen
          jäädä vai lähteä.
        </p>

        <section className="mt-6 rounded-xl border p-4 text-sm">
          <h2 className="font-display text-lg">Avoin kysymys</h2>
          <p className="mt-1">Miten jatko-opintojen saavutettavuus muuttui eri alueilla ja eri taustoista tuleville nuorille? Sivuston aineistossa on asuinalue mutta ei vanhempien koulutusta, joten taustan osuutta ei voi vielä erottaa.</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Link to="/uudistuvuuden-kuntotesti" className="font-medium underline underline-offset-4">Uudistuvuuden kuntotesti →</Link>
            <Link to="/sukupolvet" className="font-medium underline underline-offset-4">Sukupolvet →</Link>
          </p>
        </section>
        <SeriesNote>Lähteet: {REGION_SOURCE}; StatFin 12bq; Eurostat edat_lfse_03.</SeriesNote>
      </article>
    </main>
  );
}
