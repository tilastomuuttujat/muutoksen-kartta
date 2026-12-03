import { createFileRoute, Link } from "@tanstack/react-router";
import { DESIGNS, RESULTS, STATUSES } from "@/lib/naytto";
import {
  CLOSE, FOREST, H93_COUNTRIES, H95, H97, H98, H99, PENSIONS, REFORM_HITS, REFORM_SHARE, REFORM_WRONG, ROWS, nf, pct, type Outcome,
} from "@/lib/vari-vai-valine";

export const Route = createFileRoute("/vari-vai-valine")({
  head: () => ({
    meta: [
      { title: "Väri vai väline? – Murrosmatriisi" },
      { name: "description", content: "Muuttaako hallituksen poliittinen suunta yhteiskunnan kehitystä, ja muuttavatko rakenteelliset päätökset? Ennalta kirjattujen testien yhteenveto." },
      { property: "og:title", content: "Väri vai väline? Mitä hallitus voi muuttaa" },
      { property: "og:description", content: "Hallituksen väri ei näy kehityksessä millään neljästä mittaustavasta. Osa suurista uudistuksista muuttaa suuntaa." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const TEAL = "#06685e", RED = "#a03f28", GREY = "#8a8f98";

function Forest({ rows }: { rows: Outcome[] }) {
  const W = 640, rowH = 34, L = 230, R = 610, T = 30, H = T + rows.length * rowH + 34;
  const lim = 3;
  const x = (v: number) => L + ((Math.max(-lim, Math.min(lim, v)) + lim) / (2 * lim)) * (R - L);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img"
      aria-label="Vasemmisto- ja oikeistohallituksen ero kahdeksassa tuloksessa käytännöllisen rajan kerrannaisina; kaikkien 90 %:n välit sisältävät nollan.">
      <rect x={x(-1)} y={T - 6} width={x(1) - x(-1)} height={rows.length * rowH + 4} fill="currentColor" opacity={0.06} />
      <text x={x(0)} y={T - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">alle käytännöllisen rajan</text>
      <line x1={x(0)} x2={x(0)} y1={T - 6} y2={T + rows.length * rowH} stroke="currentColor" strokeOpacity={0.5} />
      {rows.map((r, i) => {
        const y = T + i * rowH + rowH / 2, s = (v: number) => v / r.thr;
        const excl = r.ci[0] > 0 || r.ci[1] < 0;
        return (
          <g key={r.var}>
            <title>{`${r.label}: ${nf(r.effect, 2, true)} (90 % väli ${nf(r.ci[0], 2, true)} … ${nf(r.ci[1], 2, true)}), käytännöllinen raja ${nf(r.thr, 1)}`}</title>
            <rect x={0} y={y - rowH / 2} width={W} height={rowH} fill="transparent" />
            <text x={L - 10} y={y + 4} textAnchor="end" className="fill-foreground text-[11px]">{r.label}</text>
            <line x1={x(s(r.ci[0]))} x2={x(s(r.ci[1]))} y1={y} y2={y} stroke={excl ? RED : GREY} strokeWidth={2} strokeLinecap="round" />
            <circle cx={x(s(r.effect))} cy={y} r={5} fill={excl ? RED : GREY} stroke="var(--background, #fff)" strokeWidth={2} />
          </g>
        );
      })}
      {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
        <text key={v} x={x(v)} y={H - 16} textAnchor="middle" className="fill-muted-foreground text-[10px]">{v === 0 ? "0" : `${v > 0 ? "+" : "−"}${Math.abs(v)}×`}</text>
      ))}
      <text x={x(-2.2)} y={H - 2} textAnchor="middle" className="fill-muted-foreground text-[10px]">← pienempi vasemmistohallituksen aikana</text>
      <text x={x(2.2)} y={H - 2} textAnchor="middle" className="fill-muted-foreground text-[10px]">suurempi vasemmistohallituksen aikana →</text>
    </svg>
  );
}

function Shares() {
  const bars: [string, number, string][] = [["Suuret rakenneuudistukset", REFORM_SHARE.reforms, TEAL], ["Hallituksen värin vaihdokset", REFORM_SHARE.colour, GREY]];
  return (
    <div className="space-y-3">
      {bars.map(([lab, v, c]) => (
        <div key={lab}>
          <div className="flex justify-between text-sm"><span>{lab}</span><span className="tabular-nums font-semibold">{pct(v)}</span></div>
          <div className="relative h-4 rounded bg-muted">
            <div className="h-4 rounded" style={{ width: `${v * 100}%`, background: c }} />
            <div className="absolute top-[-3px] h-[22px] border-l-2 border-dashed border-foreground/60" style={{ left: "10%" }} title="Sattumalta odotettavissa 10 %" />
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">Katkoviiva: 10 %, joka ylittäisi rajan sattumalta (raja on saman mittarin tavallisten vuosien 90. persentiili).</p>
    </div>
  );
}

function Scoreboard() {
  const groups: [string, string][] = [["vari", "Hallituksen väri ja lainsäädännön määrä"], ["valine", "Rakenteelliset päätökset ja välineet"]];
  const tone: Record<string, string> = { tukee: TEAL, kumoaa: RED, "ei-ratkea": GREY, "ei-testattu": GREY };
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-sm">
        <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-1 pr-2">Testi</th><th className="py-1 pr-2">Osatestit</th><th className="py-1">Tila</th></tr></thead>
        {groups.map(([g, title]) => (
          <tbody key={g}>
            <tr><td colSpan={3} className="pt-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</td></tr>
            {ROWS.filter((r) => r.group === g).map((r) => (
              <tr key={r.h} className="border-b align-top">
                <td className="py-1.5 pr-2"><span className="font-semibold">{r.h.toUpperCase()}</span> {r.label}</td>
                <td className="py-1.5 pr-2">
                  <span className="flex flex-wrap gap-1">
                    {r.tests.map((t) => (
                      <span key={t.id} className="inline-flex items-center gap-1 rounded border px-1.5 text-xs" title={`${DESIGNS[t.design as keyof typeof DESIGNS].label}: ${RESULTS[t.result as keyof typeof RESULTS].label}`}>
                        <span style={{ color: tone[t.result] }} aria-hidden>{RESULTS[t.result as keyof typeof RESULTS].symbol}</span>
                        {DESIGNS[t.design as keyof typeof DESIGNS].label}
                      </span>
                    ))}
                  </span>
                </td>
                <td className="py-1.5 whitespace-nowrap">{STATUSES[r.status].label}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function Figure({ title, children, note }: { title: string; children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <figure className="my-6 rounded-xl border bg-card p-4">
      <figcaption className="mb-3 font-semibold">{title}</figcaption>
      {children}
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
    </figure>
  );
}

function Page() {
  const hitNames = REFORM_HITS.map((r) => r.name.toLowerCase());
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <Link to="/naytto" className="font-medium underline-offset-4 hover:underline">Näyttöverkko →</Link>
        <Link to="/uudistukset" className="font-medium underline-offset-4 hover:underline">Uudistusten jälki →</Link>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Näyttöverkko · yhteenveto</p>
      <h1 className="mt-1 font-display text-4xl leading-tight">Väri vai väline? Mitä hallitus voi muuttaa</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Muuttaako hallituksen poliittinen suunta yhteiskunnan kehitystä? Entä suuret rakenteelliset päätökset? Kysyimme samaa
        asiaa kahdeksalla ennalta kirjatulla testillä. Vastaus ei ole symmetrinen.
      </p>

      <section className="my-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Väri ei näy", `Hallituksen vasemmisto–oikeisto-suunta ei erotu kasvussa, työllisyydessä, velassa tai tuloeroissa. Mittaustapoja oli neljä, ja aineistossa oli enimmillään ${H93_COUNTRIES} maata ja yli 60 vuotta.`],
          ["Osa uudistuksista näkyy", `Yhdeksästä suuresta uudistuksesta ${REFORM_HITS.length} muutti Suomen suuntaa selvästi, ja ${REFORM_WRONG.length} meni väärään suuntaan.`],
          ["Ratkaisee osuma, ei otsikko", "Raha- ja palveluuudistusten jako ei toistunut. Lupaavin vihje on välineen annos: kuinka paljon päätös muuttaa juuri sitä kannustinta, jota mitataan."],
        ].map(([h, t]) => (
          <div key={h} className="rounded-xl border p-4">
            <h2 className="font-display text-lg">{h}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t}</p>
          </div>
        ))}
      </section>

      <article className="space-y-4 leading-relaxed">
        <h2 className="pt-4 font-display text-2xl">1. Väri: neljä mittaustapaa, sama tulos</h2>
        <p>
          Ensimmäinen testi (H93) jakoi hallitukset vasemmisto-, keskusta- ja oikeistopuolueiden osuuksiin {H93_COUNTRIES} maassa vuosina
          1961–2024. Toinen (H94) mittasi hallituksen sijainnin tarkemmin puolueiden asiantuntija-arvioista. Kolmas osa H94:ää vertasi
          tiukkoja vaaleja, joissa niukka voitto ratkesi lähes sattumalta. Neljäs (H99) erotti talouspolitiikan suunnan
          arvokysymysten suunnasta {H99.countries} maassa. Siinä tutkittiin, peittääkö yksi vasemmisto–oikeisto-luku vaikutuksen.
        </p>
        <p>
          Tulos oli joka kerta sama. Hallituksen suunta ei näkynyt yhdessäkään kahdeksasta tuloksesta niin, että ero olisi
          erottunut sattumasta ja ollut käytännössä merkittävä. Kuvassa on H94:n päätulos. Jokainen jana sisältää nollan.
        </p>
        <Figure title="Vasemmisto- ja oikeistohallituksen ero neljän vuoden jaksolla"
          note={<>Ero (piste) ja 90 %:n epävarmuusväli (jana) käytännöllisen rajan kerrannaisina. Esimerkiksi velan raja on 5 % BKT:sta ja työttömyyden 1 %-yksikkö. 35 maata, 1961–2024; maan ja jakson vaikutukset sekä lähtötaso vakioitu. Vie osoitin rivin päälle nähdäksesi luvut; kapealla näytöllä kuvaa voi vierittää sivusuunnassa. Lähde: H94, ParlGov ja CPDS.</>}>
          <div className="overflow-x-auto"><div className="min-w-[580px]"><Forest rows={FOREST} /></div></div>
        </Figure>
        <p>
          Tiukat vaalit kertovat, miksi näin voi olla. {CLOSE.n} vaalissa vasemmisto- ja oikeistoblokin ero oli alle viisi prosenttiyksikköä.
          Niukka vasemmiston voitto ei siirtänyt seuraavan neljän vuoden hallitusta vasemmalle. Siirtymä oli {nf(CLOSE.firstStage, 2, true)} asteikolla
          0–10, väli {nf(CLOSE.firstStageCi[0], 2, true)} … {nf(CLOSE.firstStageCi[1], 2, true)}. Koalitiomaissa vaalivoitto ei suoraan ratkaise
          hallituksen suuntaa. Niukan vasemmistovoiton jälkeen työttömyys tosin laski ({nf(CLOSE.unemp.effect, 2, true)} %-yks.) ja työllisyys nousi
          ({nf(CLOSE.emp.effect, 2, true)} %-yks.). Monen tuloksen korjauksen jälkeen kumpikaan ei erotu sattumasta, eikä niitä voi
          kytkeä hallituksen suuntaan, joka ei muuttunut.
        </p>
        <p>
          Myöskään lainsäädännön vilkkaus ei ennustanut muutosta (H95). Kun jonkin alan hallituksen esityksiä oli tavallista enemmän,
          Suomen ero naapureihin ei liikkunut seuraavina vuosina sen enempää (ρ = {nf(H95.rho, 2, true)}, {H95.series} sarjaa).
        </p>

        <h2 className="pt-4 font-display text-2xl">2. Miksi väri ei näy?</h2>
        <p>Testit eivät kerro syytä. Aineisto antaa kolme vihjettä, ja ne ovat tulkintoja, eivät testattuja tuloksia.</p>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Koalitiot ja sovittelu.</strong> Vaalivoitto ei siirtänyt hallituksen suuntaa (yllä), ja hallitukset jatkavat edeltäjiensä linjoja.</li>
          <li>
            <strong>Pitkät sitoumukset.</strong> Suurin ero Suomen ja naapurien julkisessa taloudessa juontaa vuosikymmenten takaiseen päätökseen.
            Vanhuusmenot nousivat {nf(PENSIONS.from)} prosentista {nf(PENSIONS.to)} prosenttiin BKT:sta, koska työeläkejärjestelmä kypsyy:
            uudet eläkkeet ovat poistuvia suurempia. Ruotsiin ja Tanskaan verrattuna {PENSIONS.levelShare} % Suomen ylimääräisestä kasvusta
            tuli eläkkeiden tasosta (H77–H79). Yksikään hallitus ei päättänyt tätä kasvua, mutta kaikki ovat rahoittaneet sen.
          </li>
          <li>
            <strong>Ulkoiset iskut.</strong> Suomen kehitys erkaantui naapureista Nokian, metsäteollisuuden ja Venäjän-kaupan murrosten aikaan,
            ei hallitusten vaihtuessa (<Link to="/erkaantuminen" className="underline underline-offset-4">Erkaantumiskartta</Link>).
          </li>
        </ul>

        <h2 className="pt-4 font-display text-2xl">3. Rakenteelliset päätökset: osa osuu</h2>
        <p>
          Suurten uudistusten testi (H96, laajennettuna H96b) kirjasi jokaiselle uudistukselle ennalta mittarin ja suunnan. Sitten se
          katsoi, kääntyikö Suomen ero Ruotsiin, Tanskaan ja Norjaan uudistuksen jälkeen enemmän kuin tavallisina vuosina.
          Selvästi vaikuttivat {hitNames.join(", ")}. Neljä meni väärään suuntaan, osin siksi, että muutos oli alkanut jo ennen uudistusta
          tai tilastointi muuttui.
        </p>
        <Figure title="Kuinka usein Suomen suunta muuttui tavallista enemmän?"
          note={<>Uudistukset: {REFORM_HITS.length}/9. Hallituksen värin vaihdokset vuosina {REFORM_SHARE.shifts.join(", ")} samoilla mittareilla. Lähde: H96b. Yksittäiset uudistukset sivulla <Link to="/uudistukset" className="underline underline-offset-4">Uudistusten jälki</Link>.</>}>
          <Shares />
        </Figure>
        <p>
          Värin vaihdokset ylittivät tavallisen vaihtelun yhtä harvoin kuin sattuma antaisi odottaa. Uudistukset ylittivät sen kolme kertaa
          niin usein kuin sattuma antaisi odottaa. Ennalta kirjattu raja oli kuitenkin neljä onnistunutta yhdeksästä, ja kolme jäi sen alle. Tulos on siksi ehdokas, ei vahvistus.
        </p>

        <h2 className="pt-4 font-display text-2xl">4. Mikä erottaa onnistuneet?</h2>
        <p>
          Kaikki kolme onnistunutta uudistusta kohdistuivat rahaan tai ikärajoihin. Siitä tehtiin uusi hypoteesi, ja se testattiin
          kuudella uudella uudistuksella (H97). Jako ei toistunut. Rahauudistuksista vaikutti {H97.hitsMoney}/3. Palveluista voitiin
          arvioida vain yksi, ja se meni väärään suuntaan. Lyhyemmällä esijaksolla kaksi muuta palveluuudistusta olisi ylittänyt
          tavallisen vaihtelun, eli tulos olisi pikemmin hypoteesia vastaan.
        </p>
        <p>
          Viimeinen testi (H98) luopui otsikoista ja mittasi annoksen. Se kysyi, kuinka paljon työttömyysturva korvaa tuloista ja
          kuinka paljon uudesta palkasta menee veroihin ja menetettyihin etuuksiin. Kun tämä efektiivinen veroaste oli noussut
          10 prosenttiyksikköä, työttömistä työllistyi seuraavalla neljänneksellä {nf(Math.abs(H98.ptr.beta10))} prosenttiyksikköä harvempi
          (Suomi, Ruotsi, Tanska ja Norja; p = {nf(H98.ptr.p, 3)}). Korvausasteen yhteys pitkäaikaistyöttömyyteen oli odotettuun suuntaan
          ({nf(H98.nrr.beta10, 1, true)} %-yks.), mutta se ei erottunut sattumasta. Veroasteen tulos nojaa suurelta osin Ruotsiin, joten
          sekin on vasta ehdokas.
        </p>
        <p>
          Yhteinen piirre ei siis näytä olevan uudistuksen ala vaan sen osuma. Onnistuneet uudistukset muuttivat suoraan sitä
          rajaa tai kannustinta, jonka varassa mitattu käyttäytyminen on: eläkeiän, veroprosentin tai eläkkeen vähimmäistason.
          Tämä on seuraava testattava hypoteesi, ei vielä tulos.
        </p>

        <h2 className="pt-4 font-display text-2xl">5. Mitä tästä voi päätellä ja mitä ei</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Politiikalla on väliä, mutta väri on huono mittari sille.</strong> Testit mittasivat hallituksen suunnan kokonaisvaikutusta
            neljän tai kahdeksan vuoden aikana. Yksittäiset päätökset voivat vaikuttaa paljon, vaikka hallitusten väri ei erottelisi niitä.
          </li>
          <li>
            <strong>Ei-tulos ei ole todistettu nolla.</strong> Epävarmuusvälit ovat leveitä. Esimerkiksi julkisen velan muutoksessa ne
            ulottuvat useaan prosenttiin BKT:sta suuntaan tai toiseen. Suuria vaikutuksia voidaan sulkea pois, pieniä ei.
          </li>
          <li>
            <strong>Uudistuksia on vähän.</strong> Viisitoista arvioitua uudistusta on pieni joukko. Naapurimaiden omat uudistukset ja
            kriisit sekä tilastojen menetelmämuutokset (Eurostatin työvoimatutkimus 2021) voivat näkyä tuloksissa.
          </li>
          <li>
            <strong>Hallitus valitsee uudistuksensa.</strong> Värin vaikutus voi kulkea sen kautta, mitä uudistuksia tehdään. Sitä nämä
            testit eivät erota.
          </li>
        </ul>

        <h2 className="pt-4 font-display text-2xl">Testit yhdellä silmäyksellä</h2>
        <p className="text-sm text-muted-foreground">
          ✔ tukee, ✖ kumoaa, ◐ ei ratkea. Tila kootaan osatesteistä Näyttöverkon säännöillä. Säännöt, mittarit ja rajat kirjattiin ennen
          laskentaa tiedostoon docs/naytto-rekisteri.md, ja poikkeamat on merkitty sinne.
        </p>
        <Scoreboard />
        <p className="pt-2 text-sm">
          Kaikki testit ja niiden yksityiskohdat: <Link to="/naytto" className="underline underline-offset-4">Näyttöverkko</Link>.
        </p>
      </article>
    </main>
  );
}
