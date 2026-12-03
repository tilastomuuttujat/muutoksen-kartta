import { useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ABROAD_1960_79, CITIES, CLAIM_LABEL, EXAMPLE, INTERNAL_PEAK, MIGRATION, MIGRATION_SOURCE, OUT_PEAK, PRICES, PRICE_YEARS, RATIO, STATIONS, URBAN,
  fmt, internalRate, nodeTitle, nodeYear, swap, thousands, transition, type City, type ClaimStatus, type Transition,
} from "@/lib/varaa-lahtea";

export const Route = createFileRoute("/varaa-lahtea")({
  head: () => ({
    meta: [
      { title: "Kenellä on varaa lähteä työn perässä? – Murrosmatriisi" },
      { name: "description", content: "Oikeus lähteä on laajentunut. Se, kenellä on varaa lähteä, riippuu yhä siitä, kuinka pitkän epävarman jakson pystyy kantamaan." },
      { property: "og:title", content: "Kenellä on varaa lähteä työn perässä?" },
      { property: "og:description", content: "Torpparivapautuksesta asuntojen hintaeroihin: lähtemisen ja jäämisen hinta Suomessa 1800-luvulta nykypäivään, datan ja laskurien kanssa." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const TEAL = "#06685e", RED = "#a03f28", GREY = "#8a8f98", BLUE = "#2a5fa8", OCHRE = "#9a6b00";
const CITY_COLOR: Record<City, string> = { Helsinki: RED, Tampere: OCHRE, Kuopio: BLUE, Kiuruvesi: TEAL, Kemijärvi: GREY };
const CLAIM_TONE: Record<ClaimStatus, string> = { data: TEAL, "lähde": BLUE, tulkinta: GREY };

type Line = { label: string; color: string; points: [number, number][]; width?: number };
function Chart({ lines, band, shade, yUnit, label, height = 200, yMin = 0 }: {
  lines: Line[]; band?: { lo: [number, number][]; hi: [number, number][]; label: string }; shade?: [number, number];
  yUnit: string; label: string; height?: number; yMin?: number;
}) {
  const W = 460, H = height, L = 52, R = 10, T = 10, B = 26;
  const all = lines.flatMap((l) => l.points).concat(band ? [...band.lo, ...band.hi] : []);
  const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0]));
  const vmax = Math.max(...all.map((p) => p[1])), vmin = Math.min(yMin, ...all.map((p) => p[1]));
  const mag = 10 ** Math.floor(Math.log10(vmax || 1)), top = Math.ceil(vmax / mag) * mag;
  const x = (y: number) => L + ((y - x0) / Math.max(1, x1 - x0)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - vmin) / (top - vmin)) * (H - T - B);
  const step = x1 - x0 > 50 ? 20 : x1 - x0 > 25 ? 10 : 5;
  const ticks: number[] = []; for (let t = Math.ceil(x0 / step) * step; t <= x1; t += step) ticks.push(t);
  const path = (p: [number, number][]) => p.map(([a, b]) => `${x(a)},${y(b)}`).join(" ");
  return (
    <figure className="my-4 rounded-xl border p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-xl" role="img" aria-label={label}>
        {shade && <rect x={x(shade[0])} y={T} width={x(shade[1]) - x(shade[0])} height={H - T - B} fill={RED} opacity={0.08} />}
        {[vmin, (vmin + top) / 2, top].map((v) => (
          <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-border" />
            <text x={L - 4} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[14px]">{fmt(v)}</text></g>
        ))}
        {ticks.map((t) => <text key={t} x={x(t)} y={H - 7} textAnchor="middle" className="fill-muted-foreground text-[14px]">{t}</text>)}
        {band && <polygon points={path(band.hi) + " " + path([...band.lo].reverse())} fill={GREY} opacity={0.3} />}
        {lines.map((l) => <polyline key={l.label} points={path(l.points)} fill="none" stroke={l.color} strokeWidth={l.width ?? 2.2} strokeLinejoin="round" />)}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {lines.map((l) => <span key={l.label} className="flex items-center gap-1.5"><span className="inline-block h-0.5 w-4" style={{ background: l.color }} />{l.label}</span>)}
        {band && <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4 opacity-50" style={{ background: GREY }} />{band.label}</span>}
        <span>{yUnit}</span>
      </figcaption>
    </figure>
  );
}

function Claim({ status, children }: { status: ClaimStatus; children: ReactNode }) {
  return (
    <aside className="my-4 flex flex-col gap-1 rounded-lg border-l-4 bg-muted/40 p-3 text-sm sm:flex-row sm:items-start sm:gap-3" style={{ borderColor: CLAIM_TONE[status] }}>
      <span className="w-fit shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ background: CLAIM_TONE[status] }}>{CLAIM_LABEL[status]}</span>
      <span>{children}</span>
    </aside>
  );
}

function Src({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground underline underline-offset-2">{children}</a>;
}

function Stations() {
  const [sel, setSel] = useState("nyt");
  const s = STATIONS.find((x) => x.id === sel)!;
  return (
    <section className="my-6 rounded-xl border p-4" aria-label="Lähtemisen ja jäämisen aikajana">
      <h2 className="font-display text-xl">Kenellä on varaa lähteä tai jäädä?</h2>
      <p className="mt-1 text-sm text-muted-foreground">Viisi asemaa. Valitse asema nähdäksesi, mitä se muutti ja mihin kartan ilmiöihin se liittyy.</p>
      <ol className="mt-4 grid grid-cols-5 gap-1">
        {STATIONS.map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => setSel(x.id)} aria-pressed={x.id === sel}
              className={`flex w-full flex-col items-center gap-1 rounded-lg px-1 py-2 text-center text-xs transition-colors ${x.id === sel ? "bg-accent" : "hover:bg-muted"}`}>
              <span className="h-3 w-3 rounded-full" style={{ background: x.side === "lähteä" ? RED : x.side === "jäädä" ? TEAL : OCHRE }} />
              <span className="font-semibold tabular-nums">{x.when}</span>
              <span className="hidden text-muted-foreground sm:block">{x.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-3 rounded-lg bg-muted/50 p-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{s.when} · vahvisti oikeutta {s.side === "molemmat" ? "lähteä ja jäädä" : s.side}</p>
        <p className="font-display text-lg">{s.title}</p>
        <p className="mt-1 text-sm">{s.text}</p>
        <p className="mt-2 flex flex-wrap gap-1.5 text-xs">
          <span className="text-muted-foreground">Kartan ilmiöt:</span>
          {s.nodes.map((n) => <span key={n} className="rounded-full border px-2 py-0.5">{nodeTitle(n)} {nodeYear(n)}</span>)}
        </p>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: RED }} />vapaus lähteä</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: TEAL }} />oikeus jäädä</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: OCHRE }} />molemmat</span>
      </p>
    </section>
  );
}

function Num({ label, value, onChange, step = 50, suffix = "€" }: { label: string; value: number; onChange: (v: number) => void; step?: number; suffix?: string }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="flex items-center gap-1">
        <input type="number" inputMode="numeric" min={0} step={step} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="w-full rounded-md border bg-background px-2 py-1 tabular-nums" />
        <span className="w-12 shrink-0 text-xs text-muted-foreground">{suffix}</span>
      </span>
    </label>
  );
}

function TransitionCalc() {
  const [t, setT] = useState<Transition>(EXAMPLE);
  const set = (k: keyof Transition) => (v: number) => setT({ ...t, [k]: v });
  const r = transition(t);
  const max = Math.max(r.cost, t.savings, 1);
  return (
    <section className="my-6 rounded-xl border p-4" aria-label="Siirtymälaskuri">
      <h3 className="font-display text-xl">Laske oma siirtymäsi</h3>
      <p className="mt-1 text-sm text-muted-foreground">Kuinka paljon rahaa muutto työn perässä sitoo ennen ensimmäistä palkkaa? Luvut ovat esimerkkejä; vaihda ne omiksi. Laskuri ei arvioi tukia, veroja eikä palkkaa.</p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Num label="Säästöt" value={t.savings} onChange={set("savings")} />
        <Num label="Muuttokulut" value={t.moving} onChange={set("moving")} />
        <Num label="Uusi vuokra / kk" value={t.newRent} onChange={set("newRent")} />
        <Num label="Vuokravakuus" value={t.deposit} onChange={set("deposit")} step={1} suffix="kk" />
        <Num label="Vanha vuokra / kk" value={t.oldRent} onChange={set("oldRent")} />
        <Num label="Irtisanomisaika" value={t.overlap} onChange={set("overlap")} step={1} suffix="kk" />
        <Num label="Muut elinkulut / kk" value={t.living} onChange={set("living")} />
        <Num label="Odotus palkkaan" value={t.waitMonths} onChange={set("waitMonths")} step={1} suffix="kk" />
      </div>
      <div className="mt-4 space-y-1">
        <div className="flex h-6 overflow-hidden rounded" aria-hidden>
          {r.parts.filter((p) => p.value > 0).map((p, i) => (
            <span key={p.label} title={`${p.label}: ${fmt(p.value)} €`} style={{ width: `${(p.value / max) * 100}%`, background: [RED, OCHRE, BLUE, TEAL, GREY][i], opacity: 0.85 }} />
          ))}
        </div>
        <div className="h-2 rounded bg-foreground/70" style={{ width: `${(t.savings / max) * 100}%` }} aria-hidden />
      </div>
      <ul className="mt-3 grid gap-x-6 gap-y-0.5 text-sm sm:grid-cols-2">
        {r.parts.map((p, i) => (
          <li key={p.label} className="flex justify-between gap-2"><span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: [RED, OCHRE, BLUE, TEAL, GREY][i] }} />{p.label}</span><span className="whitespace-nowrap tabular-nums">{fmt(p.value)} €</span></li>
        ))}
      </ul>
      <p className="mt-3 text-base font-semibold" aria-live="polite">
        Siirtymä maksaa {fmt(r.cost)} €. {r.gap >= 0 ? `Säästöt riittävät, ja ${fmt(r.gap)} € jää puskuriksi.` : `Säästöistä puuttuu ${fmt(-r.gap)} €.`}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">Musta palkki: säästöt. Jos palkka tulee kuukauden lopussa ja vakuus vaaditaan heti, siirtymän hinta maksetaan ennen kuin uusi työ on tuottanut euroakaan.</p>
    </section>
  );
}

function SwapCalc() {
  const [from, setFrom] = useState<City>("Kemijärvi");
  const [to, setTo] = useState<City>("Helsinki");
  const [m2, setM2] = useState(70);
  const r = swap(from, to, m2);
  const sel = "rounded-md border bg-background px-2 py-1";
  return (
    <section className="my-6 rounded-xl border p-4" aria-label="Asunnonvaihtolaskuri">
      <h3 className="font-display text-xl">Mitä oman kodin myynnillä saa?</h3>
      <p className="mt-1 text-sm text-muted-foreground">Vanhojen osakeasuntojen keskimääräinen neliöhinta {PRICE_YEARS[1]}. Valitse lähtö- ja tulopaikkakunta.</p>
      <div className="mt-3 flex flex-wrap items-end gap-3 text-sm">
        <label className="flex flex-col gap-1"><span className="text-muted-foreground">Myyn asunnon</span>
          <span className="flex items-center gap-1"><input type="number" min={10} max={300} value={m2} onChange={(e) => setM2(Math.max(0, Number(e.target.value) || 0))} className={`${sel} w-20 tabular-nums`} /> m²</span></label>
        <label className="flex flex-col gap-1"><span className="text-muted-foreground">paikkakunnalla</span>
          <select value={from} onChange={(e) => setFrom(e.target.value as City)} className={sel}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="flex flex-col gap-1"><span className="text-muted-foreground">ja muutan</span>
          <select value={to} onChange={(e) => setTo(e.target.value as City)} className={sel}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      {r && (
        <div className="mt-4 flex items-end gap-6">
          {[[from, m2], [to, r.m2]].map(([c, a]) => (
            <div key={String(c) + a} className="flex flex-col items-center gap-1">
              <span className="block rounded-sm" style={{ width: `${Math.sqrt(Number(a)) * 9}px`, height: `${Math.sqrt(Number(a)) * 9}px`, background: CITY_COLOR[c as City], opacity: 0.8 }} />
              <span className="text-xs text-muted-foreground">{c}</span>
              <span className="font-semibold tabular-nums">{fmt(Number(a))} m²</span>
            </div>
          ))}
          <p className="pb-1 text-sm" aria-live="polite">Myyntihinnalla noin {fmt(r.value / 1000)} 000 € saa paikkakunnalta {to} keskimäärin <strong>{fmt(r.m2)} m²</strong>.</p>
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Keskihinnat kätkevät suuret erot asuntojen välillä, ja pienellä paikkakunnalla kauppoja on vähän (Kemijärvellä kymmeniä vuodessa). Lähde: Tilastokeskus, StatFin 13mx.</p>
    </section>
  );
}

function Page() {
  const mig = MIGRATION;
  const urbanFi: [number, number][] = URBAN.rows.map((r) => [r.year, r.fi]);
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <Link to="/paatokset" search={{ valittu: "maa" }} className="font-medium underline-offset-4 hover:underline">Päätöksen pitkä kaari →</Link>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Rakennemuutosten sarja · 1850–2050</p>
      <h1 className="mt-1 font-display text-4xl leading-tight">Kenellä on varaa lähteä työn perässä?</h1>

      <article className="mt-4 space-y-4 leading-relaxed">
        <p className="text-lg">
          Työpaikka toisella paikkakunnalla voi parantaa toimeentuloa. Ensin pitää kuitenkin maksaa muutto, löytää asunto ja selvitä
          ensimmäiseen palkkaan asti. Jos työsuhde on lyhyt, perheen on myös mietittävä, mitä tapahtuu työn päättyessä. Säästöillä voi
          kattaa siirtymän kulut ja ostaa aikaa. Ilman säästöjä työtarjous voi jäädä käyttämättä, vaikka palkka olisi nykyisiä tuloja parempi.
        </p>
        <p>
          Asumisen tuki voi antaa pienituloiselle mahdollisuuden pitää kotinsa ja etsiä työtä. Muuttoa harkitsevan on silti laskettava,
          paljonko uudesta palkasta jäisi käteen vuokran, työmatkojen ja tukien muutosten jälkeen. Jos laskelma on epävarma ja nykyinen
          arki on saatu juuri ja juuri toimimaan, jääminen voi olla järkevä valinta.
        </p>
        <TransitionCalc />
        <p className="font-semibold">
          Oikeus lähteä on laajentunut. Se, kenellä on varaa lähteä, riippuu yhä siitä, kuinka pitkän epävarman jakson hän pystyy kantamaan.
        </p>
        <p>
          Miten tähän päädyttiin? Vastausta voi etsiä kulkemalla nykyhetkestä taaksepäin aikaan, jolloin työ ja koti kuuluivat samaan vuokrasuhteeseen.
        </p>

        <h2 className="pt-4 font-display text-2xl">Kun työ veti kaupunkiin, asunto seurasi perässä</h2>
        <p>
          1960- ja 1970-lukujen Suomessa palkkatyö muutti sitä, missä perhe saattoi elää. Pientilalla koti ja osa elannosta olivat samassa
          paikassa. Kun työtä avautui teollisuudessa ja palveluissa, moni lähti kaupunkiin. Säännöllinen palkka saattoi lisätä nuoren aikuisen
          päätäntävaltaa, mutta sen saaminen edellytti usein uuden kodin löytämistä työpaikan läheltä. Asuntotuotannosta ja
          liikenneyhteyksistä tuli samalla työssäkäynnin edellytyksiä.{" "}
          <Src href="https://stat.fi/tietotrendit/artikkelit/2018/suomi-paasi-lansimaisen-kulutuksen-makuun-1960-luvulla">Tilastokeskus</Src>
        </p>
        <p>
          Osa lähti Ruotsiin. Vuosina 1960–1979 sinne muutti Suomesta noin 320 000 ihmistä. Kun paluumuutto otetaan huomioon, nettomuutto
          Suomesta Ruotsiin oli lähes 180 000. Muuton mittakaava kertoo, kuinka moni etsi mahdollisuuksia kotiseutunsa ulkopuolelta.
          Paluumuutto muistuttaa, että lähtö saattoi olla myös väliaikainen ratkaisu.{" "}
          <Src href="https://stat.fi/tietotrendit/artikkelit/2016/mita-kuuluu-suurille-ikaluokille">Tilastokeskus</Src>
        </p>
        <Chart label={`Maastamuutto ja maahanmuutto Suomessa ${mig[0]!.year}–${mig.at(-1)!.year}, tuhatta henkeä vuodessa; vuodet 1960–1979 korostettu.`}
          shade={[1960, 1979]} yUnit="tuhatta henkeä vuodessa · kaikki maat"
          lines={[
            { label: "Muutti Suomesta", color: RED, points: mig.map((r) => [r.year, r.out / 1000]) },
            { label: "Muutti Suomeen", color: TEAL, points: mig.map((r) => [r.year, r.in / 1000]) },
          ]} />
        <Claim status="data">
          Tilastokeskuksen mukaan Suomesta muutti vuosina 1960–1979 ulkomaille kaikkiaan {thousands(ABROAD_1960_79.out)} ihmistä ja Suomeen
          {" "}{thousands(ABROAD_1960_79.in)}; nettomuutto oli noin {thousands(ABROAD_1960_79.net)}. Ruotsi-luvut mahtuvat näihin kokonaislukuihin,
          mutta maittaista jakoa ei ole avoimessa tilastossa ennen vuotta 1990. Maastamuutto oli suurimmillaan {OUT_PEAK.year} ({thousands(OUT_PEAK.out)}),
          ja kuntien välinen muutto suhteessa väkilukuun {INTERNAL_PEAK.year} ({fmt(internalRate(INTERNAL_PEAK))} muuttoa tuhatta asukasta kohden).
        </Claim>
        <p>
          Perheelle muutto saattoi avata tien parempaan toimeentuloon. Kun moni lähti samalta seudulta, myös jäämisen ehdot muuttuivat. Jos
          asiakkaat ja lapsiperheet vähenevät, kaupan tai koulun ylläpito voi käydä vaikeammaksi. Kun palvelut etääntyvät, seuraava perhe
          joutuu punnitsemaan lähtöä eri tilanteessa kuin edellinen. Alueellinen eriytyminen rakentuu siis monista ratkaisuista, jotka ovat
          yksittäisille perheille järkeviä.
        </p>

        <h2 className="pt-4 font-display text-2xl">Miksi niin monella oli koti pientilalla?</h2>
        <p>
          Sodan jälkeen Suomi joutui järjestämään kodin suurelle joukolle ihmisiä, jotka olivat menettäneet asuinpaikkansa. Vuoden 1945
          maanhankintalain nojalla maata osoitettiin siirtoväelle ja muille laissa määritellyille ryhmille, kuten rintamamiehille. Moni
          siirtoväkeen kuulunut oli saanut elantonsa maataloudesta. Oma tila antoi perheelle uuden kodin ja mahdollisuuden tehdä työtä, jonka
          se jo osasi. Pienimmillä tiloilla toimeentulo saattoi silti edellyttää metsätöitä tai muita sivuansioita.{" "}
          <Src href="https://vintti.yle.fi/yle.fi/karjala/sivuf62c.html?id=36">Yle</Src>
        </p>
        <p>
          Tästä syntyy houkutteleva tulkinta: lykkäsikö sodanjälkeinen pientilojen rakentaminen siirtymää kaupunkeihin ja teki myöhemmästä
          muutosta rajumman? Pelkkä tapahtumien järjestys jättää kysymyksen auki. Maatalouden työ muuttui samaan aikaan kun kaupungeissa ja
          Ruotsissa avautui muita toimeentulon mahdollisuuksia. Perheen päätökseen vaikutti sekä se, mitä tilalta saattoi saada, että se, mitä
          muualla oli tarjolla.{" "}<Src href="https://yle.fi/a/20-94343">Yle</Src>
        </p>
        <Chart label={`Kaupunkiväestön osuus: Suomi ja Ruotsin, Tanskan ja Norjan vaihteluväli ${URBAN.first.year}–${URBAN.last.year}.`}
          shade={[URBAN.lockStart, URBAN.last.year]} yMin={40} yUnit="kaupunkiväestön osuus, % · korostettu: lukkojakso"
          band={{ lo: URBAN.rows.map((r) => [r.year, r.lo]), hi: URBAN.rows.map((r) => [r.year, r.hi]), label: "Ruotsi, Tanska ja Norja (pienin–suurin)" }}
          lines={[{ label: "Suomi", color: RED, points: urbanFi, width: 2.8 }]} />
        <Claim status="data">
          Data näyttää, milloin ero lukkiutui, mutta ei sitä, mikä sen aiheutti. Suomi on ollut kaikkia muita Pohjoismaita vähemmän kaupungistunut
          vuodesta {URBAN.lockStart} lähtien, {URBAN.years} vuotta yhtäjaksoisesti. Yksikään naapuri ei ole ollut muiden ulkopuolella yli {URBAN.placeboMax} vuotta.
          Vuonna {URBAN.last.year} Suomen osuus oli {fmt(URBAN.last.fi, 0)} %, naapureiden {fmt(URBAN.last.lo, 0)}–{fmt(URBAN.last.hi, 0)} %.{" "}
          <Link to="/paatokset" search={{ valittu: "maa" }} className="underline underline-offset-2">Laskentasäännöt ja kaari →</Link>
        </Claim>
        <p>
          Siirtoväkeä koskeva tutkimus tekee tarinasta kiinnostavamman. Matti Sarvimäki, Roope Uusitalo ja Markus Jäntti havaitsivat, että
          sodan vuoksi siirtyneet maaseudun asukkaat siirtyivät verrokkejaan useammin maatalouden ulkopuoliseen työhön ja kaupunkeihin –
          vaikka asutuspolitiikalla pyrittiin palauttamaan aiemmat elinolot. Tutkimus tarkastelee pakkomuuton vaikutusta, eikä maanhankintalain
          erillinen vaikutus koko Suomen kaupungistumiseen suoraan ratkea siitä. Havainto auttaa silti näkemään, kuinka{" "}
          <strong>sama perhe saattoi tarvita pientilaa päästäkseen jaloilleen ja myöhemmin palkkatyötä päästäkseen eteenpäin</strong>.{" "}
          <Src href="https://researchportal.helsinki.fi/en/publications/habit-formation-and-the-misallocation-of-labor-evidence-from-forc/">Helsingin yliopisto</Src>
        </p>
        <Claim status="lähde">Tutkimustulos on lähteen varassa; sivuston aineistolla sitä ei voi toistaa, koska siirtoväen ja verrokkien yksilötietoja ei ole mukana.</Claim>

        <h2 className="pt-4 font-display text-2xl">Ennen omaa tilaa piti saada päättää, lähteekö vai jääkö</h2>
        <p>
          Oman tilan merkitys ymmärretään paremmin, kun palataan 1800-luvulle. Maattoman ihmisen vapautta vaihtaa asuinpaikkaa ja hankkia
          elantonsa omin ehdoin rajoittivat palkollis- ja irtolaisuussäännöt. Palveluspaikka antoi laillisen aseman. Vuoden 1865
          palkollisasetus vahvisti työsuhteen sopimusluonnetta, ja vuodesta 1879 alkaen muuttovapaus laajeni ja palveluspakko purkautui
          1880-luvun alkuun mennessä. Vähävaraisen päätäntävalta kasvoi, kun hän sai enemmän vapautta lähteä etsimään työtä.{" "}
          <Src href="https://www.doria.fi/bitstream/handle/10024/170161/HT187_opt.pdf#page=21">Historiallinen Aikakauskirja</Src>
        </p>
        <Claim status="tulkinta">
          Ajoitus perustuu kartan ilmiöihin {nodeTitle("muuttorajoitukset-1817")} (1817–1883) ja {nodeTitle("tyovoiman-liikkumisvapaus-1879")} (1879–1883):
          rajoitukset purkautuivat vaiheittain, eikä yksi asetus poistanut palveluspakkoa kerralla.
        </Claim>
        <p>
          Torppariperheelle yhtä tärkeää oli mahdollisuus jäädä. Koti ja elanto olivat saman vuokrasuhteen varassa. Perhe saattoi raivata
          peltoa ja parantaa rakennuksia vuosia maalla, jonka tulevaisuudesta se ei itse päättänyt. Torpparikysymystä valmisteltiin jo ennen
          itsenäistymistä. Sisällissodan jälkeen hyväksytty vuoden 1918 lunastuslaki antoi vuokraviljelijälle oikeuden lunastaa vuokra-alueensa
          maanomistajan suostumuksesta riippumatta. Oma tila saattoi vahvistaa omavaraisuutta ja antaa perheelle omaisuutta, jonka varaan
          suunnitella tulevaa.{" "}
          <Src href="https://www.doria.fi/bitstream/handle/10024/127315/Kapinan_aikana_painetut_Suomen_asetuskokoelman_numerot_10-33.pdf#page=17">Suomen asetuskokoelma 1918</Src>
        </p>
        <p>
          Muuttovapaus ja torpparivapautus lisäsivät päätäntävaltaa eri suunnista. <strong>Toinen helpotti lähtemistä, toinen vahvisti
          mahdollisuutta jäädä.</strong> Vähävaraiselle perheelle molemmilla oli väliä. Jos lähteminen vie kodin ja jääminen jättää
          toimeentulon toisen päätettäväksi, vaihtoehtoja on käytännössä vähän.
        </p>

        <Stations />

        <h2 className="pt-4 font-display text-2xl">Entä jos työ ei tulevaisuudessa tarvitse pysyvää osoitetta?</h2>
        <p>
          Osalle ihmisistä etätyö voi antaa mahdollisuuden vaihtaa työtä muuttamatta. Hoiva, rakentaminen ja monet palvelut vaativat edelleen
          tekijän paikan päälle. Ja jos työ koostuu lyhyistä jaksoista eri paikoissa, vaihtuva työ voi lisätä asumisen epävarmuutta.
          Pienituloisen kannalta ratkaisevaa on, voiko pitää kotinsa myös silloin, kun työn paikka tai tulot muuttuvat.
        </p>
        <Chart label={`Vanhojen osakeasuntojen neliöhinta viidellä paikkakunnalla ${PRICE_YEARS[0]}–${PRICE_YEARS[1]}.`} yUnit="€/m², vanhat osakeasunnot"
          lines={CITIES.map((c) => ({ label: c, color: CITY_COLOR[c], points: PRICES[c] }))} />
        <Claim status="data">
          Helsingissä neliö maksoi {PRICE_YEARS[0]} {fmt(RATIO.first, 1)} kertaa ja {PRICE_YEARS[1]} {fmt(RATIO.last, 1)} kertaa niin paljon kuin Kemijärvellä.
          Hinnat ovat nimellisiä; suhde ei riipu inflaatiosta. Helsingissä ja Tampereella hinnat nousivat, Kemijärvellä ja Kiuruvedellä eivät.
        </Claim>
        <p>
          Kun kodin myynnillä saa kasvukeskuksesta yhä pienemmän osan, oma asunto voi sitoa jäämään samaan tapaan kuin vuokrasuhde sitoi torpan.
          Ero on siinä, että nyt side on taloudellinen eikä oikeudellinen.
        </p>
        <SwapCalc />
        <p>
          Torpparivapautus auttoi perheitä jäämään sinne, missä niillä jo oli koti ja työtä. Teollistuvassa Suomessa moni löysi uuden kodin
          sieltä, missä oli palkkatyötä. Nyt työpaikan vastaanottaminen voi riippua siitä, löytyykö kohtuuhintainen koti ja riittävätkö rahat
          itse siirtymään. Sosiaaliturvan, asumisen ja liikenneyhteyksien merkitys näkyy siinä, kuinka monella on käytännössä mahdollisuus
          tehdä tuollainen vaihdos.
        </p>
        <p className="font-semibold">
          Yhteiskunnan joustovara näkyy siinä, pystyykö pienituloinen vaihtamaan työtä menettämättä kotinsa turvaa. Yhtä tärkeää on, voiko hän
          jäädä kotiinsa ja silti löytää työtä, jolla elää.
        </p>
        <p>Tästä joustovarasta tämän artikkelin kysymys lopulta on: kenellä on varaa lähteä – ja kenellä varaa jäädä.</p>

        <section className="mt-6 rounded-xl border p-4 text-sm">
          <h2 className="font-display text-lg">Avoin kysymys</h2>
          <p className="mt-1">Estävätkö asuntojen hintaerot muuttoa työn perässä nyt enemmän kuin 1960-luvulla, vai korvaavatko etätyö ja työmatkat muuton? Sivuston aineistoilla tätä ei vielä ole testattu.</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Link to="/paatokset" search={{ valittu: "maa" }} className="font-medium underline underline-offset-4">Päätöksen pitkä kaari: pientilallisuus →</Link>
            <Link to="/siirtyman-kuntotesti" className="font-medium underline underline-offset-4">Siirtymän kuntotesti →</Link>
            <Link to="/kotitalouksien-kuntotesti" className="font-medium underline underline-offset-4">Kotitalouksien kuntotesti →</Link>
          </p>
        </section>
        <p className="text-xs text-muted-foreground">
          Merkinnät: <em>tarkistettu datasta</em> = luku luetaan sivuston aineistosta ({MIGRATION_SOURCE}; StatFin 13mx; Gapminder/Maailmanpankki),{" "}
          <em>lähteen varassa</em> = tulos on lainattu tutkimuksesta, <em>tulkinta</em> = toimituksellinen johtopäätös. Tämä artikkeli kuuluu
          julkaisusarjaan, joka tarkastelee Suomen yhteiskunnan rakennemuutoksia vuosina 1850–2050. Sarja pohjautuu vuosina 2025–2026 koottuun
          tietokantaan, jonka aineistoa on analysoitu tekoälyn avulla.
        </p>
      </article>
    </main>
  );
}
