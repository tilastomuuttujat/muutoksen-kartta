import { createFileRoute, Link } from "@tanstack/react-router";
import { BLUE, Claim, GREY, NodeTimeline, OCHRE, RED, SeriesNote, Src, TEAL, fmt } from "@/components/Publication";
import {
  ABILITIES, AI_MATCHES, BLOCK, ERAS, ERA_END, ERA_NODES, ERA_START, EXAMPLE, MECHANISMS, ORGANISING, POOLS, PROGRAMMES, PROGRAMME_YEARS, ROUTES, SARDEX, SECTORS, settle,
} from "@/lib/voimavarat";

export const Route = createFileRoute("/voimavarat")({
  head: () => ({
    meta: [
      { title: "Kun rahasta on pulaa, mutta voimavaroja on käyttämättä – Murrosmatriisi" },
      { name: "description", content: "Rahapula ja resurssipula eivät ole sama asia. Neljä yhteiskunnallista kykyä, resurssipoolit ja resurssien yhteiskäytön pitkä kaari Suomessa 1850–2050." },
      { property: "og:title", content: "Kun rahasta on pulaa, mutta voimavaroja on käyttämättä" },
      { property: "og:description", content: "Tyhjiä tiloja, käyttämätöntä osaamista ja vajaakäyttöisiä koneita on, vaikka rahaa ei ole. Voisiko parempi organisointi olla investoinnin vaihtoehto?" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const TONE: Record<string, string> = { suojaava: TEAL, palauttava: BLUE, uudistava: OCHRE, rahoittava: RED };
const eur = (v: number) => `${fmt(v)} €`;

function Table({ head, rows, label }: { head: string[]; rows: string[][]; label: string }) {
  return (
    <div className="my-4 overflow-x-auto rounded-xl border">
      <table className="w-full text-sm" aria-label={label}>
        <thead className="bg-muted/60 text-left">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t align-top">
              {r.map((c, i) => i === 0 ? <th key={i} scope="row" className="px-3 py-2 text-left font-semibold">{c}</th> : <td key={i} className="px-3 py-2">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Neljä kykyä kehänä: jokainen ruokkii seuraavaa, organisointi yhdistää. */
function Abilities() {
  return (
    <section className="my-6 rounded-xl border p-4" aria-label="Neljä yhteiskunnallista kykyä">
      <ol className="grid gap-3 sm:grid-cols-2">
        {ABILITIES.map((a, i) => (
          <li key={a.id} className="rounded-lg border-l-4 bg-muted/40 p-3" style={{ borderColor: TONE[a.id] }}>
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: TONE[a.id] }}>{i + 1}. {a.name} kyky</p>
            <p className="mt-1 font-medium">{a.question}</p>
            <p className="mt-1 text-sm text-muted-foreground">{a.task}</p>
          </li>
        ))}
      </ol>
      <p className="mt-3 rounded-lg border border-dashed p-3 text-sm">
        <span className="font-semibold">Yhdistävä mekanismi · organisointi.</span> {ORGANISING} Sitä ei tarvitse pitää viidentenä kykynä:
        se on tapa, jolla neljä muuta kytkeytyvät toisiinsa.
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        Tavoiteltu myönteinen kierre: suojaaminen ehkäisee voimavarojen menetyksiä → palauttaminen tuo menetetyn takaisin → uudistaminen luo voimavaroille
        uutta käyttöä → rahoitus vahvistuu ja mahdollistaa suojaamisen.
      </p>
    </section>
  );
}

/** Kaksi tapaa vastata tarpeeseen: uusi investointi tai olemassa olevan kapasiteetin käyttö. */
function TwoRoutes() {
  const row = (title: string, steps: readonly string[], color: string) => (
    <div>
      <p className="text-sm font-semibold" style={{ color }}>{title}</p>
      <ol className="mt-1 flex flex-col gap-1 sm:flex-row sm:items-stretch">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-1">
            <span className="flex-1 rounded-md border px-2 py-1.5 text-sm" style={i > 0 && i < steps.length - 1 ? { borderColor: color } : undefined}>{s}</span>
            {i < steps.length - 1 && <span aria-hidden="true" className="hidden text-muted-foreground sm:inline">→</span>}
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <figure className="my-4 space-y-3 rounded-xl border p-4" aria-label="Kaksi tapaa vastata uuteen tarpeeseen">
      {row("Uusi investointi", ROUTES.investment, RED)}
      {row("Resurssipooli", ROUTES.pool, TEAL)}
      <figcaption className="text-xs text-muted-foreground">Alku ja loppu ovat samat. Ero on siinä, tarvitaanko väliin uutta rahaa vai parempaa yhteensovittamista.</figcaption>
    </figure>
  );
}

/** Kolmen yrityksen kehä: saatavat kumoavat toisensa. Luvut lasketaan settle()-säännöllä. */
function Netting() {
  const r = settle(EXAMPLE);
  const P: Record<string, [number, number]> = { A: [150, 44], B: [256, 206], C: [44, 206] };
  return (
    <figure className="my-4 rounded-xl border p-4" aria-label="Kolmen yrityksen keskinäisten saatavien kuittaus">
      <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,300px)_1fr]">
        <svg viewBox="0 0 300 250" className="mx-auto h-auto w-full max-w-[300px]" role="img" aria-label="Yritys A ostaa B:ltä, B ostaa C:ltä ja C ostaa A:lta, jokainen 3 000 eurolla">
          <defs><marker id="vv-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={GREY} /></marker></defs>
          {EXAMPLE.map((o) => {
            const [x1, y1] = P[o.from]!, [x2, y2] = P[o.to]!, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, out = o.from === "B" ? [0, 22] : o.from === "A" ? [44, -6] : [-44, -6];
            return (
              <g key={o.from}>
                <line x1={x1 + ux * 34} y1={y1 + uy * 34} x2={x2 - ux * 36} y2={y2 - uy * 36} stroke={GREY} strokeWidth={2} markerEnd="url(#vv-arrow)" />
                <text x={mx + out[0]!} y={my + out[1]!} textAnchor="middle" className="fill-foreground text-[13px] font-semibold">{eur(o.amount)}</text>
              </g>
            );
          })}
          {Object.entries(P).map(([k, [x, y]]) => (
            <g key={k}>
              <circle cx={x} cy={y} r={30} className="fill-background" stroke={TEAL} strokeWidth={2.5} />
              <text x={x} y={y - 2} textAnchor="middle" className="fill-muted-foreground text-[10px]">Yritys</text>
              <text x={x} y={y + 14} textAnchor="middle" className="fill-foreground text-[16px] font-semibold">{k}</text>
            </g>
          ))}
        </svg>
        <div>
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-muted/50 p-3"><dt className="text-xs text-muted-foreground">Kauppojen yhteisarvo</dt><dd className="font-display text-3xl tabular-nums">{eur(r.gross)}</dd></div>
            <div className="rounded-lg bg-muted/50 p-3"><dt className="text-xs text-muted-foreground">Ulkoisen rahan tarve kuittauksessa</dt><dd className="font-display text-3xl tabular-nums" style={{ color: TEAL }}>{eur(r.external)}</dd></div>
          </dl>
          <ul className="mt-3 space-y-1 text-sm">
            {r.positions.map((p) => {
              const owes = EXAMPLE.find((o) => o.from === p.party)!.amount, owed = EXAMPLE.find((o) => o.to === p.party)!.amount;
              return <li key={p.party} className="flex justify-between gap-2 tabular-nums"><span>Yritys {p.party}: velkaa {eur(owes)}, saatavaa {eur(owed)}</span><span className="font-semibold">netto {eur(p.balance)}</span></li>;
            })}
          </ul>
        </div>
      </div>
      <figcaption className="mt-3 text-xs text-muted-foreground">
        Havainnollistava esimerkki, jossa kehä sulkeutuu täsmälleen. Jos ketju jää auki tai summat eroavat, rahaa tarvitaan erotuksen verran. Verot, muut kulut ja
        verkoston ulkopuoliset hankinnat edellyttävät rahaa joka tapauksessa.
      </figcaption>
    </figure>
  );
}

/** Resurssien yhteiskäytön muodot samalla aikajanalla 1850–2050. */
function Eras() {
  const span = ERA_END - ERA_START;
  const tones = [TEAL, BLUE, OCHRE, GREY, RED];
  return (
    <figure className="my-4 rounded-xl border p-4" aria-label="Resurssien yhteiskäytön muodot 1850–2050">
      <div className="flex h-6 overflow-hidden rounded" aria-hidden="true">
        {ERAS.map((e, i) => (
          <span key={e.from} style={{ width: `${((e.to - e.from) / span) * 100}%`, background: e.future ? `repeating-linear-gradient(135deg, ${tones[i]} 0 6px, transparent 6px 11px)` : tones[i], opacity: e.future ? 0.8 : 1 }} />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground" aria-hidden="true"><span>{ERA_START}</span><span>1950</span><span>{ERA_END}</span></div>
      <ol className="mt-3 space-y-2 text-sm">
        {ERAS.map((e, i) => (
          <li key={e.from} className="grid grid-cols-[1rem_5.5rem_minmax(0,1fr)] items-baseline gap-2">
            <span className="h-2.5 w-2.5 self-center rounded-full" style={{ background: tones[i] }} />
            <span className="font-semibold tabular-nums">{e.from}–{e.to === 2026 ? 2025 : e.to}</span>
            <span>{e.form}{e.future && <span className="text-muted-foreground"> · ehdotus, ei ennuste</span>}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <Link to="/liikkumavara" className="font-medium underline-offset-4 hover:underline">Kun turva riittää arkeen, mutta ei elämänmuutokseen →</Link>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Hyvinvointivaltion neljä kykyä · 2026–2050</p>
      <h1 className="mt-1 font-display text-4xl leading-tight">Kun rahasta on pulaa, <span style={{ color: TEAL }}>mutta voimavaroja on käyttämättä</span></h1>

      <article className="mt-4 space-y-4 leading-relaxed">
        <p className="text-lg">
          Suomen julkinen talous on tiukoilla, ja keskustelu kääntyy nopeasti leikkauksiin ja veronkorotuksiin. Samaan aikaan yhteiskunnassa on
          tyhjiä toimitiloja, käyttämätöntä osaamista, vajaakäytössä olevia koneita ja paikallista energiantuotantoa, jota ei hyödynnetä täysin.
        </p>
        <p>
          Rahapula ja resurssipula eivät ole sama asia. Ongelma ei välttämättä ole se, että voimavaroja olisi liian vähän, vaan se, miten ne on
          organisoitu ja kuinka ne saadaan käyttöön.
        </p>
        <Claim status="tulkinta">
          Tämä artikkeli on ehdotus, ei tutkimustulos. Sivuston muista julkaisuista poiketen siinä ei ole omasta aineistosta laskettuja lukuja:
          käyttämättömän kapasiteetin määrää ei ole mitattu, eikä resurssipoolien vaikutuksia ole testattu.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Kolmas tapa kasvattaa tuotantoa</h2>
        <p>
          Talouden kasvattamista lähestytään yleensä investointien, rahoituksen ja tuottavuuden kautta. Niiden rinnalle voi nostaa olemassa
          olevien voimavarojen käyttöasteen.
        </p>
        <Table label="Kolme tapaa vahvistaa tuotannollista toimintakykyä" head={["Mekanismi", "Mitä tapahtuu?"]} rows={MECHANISMS.map((m) => [m.name, m.what])} />
        <p>
          Artikkelin kysymys koskee kolmatta riviä: kuinka paljon uutta taloudellista toimintaa voitaisiin synnyttää ilman, että tuotannollisten
          resurssien määrää tarvitsee kasvattaa?
        </p>
        <TwoRoutes />
        <p>Kyse ei ole investointien korvaamisesta, vaan sen tunnistamisesta, milloin investoinnin vaihtoehtona voi olla parempi organisointi.</p>

        <h2 className="pt-4 font-display text-2xl">Neljä kykyä, joita yhteiskunta tarvitsee</h2>
        <p>
          Hyvinvointivaltion menestystä on totuttu mittaamaan sillä, kuinka hyvin se suojaa kansalaisiaan. Tuotannon romahdus ei enää vie
          ihmiseltä henkeä tai toimeentuloa samalla tavalla kuin 1860-luvun nälkävuosina. Suojaaminen on kuitenkin vain yksi neljästä kyvystä.
        </p>
        <Abilities />
        <p>
          Sodanjälkeisinä vuosikymmeninä kaikki neljä vahvistuivat yhtä aikaa. Nykyhetken ongelma on niiden välisen tasapainon muuttuminen:
          työttömän toimeentuloa voidaan turvata vuosia ilman, että hänen osaamiselleen löytyy uutta käyttöä, ja menetettyä teollista tuotantoa
          voidaan seurata pitkään ilman, että tilalle syntyy uutta. Suojaaminen ei riitä, jos se ei lopulta palauta toimintakykyä.
        </p>
        <p className="text-sm text-muted-foreground">
          Mitattua tietoa samoista asioista: <Link to="/siirtyman-kuntotesti" className="underline underline-offset-2">Siirtymän kuntotesti</Link> (palaavatko ihmiset työhön),{" "}
          <Link to="/uudistuvuuden-kuntotesti" className="underline underline-offset-2">Uudistuvuuden kuntotesti</Link> ja{" "}
          <Link to="/velan-kuntotesti" className="underline underline-offset-2">Velan kuntotesti</Link>.
        </p>

        <h2 className="pt-4 font-display text-2xl">Resurssipoolit: tarjolla oleva ja tarvittu kohtaavat</h2>
        <p>
          Resurssipoolin perusajatus on yksinkertainen: yhdistetään tarjolla olevat resurssit niitä tarvitseviin ilman, että jokainen tarve
          edellyttää uutta investointia tai velkarahaa. Digitaalisen alustan tehtävä on saattaa nämä kaksi yhteen.
        </p>
        <Table label="Mahdollisia resurssipooleja" head={["Resurssipooli", "Toimintaperiaate", "Tavoiteltava hyöty"]} rows={POOLS.map((p) => [p.name, p.how, p.gain])} />
        <p>Sama asia neljän kyvyn kautta:</p>
        <ul className="space-y-1">
          {ABILITIES.map((a) => <li key={a.id}><strong style={{ color: TONE[a.id] }}>{a.name}:</strong> {a.pool.charAt(0).toLowerCase() + a.pool.slice(1)}</li>)}
        </ul>

        <h2 className="pt-4 font-display text-2xl">Yhdeksän tuhannen euron kaupat, joihin ei tarvita rahaa</h2>
        <p>
          Kuvitellaan kolmen paikallisen yrityksen verkosto, jossa jokainen tarvitsee toisen palvelua. Tavallisesti jokainen tarvitsisi rahaa
          maksaakseen omansa. Jos keskinäiset saatavat kuitataan toisiaan vastaan, kaikki saavat palvelunsa eikä yhdenkään tarvitse hakea rahaa
          verkoston ulkopuolelta.
        </p>
        <Netting />
        <p>
          Tällaista on tutkittu Sardiniassa toimivassa Sardex-järjestelmässä. Aineistossa oli {fmt(SARDEX.firms)} yritystä. Pelkkä keskinäisten
          saatavien kuittaus pienensi verkoston sisäisten velvoitteiden nettomäärää noin {SARDEX.clearing} prosenttia, ja vastavuoroiseen luottoon
          yhdistettynä noin {SARDEX.withCredit} prosenttia.
        </p>
        <Claim status="lähde">
          <Src href={SARDEX.url}>Fleischman, Dini & Littera 2020, Journal of Risk and Financial Management 13(12), 295</Src>. Tulos koskee verkoston
          sisäisten velvoitteiden nettomäärää, ei yritysten kokonaisvelkaa. Mekanismi on maksujen nettoutus ja pienempi käyttöpääoman tarve, ei
          rahan nopeampi kierto.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Ajatus on Suomessa vanha</h2>
        <p>
          Resurssien yhteiskäytöllä on pitkä historia. Aiemmin yhteistoiminta perustui maantieteelliseen läheisyyteen; digitaalinen teknologia
          mahdollistaa laajempien verkostojen organisoinnin. Tulevaisuuden resurssipoolit voisivat olla digitaalisen ajan osuustoimintaa.
        </p>
        <Eras />
        <Claim status="tulkinta">Aikakausien rajat ja nimet ovat kirjoittajan jäsennys. Viimeinen jakso on ehdotus mahdollisesta suunnasta, ei ennuste.</Claim>
        <NodeTimeline ids={ERA_NODES} title="Sama kaari kartan ilmiöinä" intro="Nämä ilmiöt ovat jo Muutoksen kartan aineistossa. Valitse ilmiö nähdäksesi, miten kartta sen kuvaa." />
        <p className="text-sm text-muted-foreground">
          Järjestöjen ja osuustoiminnan pitkät vaikutukset ovat yksi yhdeksästä kaaresta sivulla{" "}
          <Link to="/paatokset" className="underline underline-offset-2">Päätöksen pitkä kaari</Link>.
        </p>

        <h2 className="pt-4 font-display text-2xl">Tekoäly yhteensovittajana</h2>
        <p>
          Tekoälystä puhutaan yleensä ihmistyön korvaajana. Tässä mallissa sille tulee toinenkin tehtävä: käyttämättömien voimavarojen
          tunnistaminen ja yhteensovittaminen. Tekoälyavusteinen järjestelmä voisi yhdistää
        </p>
        <ul className="list-disc space-y-1 pl-5">{AI_MATCHES.map((m) => <li key={m}>{m}</li>)}</ul>
        <p>Näin voisi syntyä taloudellista toimintaa, joka muuten jäisi toteutumatta.</p>

        <h2 className="pt-4 font-display text-2xl">Missä tätä voisi kokeilla?</h2>
        <p>
          Eri sukupolvia yhdistävä yhteisökortteli voisi olla samalla paikallisen resurssitalouden pilotti: ei vain asuinrakennus, vaan paikka,
          jossa jaetaan
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {BLOCK.map((b) => { const [k, v] = b.split(" · "); return <li key={b} className="rounded-lg border p-3 text-sm"><span className="font-semibold">{k}</span><br /><span className="text-muted-foreground">{v}</span></li>; })}
        </ul>
        <p>
          Korttelia laajempi vaihtoehto on alueellinen pilotti, jossa ovat mukana kunta, hyvinvointialue, paikalliset yritykset, oppilaitokset,
          järjestöt ja kotitaloudet. Kokeilussa mitattaisiin, kuinka paljon olemassa olevien resurssien parempi käyttö vähentää investointitarvetta,
          synnyttää palkallista työtä, lisää palvelujen saatavuutta ja pienentää kokonaiskustannuksia. Silloin hyödyt arvioitaisiin käytännössä
          eikä oletusten perusteella.
        </p>
        <Claim status="lähde">
          Kirjoittajan mukaan energiayhteisöille on Suomessa jo lainsäädännöllinen perusta, ja vastikkeellinen vaihtotyö voi olla veronalaista
          (Verohallinto). Näitä kahta väitettä ei ole tarkistettu tätä sivua varten.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Viisi kärkihanketta vuosille {PROGRAMME_YEARS[0]}–{PROGRAMME_YEARS[1]}</h2>
        <p>
          Neljän kyvyn mallista voi johtaa konkreettisen uudistusohjelman. Ajatus on siirtyä seurausten hoitamisesta niiden syntymekanismeihin
          vaikuttamiseen. Seuraavalle hallitukselle ehdotus tarkoittaisi viittä poikkihallinnollista hanketta:
        </p>
        <ol className="space-y-2">
          {PROGRAMMES.map((p, i) => (
            <li key={p.name} className="rounded-lg border-l-4 bg-muted/40 p-3" style={{ borderColor: TONE[p.ability] }}>
              <p className="font-semibold">{i + 1}. {p.name}</p>
              <p className="text-sm">{p.task}</p>
              <p className="mt-0.5 text-xs" style={{ color: TONE[p.ability] }}>{ABILITIES.find((a) => a.id === p.ability)!.name} kyky</p>
            </li>
          ))}
        </ol>
        <p>
          Hankkeille asetettaisiin mitattavat tavoitteet, ja niitä arvioitaisiin myös pitkän aikavälin hyötyjen perusteella. Uudistavan kyvyn
          puolella valtio voisi toimia alkuvaiheen kysynnän luojana, riskien jakajana ja yhteistyön organisoijana esimerkiksi näillä aloilla:
        </p>
        <Table label="Mahdollisia tuotannon kärkialoja" head={["Kärkiala", "Tavoiteltava hyöty"]} rows={SECTORS.map((s) => [s.name, s.gain])} />
        <p>
          Rahoittavan kyvyn puolella säästöpäätöksiä arvioitaisiin koko yhteiskunnan tasolla: koulutussäästöä myös tulevan työllisyyden ja
          tuottavuuden kautta, hoivasäästöä läheisille siirtyvän työn kautta. Aito säästö syntyy, kun resurssien tarve vähenee tai samoilla
          resursseilla saadaan aikaan enemmän.
        </p>
        <Claim status="tulkinta">Hankkeet, kärkialat ja niiden kytkentä neljään kykyyn ovat kirjoittajan ehdotus. Niiden vaikutuksia ei ole arvioitu tällä sivustolla.</Claim>

        <h2 className="pt-4 font-display text-2xl">Mitä tämä ei ratkaise</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Resurssipoolit eivät pienennä olemassa olevaa julkista velkaa eivätkä poista suurten investointien rahoitustarvetta.</li>
          <li>Poolien organisointi vaatii itse rahoitusta, ylläpitoa ja vastuunkantajia.</li>
          <li>Kaikki käyttämätön kapasiteetti ei ole tarkoituksenmukaisesti hyödynnettävissä.</li>
          <li>Vapaaehtoinen vastavuoroisuus ei saa muodostua palkkatyön tai välttämättömän ammatillisen hoivan korvikkeeksi.</li>
        </ul>
        <p>
          Poolit voivat kuitenkin vähentää uuden rahoituksen tarvetta ja mahdollistaa toimintaa silloin, kun rahoituksen saatavuus on pullonkaula.
        </p>

        <h2 className="pt-4 font-display text-2xl">Kohti vuotta 2050</h2>
        <p>
          1850-luvun Suomessa ihminen oli kiinni maassa ja sadossa. Sata vuotta myöhemmin rakennettiin järjestelmä, joka suojasi ihmistä talouden
          epävarmuudelta. Sen seuraava vaihe voisi olla niiden mekanismien vahvistaminen, joilla kriisissä menetetty toimintakyky ja tuotannolliset
          voimavarat saadaan uudelleen käyttöön.
        </p>
        <p className="border-l-4 pl-4 text-lg" style={{ borderColor: TEAL }}>
          Yhteiskunnan selviytymiskykyä ei pitäisi arvioida vain sen perusteella, kuinka hyvin se kestää kriisin, vaan myös sen perusteella,
          mitä se kykenee kriisin jälkeen rakentamaan.
        </p>

        <SeriesNote>Tässä artikkelissa ei ole sivuston aineistosta laskettuja lukuja; kuittausesimerkki on laskettu näytetyistä summista.</SeriesNote>
      </article>
    </main>
  );
}
