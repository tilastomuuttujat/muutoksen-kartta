import { createFileRoute, Link } from "@tanstack/react-router";
import { BLUE, Claim, GREY, NodeTimeline, OCHRE, RED, SeriesNote, Src, TEAL, fmt } from "@/components/Publication";
import {
  ABILITY_QUESTIONS, DECILES, DECILE_YEARS, ERAS, ERA_END, ERA_NODES, ERA_START, FINDINGS, FUNCTIONS, HYPOTHETICAL, IDLE, INCOME_TAX, MISSING, NOT_SAME,
  ORGANISING_QUESTION, SCENARIO, SOURCES, STRUCTURE, TAX_2024, TAX_TYPES, TOP10, TURNS, WEALTH_GROUPS, bottomHalf, change, others, ratio, top10, workAndConsumption,
} from "@/lib/veropohja";

export const Route = createFileRoute("/veropohja")({
  head: () => ({
    meta: [
      { title: "Seuraako verotus vaurauden kertymistä? – Murrosmatriisi" },
      { name: "description", content: "Varakkain kymmenys omistaa yli puolet varallisuudesta, suurituloisin maksaa 44 % tuloveroista – ja ne ovat eri ryhmät. Hyvinvointivaltion rahoituspohjan pitkä kaari 1850–2050." },
      { property: "og:title", content: "Seuraako verotus vaurauden kertymistä?" },
      { property: "og:description", content: "Kenelle vauraus kertyy ja kuka rahoittaa hyvinvointivaltion? Varallisuus, tulot ja verot rinnakkain sekä Suomen verorakenteen muutos 1965–2024." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const TONE: Record<string, string> = { suojaava: TEAL, palauttava: BLUE, uudistava: OCHRE, rahoittava: RED };
const GROUP_TONE = { varakkain: OCHRE, suurituloisin: BLUE } as const;
const TYPE_TONE = [BLUE, GREY, RED, TEAL, OCHRE];
const pct = (v: number, d = 1) => `${fmt(v, Number.isInteger(v) && d === 1 ? 0 : d)} %`;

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
              {r.map((c, i) => i === 0 ? <th key={i} scope="row" className="px-3 py-2 text-left font-semibold">{c}</th> : <td key={i} className="px-3 py-2 tabular-nums">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Vaakapalkki asteikolla 0–max %. */
function Bar({ value, max, color, label }: { value: number; max: number; color: string; label?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-4 min-w-0 flex-1 rounded bg-muted/60">
        <div className="h-4 rounded" style={{ width: `${Math.max(0, (value / max) * 100)}%`, background: color }} />
      </div>
      <span className="w-14 shrink-0 text-right text-sm font-semibold tabular-nums">{label ?? pct(value)}</span>
    </div>
  );
}

function Key({ items }: { items: [string, string][] }) {
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map(([c, t]) => <span key={t} className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: c }} />{t}</span>)}
    </p>
  );
}

/** Ylimmän kymmenyksen osuus: varakkain ja suurituloisin kymmenys ovat eri ryhmät, joten ne näytetään erikseen. */
function TopTenth() {
  const block = (group: "varakkain" | "suurituloisin", title: string) => (
    <div>
      <p className="text-sm font-semibold" style={{ color: GROUP_TONE[group] }}>{title}</p>
      <ul className="mt-2 space-y-2">
        {TOP10.filter((t) => t.group === group).map((t) => (
          <li key={t.what}>
            <p className="text-sm">{t.what} <span className="text-xs text-muted-foreground">· {t.year}, {t.unit}</span></p>
            <Bar value={t.share} max={100} color={GROUP_TONE[group]} />
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <figure className="my-4 rounded-xl border p-4" aria-label="Ylimmän kymmenyksen osuus varallisuudesta, tuloista ja veroista">
      <div className="grid gap-6 sm:grid-cols-2">
        {block("varakkain", "Varakkain kymmenys saa tai omistaa")}
        {block("suurituloisin", "Suurituloisin kymmenys saa, maksaa tai omistaa")}
      </div>
      <figcaption className="mt-3 text-xs text-muted-foreground">
        Jos kaikki jakautuisi tasan, jokainen palkki olisi 10 %. Ryhmät, yksiköt ja vuodet eroavat: vasemmalla kotitaloudet nettovarallisuuden mukaan,
        oikealla henkilöt veronalaisten tulojen mukaan (varallisuusrivi kotitalouksittain).
      </figcaption>
    </figure>
  );
}

function Deciles() {
  const max = 55;
  return (
    <figure className="my-4 rounded-xl border p-4" aria-label={`Varallisuuskymmenysten osuus nettovarallisuudesta ${DECILE_YEARS[0]} ja ${DECILE_YEARS[1]}`}>
      <Key items={[[GREY, String(DECILE_YEARS[0])], [OCHRE, String(DECILE_YEARS[1])]]} />
      <ul className="mt-3 space-y-2">
        {DECILES.map((d, i) => (
          <li key={d.name} className="grid grid-cols-[4.5rem_minmax(0,1fr)_3.5rem] items-center gap-2">
            <span className="text-sm">{d.name}{i === 0 ? " · vähin" : i === 9 ? " · eniten" : ""}</span>
            <div className="space-y-0.5">
              <Bar value={d.y1987} max={max} color={GREY} />
              <Bar value={d.y2023} max={max} color={OCHRE} />
            </div>
            <span className="text-right text-xs tabular-nums" style={{ color: change(d) > 0 ? RED : undefined }}>{change(d) > 0 ? "+" : ""}{fmt(change(d), 1)}</span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-xs text-muted-foreground">
        Osuus kotitalouksien nettovarallisuudesta, %. Oikealla muutos prosenttiyksikköinä. Vähävaraisimmassa kymmenyksessä velkaa on enemmän kuin
        varoja, joten osuus on negatiivinen eikä palkkia näy.
      </figcaption>
    </figure>
  );
}

function IncomeTax() {
  return (
    <figure className="my-4 rounded-xl border p-4" aria-label="Osuus henkilöiden tuloista ja tuloveroista tuloryhmittäin 2024">
      <Key items={[[GREY, "Osuus tuloista"], [BLUE, "Osuus tuloveroista"]]} />
      <ul className="mt-3 space-y-3">
        {INCOME_TAX.map((g) => (
          <li key={g.name}>
            <p className="text-sm font-medium">{g.name} <span className="text-xs font-normal text-muted-foreground">· verot suhteessa tuloihin {fmt(ratio(g.tax, g.income), 2)}</span></p>
            <Bar value={g.income} max={60} color={GREY} />
            <div className="mt-0.5"><Bar value={g.tax} max={60} color={BLUE} /></div>
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-muted/50 p-3"><dt className="text-xs text-muted-foreground">Suurituloisimman kymmenyksen tuloverot</dt><dd className="font-display text-3xl tabular-nums" style={{ color: BLUE }}>{fmt(TAX_2024.top10, 1)} mrd. €</dd></div>
        <div className="rounded-lg bg-muted/50 p-3"><dt className="text-xs text-muted-foreground">Kaikkien henkilöiden tuloverot</dt><dd className="font-display text-3xl tabular-nums">{fmt(TAX_2024.total, 1)} mrd. €</dd></div>
      </dl>
    </figure>
  );
}

function Structure() {
  return (
    <figure className="my-4 rounded-xl border p-4" aria-label="Verolajien osuus Suomen kokonaisverokertymästä 1965, 1990 ja 2024">
      <ul className="space-y-3">
        {STRUCTURE.map((s) => (
          <li key={s.year} className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-2">
            <span className="font-semibold tabular-nums">{s.year}</span>
            <div className="flex h-8 overflow-hidden rounded" role="img" aria-label={`${s.year}: ${TAX_TYPES.map((t, i) => `${t} ${pct(s.shares[i]!)}`).join(", ")}`}>
              {s.shares.map((v, i) => (
                <span key={i} className="flex items-center justify-center overflow-hidden text-xs font-semibold text-white" style={{ width: `${v}%`, background: TYPE_TONE[i] }}>{v >= 8 ? fmt(v) : ""}</span>
              ))}
              <span className="bg-muted" style={{ width: `${others(s.shares)}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3"><Key items={[...TAX_TYPES.map((t, i): [string, string] => [TYPE_TONE[i]!, t]), ["var(--muted)", "Muut verot"]]} /></div>
      <figcaption className="mt-2 text-xs text-muted-foreground">Osuus kokonaisverokertymästä, %, mukana pakolliset sosiaaliturvamaksut. Tarkat luvut ovat alla taulukossa.</figcaption>
    </figure>
  );
}

function Functions() {
  return (
    <figure className="my-4 rounded-xl border p-4" aria-label="Verot taloudellisen kohteen mukaan Suomessa ja EU:ssa 2024">
      <Key items={[[TEAL, "Suomi"], [GREY, "EU-27"]]} />
      <ul className="mt-3 space-y-3">
        {FUNCTIONS.map((f) => (
          <li key={f.name}>
            <p className="text-sm font-medium">{f.name}</p>
            <Bar value={f.fi} max={60} color={TEAL} />
            <div className="mt-0.5"><Bar value={f.eu} max={60} color={GREY} /></div>
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-muted/50 p-3"><dt className="text-xs text-muted-foreground">Työ ja kulutus yhteensä, Suomi</dt><dd className="font-display text-3xl tabular-nums" style={{ color: TEAL }}>{pct(workAndConsumption("fi"))}</dd></div>
        <div className="rounded-lg bg-muted/50 p-3"><dt className="text-xs text-muted-foreground">Työ ja kulutus yhteensä, EU-27</dt><dd className="font-display text-3xl tabular-nums">{pct(workAndConsumption("eu"))}</dd></div>
      </dl>
    </figure>
  );
}

function Eras() {
  const span = ERA_END - ERA_START;
  const tones = [TEAL, BLUE, OCHRE, GREY, "#5b4a8a", RED];
  return (
    <figure className="my-4 rounded-xl border p-4" aria-label="Mitä yhteiskunta on verottanut 1850–2050">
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
            <span>{e.form}{e.future && <span className="text-muted-foreground"> · avoin kysymys, ei ennuste</span>}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Scenario() {
  const box = "rounded-md border px-3 py-2 text-sm";
  return (
    <figure className="my-4 space-y-2 rounded-xl border border-dashed p-4 text-center" aria-label="Mahdollinen kehityskulku 2026–2050">
      <p className={box}>{SCENARIO.start}</p>
      <p aria-hidden="true" className="text-muted-foreground">↓</p>
      <div className="grid gap-2 sm:grid-cols-2">{SCENARIO.branches.map((b) => <p key={b} className={box}>{b}</p>)}</div>
      <p aria-hidden="true" className="text-muted-foreground">↓</p>
      <p className={`${box} font-semibold`} style={{ borderColor: RED }}>{SCENARIO.question}</p>
      <figcaption className="text-xs text-muted-foreground">Mahdollinen kehityskulku, ei ennuste.</figcaption>
    </figure>
  );
}

function Page() {
  const top = INCOME_TAX[2];
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <Link to="/voimavarat" className="font-medium underline-offset-4 hover:underline">Kun rahasta on pulaa, mutta voimavaroja on käyttämättä →</Link>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Hyvinvointivaltion neljä kykyä · rahoituspohja 1850–2050</p>
      <h1 className="mt-1 font-display text-4xl leading-tight">Seuraako verotus <span style={{ color: OCHRE }}>vaurauden kertymistä?</span></h1>

      <article className="mt-4 space-y-4 leading-relaxed">
        <p className="text-lg">
          Varakkain kymmenys kotitalouksista omistaa {pct(top10("Nettovarallisuus", "varakkain"))} nettovarallisuudesta. Suurituloisin kymmenys henkilöistä
          maksaa {pct(top.tax)} tuloveroista. Lukuja käytetään usein toistensa vastaväitteinä, vaikka ne kuvaavat eri ihmisiä ja eri asioita.
        </p>
        <p>
          Tämä artikkeli ei kysy, onko verotus Suomessa liian kireää vai liian kevyttä. Se kysyy, kehittyvätkö vaurauden kertyminen, tulonmuodostus ja
          yhteiskunnan rahoituspohja samaan suuntaan – ja millaista taloudellista toimintaa verotuksen rakenne helpottaa tai vaikeuttaa.
        </p>
        <Claim status="lähde">
          Luvut ovat julkisista tilastoista kirjoittajan kokoamina. Niitä ei ole laskettu sivuston omasta aineistosta. Jokaisen kuvion alla kerrotaan,
          mitkä luvut tarkistettiin alkuperäislähteestä tätä sivua varten ja mitkä ovat kirjoittajan koosteen varassa.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Kaksi ylintä kymmenystä, kaksi eri joukkoa</h2>
        <p>
          Sama sana ”ylin kymmenys” tarkoittaa tilastoissa kahta eri ryhmää: niitä, joilla on eniten omaisuutta, ja niitä, joilla on suurimmat tulot.
        </p>
        <TopTenth />
        <p>
          Varakkain kymmenys omistaa yli puolet varallisuudesta mutta saa vain viidenneksen käytettävissä olevista tuloista. Suurituloisimmalla kymmenyksellä
          taas on noin {pct(top10("Nettovarallisuus", "suurituloisin"))} varallisuudesta. Ryhmät menevät osin päällekkäin, mutta eivät ole sama joukko:
        </p>
        <ul className="grid gap-2 sm:grid-cols-3">
          {NOT_SAME.map((n) => <li key={n.who} className="rounded-lg border p-3 text-sm"><span className="font-semibold">{n.who}</span><br /><span className="text-muted-foreground">{n.has}, {n.lacks}</span></li>)}
        </ul>
        <p>
          Kirjoittajan kokoaman Tilastokeskuksen tiedon mukaan lähes puolet varakkaimman kymmenyksen kotitalouksista on eläkeläistalouksia. Varallisuuden
          kertymiseen vaikuttaa siis myös elämänvaihe. Siksi suurituloisten maksamia veroja ei voi suoraan asettaa varakkaiden omistaman varallisuuden rinnalle.
        </p>
        <Claim status="lähde">
          Tarkistettu lähteestä: nettovarallisuus 52 % ja rahoitusvarallisuus 62 % (<Src href={SOURCES.wealth.url}>{SOURCES.wealth.name}</Src>); tulot, tuloverot,
          pääomatulot sekä luvut 20,5 % ja 37 % (<Src href={SOURCES.tilasto.url}>{SOURCES.tilasto.name}</Src>). Eläkeläistalouksien osuutta ei tarkistettu.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Varallisuus on keskittynyt 36 vuodessa</h2>
        <p>
          Vuonna {DECILE_YEARS[0]} varakkain kymmenys omisti {pct(DECILES[9]!.y1987)} kotitalouksien nettovarallisuudesta, vuonna {DECILE_YEARS[1]} jo{" "}
          {pct(DECILES[9]!.y2023)}. Vähävaraisimman puolikkaan osuus pieneni samalla {pct(bottomHalf("y1987"))}:sta {pct(bottomHalf("y2023"))}:iin.
        </p>
        <Deciles />
        <p>
          Kahdeksan kymmenystä yhdeksästä muusta menetti osuuttaan. Se ei tarkoita, että niiden omaisuus olisi euroissa pienentynyt: osuus kertoo
          jaosta, ei määrästä.
        </p>
        <Claim status="lähde">
          <Src href={SOURCES.deciles.url}>{SOURCES.deciles.name}</Src>, kirjoittajan kooste. Tilastokeskuksen mukaan eri vuosien tiedot eivät ole täysin
          vertailukelpoisia, koska tutkimusmenetelmä muuttui merkittävästi vuonna 2009. Vuoden 2023 kärkiluku tarkistettiin, vuoden 1987 jakaumaa ei.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Tuloverot keskittyvät vielä tulojakin enemmän</h2>
        <p>
          Henkilöiden tuloveroja määrättiin verovuonna 2024 yhteensä {fmt(TAX_2024.total, 1)} miljardia euroa: ansiotuloista {fmt(TAX_2024.earned, 1)} ja
          pääomatuloista {fmt(TAX_2024.capital, 1)} miljardia. Suurituloisin kymmenys sai {pct(top.income)} tuloista ja maksoi {pct(top.tax)} tuloveroista.
        </p>
        <IncomeTax />
        <p>
          Suurituloisimman kymmenyksen osuus veroista on {fmt(ratio(top.tax, top.income), 2)}-kertainen sen tulo-osuuteen nähden. Tämä on verotuksen
          progressiivisuutta. Osuus on pysynyt {TAX_2024.topRange[0]}–{TAX_2024.topRange[1]} prosentissa joka vuosi {TAX_2024.rangeYears[0]}–{TAX_2024.rangeYears[1]},
          samaan aikaan kun varakkaimman kymmenyksen varallisuusosuus on kasvanut.
        </p>
        <Claim status="lähde">
          Tarkistettu lähteestä: <Src href={SOURCES.vero.url}>{SOURCES.vero.name}</Src> (euromäärät) ja <Src href={SOURCES.tilasto.url}>{SOURCES.tilasto.name}</Src> (osuudet).
          Ansiotuloihin kuuluvat palkkojen lisäksi muun muassa eläkkeet. Luvut koskevat vain henkilöiden tuloveroja, eivät koko verokertymää.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Vertailu, jota ei vielä voi tehdä</h2>
        <p>
          Luontevin kysymys olisi: jos varakkain kymmenys omistaa 52 prosenttia varallisuudesta, kuinka suuren osan veroista sama ryhmä maksaa?
          Kolme kuvitteellista vastausta näyttää, mitä suhdeluku kertoisi.
        </p>
        <Table label="Kuvitteellinen esimerkki vero-osuuden ja varallisuusosuuden suhteesta" head={["Mitä se tarkoittaisi", "Osuus varallisuudesta", "Osuus veroista", "Suhde"]}
          rows={HYPOTHETICAL.taxes.map((t, i) => [["Varallisuus keskittyneempää kuin verot", "Yhtä keskittyneitä", "Verot keskittyneempiä kuin varallisuus"][i]!, `${HYPOTHETICAL.wealth} %`, `${t} %`, fmt(ratio(t, HYPOTHETICAL.wealth), 2)])} />
        <p>
          Oikeaa lukua ei julkisista tilastoista saa. Verojen jakaumaa ei julkaista varallisuuden mukaan muodostetuissa ryhmissä:
        </p>
        <Table label="Puuttuvat tiedot varallisuusryhmittäin" head={["Varallisuusryhmä", "Osuus varallisuudesta", ...MISSING]}
          rows={WEALTH_GROUPS.map((g) => [g.name, pct(g.share), ...MISSING.map(() => "ei tiedossa")])} />
        <Claim status="tulkinta">
          Vaikka luku saataisiin, se ei yksin kertoisi verotuksen oikeudenmukaisuudesta: varallisuus on vuosien mittaan kertynyt kanta, verot vuosittainen
          virta. Täsmällinen vertailu vaatisi Tilastokeskuksen yhdistettyä tutkimusaineistoa ja kulutusverojen laskennallista kohdentamista.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Mitä Suomi verottaa?</h2>
        <p>
          Henkilöiden tuloverot ovat vain osa yhteiskunnan rahoituksesta. Kun mukaan otetaan kulutusverot, yritysverot ja sosiaaliturvamaksut, näkyy
          rakenteen suurin muutos: sosiaaliturvamaksujen osuus kasvoi {pct(STRUCTURE[0]!.shares[2])}:sta {pct(STRUCTURE[2]!.shares[2])}:iin.
        </p>
        <Structure />
        <Table label="Verolajien osuus kokonaisverokertymästä" head={["Verolaji", ...STRUCTURE.map((s) => String(s.year))]}
          rows={TAX_TYPES.map((t, i) => [t, ...STRUCTURE.map((s) => pct(s.shares[i]!))])} />
        <p>
          Hyvinvointivaltion ja työeläkejärjestelmän rakentaminen kytki yhteiskunnan rahoituksen entistä tiukemmin työelämään. Omaisuusverojen osuus on
          pysynyt koko ajan muutamassa prosentissa.
        </p>
        <Claim status="lähde"><Src href={SOURCES.oecd.url}>{SOURCES.oecd.name}</Src>, kirjoittajan laskemat osuudet. Lukuja ei tarkistettu tätä sivua varten.</Claim>

        <h2 className="pt-4 font-display text-2xl">Käänteet 1993–2024</h2>
        <Table label="Verotuksen rakenteelliset käänteet" head={["Vuosi", "Muutos", "Rakenteellinen merkitys"]} rows={TURNS.map((t) => [String(t.year), t.what, t.meaning])} />
        <p>
          Vuoden 1993 jälkeen tulon verokohteluun on vaikuttanut entistä enemmän se, saadaanko tulo palkkana, pääomatulona vai yritystoiminnan kautta.
        </p>
        <Claim status="tulkinta">
          Aineisto ei osoita, että varallisuuden keskittyminen johtuisi veroratkaisuista. Siihen vaikuttavat myös omaisuushinnat, perinnöt, velkaantuminen,
          väestön ikääntyminen ja sijoittamisen yleistyminen. Käänteet ja keskittyminen osuvat samalle ajalle; syy-yhteyttä ei ole testattu.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Toimintaa vai omistamista?</h2>
        <p>
          Euroopan komissio jakaa verot sen mukaan, mihin ne kohdistuvat: työhön, kulutukseen vai pääomaan. Suomessa työn ja kulutuksen verot ovat
          yhteensä {pct(workAndConsumption("fi"))} verokertymästä, ja pääoman osuus on EU:n keskiarvoa pienempi.
        </p>
        <Functions />
        <p>
          Tämä ei sellaisenaan tarkoita, että jokin veroprosentti olisi liian korkea tai matala: kertymään vaikuttaa myös verotettavan toiminnan määrä.
          Jakauma kertoo kuitenkin, minkä varassa rahoitus on. Kun työllisyys tai ostovoima heikkenee, heikkenee neljä viidesosaa veropohjasta.
        </p>
        <Claim status="lähde">
          <Src href={SOURCES.eu.url}>{SOURCES.eu.name}</Src>, mukana pakolliset sosiaalivakuutusmaksut. EU-27:n luvut tarkistettiin lähteestä; Suomen luvut
          ovat kirjoittajan koosteen varassa.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Verotuksen pitkä kaari</h2>
        <p>Se, mitä yhteiskunta verottaa, kertoo, minkä varaan se on kulloinkin rakentanut rahoituksensa.</p>
        <Eras />
        <Claim status="tulkinta">Aikakausien rajat ja nimet ovat kirjoittajan jäsennys. Ennen vuotta 1965 sivulla ei ole lukuja.</Claim>
        <NodeTimeline ids={ERA_NODES} title="Sama kaari kartan ilmiöinä" intro="Nämä ilmiöt ovat jo Muutoksen kartan aineistossa. Valitse ilmiö nähdäksesi, miten kartta sen kuvaa." />

        <h2 className="pt-4 font-display text-2xl">Verotus ja käyttämättömät voimavarat</h2>
        <p>
          Artikkelissa <Link to="/voimavarat" className="underline underline-offset-2">Kun rahasta on pulaa, mutta voimavaroja on käyttämättä</Link> kysyttiin,
          miksi vapaa työpanos, tyhjät tilat ja vajaakäyttöiset koneet eivät kohtaa tarpeita. Verotus on yksi ehdoista, jotka ratkaisevat, kannattaako
          kohtaaminen.
        </p>
        <Table label="Neljä tilannetta, joissa verotus vaikuttaa voimavarojen käyttöönottoon" head={["Tilanne", "Kysymys"]} rows={IDLE.map((s) => [s.situation, s.question])} />
        <p>
          Tarkoitus ei olisi tehdä resurssipooleista verovapaita alueita, vaan tunnistaa tilanteet, joissa nykyiset järjestelyt estävät muuten hyödyllisen
          toiminnan. Jos toiminta jää syntymättä, myös siitä kertyvät verot jäävät saamatta. Toisaalta veroilla rahoitetaan koulutus, infrastruktuuri ja
          terveydenhuolto, joiden varassa tuotanto ylipäätään toimii.
        </p>
        <Claim status="tulkinta">
          Näihin kysymyksiin ei ole tällä sivulla vastauksia. Sivulla ei ole lukuja työn verokiilasta eikä siitä, kuinka usein verotus tosiasiassa estää
          näitä tilanteita. Mitattua tietoa kannustimista on <Link to="/naytto" className="underline underline-offset-2">Näyttöverkossa</Link>.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Verotus neljän kyvyn mittarina</h2>
        <p>Verotuksen onnistumista voi arvioida sen mukaan, kuinka hyvin se palvelee kaikkia neljää kykyä yhtä aikaa.</p>
        <ol className="grid gap-3 sm:grid-cols-2">
          {ABILITY_QUESTIONS.map((a, i) => (
            <li key={a.id} className="rounded-lg border-l-4 bg-muted/40 p-3" style={{ borderColor: TONE[a.id] }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: TONE[a.id] }}>{i + 1}. {a.name} kyky</p>
              <p className="mt-1 text-sm">{a.question}</p>
            </li>
          ))}
        </ol>
        <p className="rounded-lg border border-dashed p-3 text-sm"><span className="font-semibold">Yhdistävä mekanismi · organisointi.</span> {ORGANISING_QUESTION}</p>

        <h2 className="pt-4 font-display text-2xl">Kun tuotanto automatisoituu</h2>
        <p>
          Hyvinvointivaltio rakennettiin aikana, jolloin työ, tuotanto, toimeentulo ja verotulot kasvoivat yhdessä. Jos tekoäly ja automaatio kasvattavat
          tuotantoa mutta pienentävät palkkatulojen suhteellista osuutta, työhön ja kulutukseen nojaava veropohja joutuu koetukselle.
        </p>
        <Scenario />
        <p>
          Uudistava kyky voi vahvistua teknologian avulla, mutta sen tuottaman hyödyn on välityttävä myös rahoittavaan kykyyn. Muuten tuotanto ja vauraus
          kasvavat samalla, kun yhteiskunnan rahoitus heikkenee.
        </p>
        <Claim status="tulkinta">Tämä on tutkimisen arvoinen kehityskulku, ei ennalta määrätty lopputulos. Sivulla ei ole laskelmaa palkkatulojen osuuden muutoksesta.</Claim>

        <h2 className="pt-4 font-display text-2xl">Mitä tästä voi päätellä – ja mitä ei</h2>
        <Table label="Havainnot ja niiden merkitys" head={["Havainto", "Yhteiskunnallinen merkitys"]} rows={FINDINGS.map((f) => [f.finding, f.meaning])} />
        <ul className="list-disc space-y-1 pl-5">
          <li>Luvuista ei voi päätellä, maksavatko varakkaat ”riittävästi” veroja: saman ryhmän varallisuutta ja veroja ei ole yhdistetty.</li>
          <li>Verorakenteen ja varallisuuden keskittymisen samanaikaisuus ei ole syy-yhteys.</li>
          <li>Osuudet eivät kerro verotuksen tasosta eivätkä siitä, kuinka paljon kukin maksaa euroissa.</li>
          <li>Mittarit kuvaavat eri ryhmiä, yksiköitä ja vuosia, joten niitä ei voi laskea yhteen tai vähentää toisistaan.</li>
        </ul>

        <p className="border-l-4 pl-4 text-lg" style={{ borderColor: OCHRE }}>
          Hyvinvointivaltion tulevaisuus riippuu paitsi siitä, kuinka paljon vaurautta syntyy, myös siitä, miten syntyvä vauraus kytkeytyy yhteiskunnan
          rahoitukseen.
        </p>

        <SeriesNote>Tässä artikkelissa ei ole sivuston aineistosta laskettuja lukuja; suhdeluvut ja yhteissummat on laskettu näytetyistä luvuista.</SeriesNote>
      </article>
    </main>
  );
}
