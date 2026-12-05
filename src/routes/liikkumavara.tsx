import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BLUE, Chart, Claim, GREY, RED, SeriesNote, Src, TEAL } from "@/components/Publication";
import {
  ALL, BASIC, FULL_FIRST, FULL_LAST, FULL_REAL_CHANGE, MEASURED, OVER_BASE, OWNERS, PERUSOSA, Q1, Q3, Q5, QUINTILES, RENTERS, SOCIO, YEAR,
  curve, fmt, shockShare, thousands,
} from "@/lib/liikkumavara";

export const Route = createFileRoute("/liikkumavara")({
  head: () => ({
    meta: [
      { title: "Kun turva riittää arkeen, mutta ei elämänmuutokseen – Murrosmatriisi" },
      { name: "description", content: `Asuminen maksaa kaikille tuloryhmille lähes saman euromäärän. Vuokralla asuville pienituloisille jää asumisen jälkeen keskimäärin ${RENTERS.after} € kuukaudessa, ${OVER_BASE} € yli toimeentulotuen perusosan.` },
      { property: "og:title", content: "Kun turva riittää arkeen, mutta ei elämänmuutokseen" },
      { property: "og:description", content: "Elämänmuutos vaatii rahaa ennen kuin se tuottaa tuloa. Mitä asumisen jälkeen jää, ja miksi pienestä summasta ei rakennu siltaa." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const INK = "#17323a";
const pct = (v: number) => fmt(v, 0) + " %";

/** Tuloviidennekset palkkeina: asuminen ja se, mitä jää. */
function QuintileBars() {
  const max = Q5.income;
  return (
    <figure className="my-4 rounded-xl border p-3" aria-label="Tulot, asumiskustannukset ja asumisen jälkeen jäävä raha tuloviidenneksittäin">
      <div className="space-y-3">
        {QUINTILES.map((q) => (
          <div key={q.id}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold">{q.id === "I" ? "I · pienituloisin 20 %" : q.id === "V" ? "V · suurituloisin 20 %" : q.id}</span>
              <span className="tabular-nums text-muted-foreground">tulot {fmt(q.income)} € · asuminen <span style={{ color: RED }}>{fmt(q.housing)} €</span> · jää <span style={{ color: TEAL }}>{fmt(q.after)} €</span></span>
            </div>
            <div className="mt-1 flex h-5 overflow-hidden rounded" style={{ width: `${(q.income / max) * 100}%` }}>
              <span style={{ width: `${(q.housing / q.income) * 100}%`, background: RED }} />
              <span className="flex-1" style={{ background: TEAL }} />
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4" style={{ background: RED }} />asumiskustannukset</span>
        <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-4" style={{ background: TEAL }} />jää muuhun elämiseen</span>
        <span>€/kk kulutusyksikköä kohden, {YEAR}</span>
      </figcaption>
    </figure>
  );
}

/** Liikkumavarakäyrä: tulot ja asumisen jälkeen jäävä raha. */
function Curve() {
  const W = 560, H = 380, L = 54, R = 14, T = 12, B = 40, X0 = 900, X1 = 3300, Y0 = 300, Y1 = 2900;
  const x = (v: number) => L + ((v - X0) / (X1 - X0)) * (W - L - R);
  const y = (v: number) => H - B - ((v - Y0) / (Y1 - Y0)) * (H - T - B);
  const qs = QUINTILES.filter((q) => q.income <= X1);
  const renters = MEASURED.filter((m) => m.id !== "pienituloiset-oma");
  const [hover, setHover] = useState<string | null>(null);
  const soc = SOCIO.filter((s) => s.income <= X1);
  return (
    <figure className="my-4 rounded-xl border p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Tulot ja asumisen jälkeen jäävä raha: tuloviidennekset, vuokralla asuvat ryhmät ja perusosa">
        <defs><clipPath id="lv-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath></defs>
        {[500, 1000, 1500, 2000, 2500].map((v) => (
          <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="stroke-border" />
            <text x={L - 6} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[12px]">{fmt(v)}</text></g>
        ))}
        {[1000, 1500, 2000, 2500, 3000].map((v) => <text key={v} x={x(v)} y={H - B + 16} textAnchor="middle" className="fill-muted-foreground text-[12px]">{fmt(v)}</text>)}
        <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">tulot, €/kk →</text>
        <g clipPath="url(#lv-clip)">
          <polygon points={[...QUINTILES.map((q) => `${x(q.income)},${y(q.income)}`), ...[...QUINTILES].reverse().map((q) => `${x(q.income)},${y(q.after)}`)].join(" ")} fill={RED} opacity={0.12} />
          <line x1={x(X0)} y1={y(X0)} x2={x(Y1)} y2={y(Y1)} stroke={RED} strokeDasharray="3 4" opacity={0.7} />
          <line x1={L} x2={W - R} y1={y(PERUSOSA)} y2={y(PERUSOSA)} stroke={TEAL} strokeWidth={1.5} strokeDasharray="6 4" />
          <polyline points={QUINTILES.map((q) => `${x(q.income)},${y(q.after)}`).join(" ")} fill="none" stroke={INK} strokeWidth={3} className="dark:stroke-foreground" />
        </g>
        <text x={x(1900)} y={y(1900) - 8} className="text-[11px]" fill={RED} transform={`rotate(-41 ${x(1900)} ${y(1900) - 8})`}>jos asuminen olisi ilmaista</text>
        <text x={W - R} y={y(PERUSOSA) + 15} textAnchor="end" className="text-[11px] font-semibold" fill={TEAL}>perusosa {PERUSOSA} €</text>
        {soc.map((s) => (
          <g key={s.label} onMouseEnter={() => setHover(s.label)} onMouseLeave={() => setHover(null)}>
            <circle cx={x(s.income)} cy={y(curve(s.income))} r={4.5} className="fill-background" stroke={BLUE} strokeWidth={2} />
            <title>{`${s.label}: tulot ${fmt(s.income)} €/kk (vain tulot tilastoidaan)`}</title>
          </g>
        ))}
        {qs.map((q) => (
          <g key={q.id}><circle cx={x(q.income)} cy={y(q.after)} r={5.5} fill={INK} className="dark:fill-foreground" />
            <text x={x(q.income) + 9} y={y(q.after) + 15} className="fill-foreground text-[12px] font-semibold">{q.id}</text></g>
        ))}
        {renters.map((m) => (
          <g key={m.id} onMouseEnter={() => setHover(m.id)} onMouseLeave={() => setHover(null)}>
            <circle cx={x(m.income)} cy={y(m.after)} r={5.5} fill={RED} />
            <title>{`${m.label}: tulot ${fmt(m.income)} €, jää ${fmt(m.after)} €`}</title>
          </g>
        ))}
      </svg>
      <p className="min-h-[1.25rem] text-sm" aria-live="polite">
        {(() => {
          const m = MEASURED.find((r) => r.id === hover); if (m) return <><b style={{ color: RED }}>{m.label}</b>: tulot {fmt(m.income)} €, asuminen {fmt(m.housing)} €, jää {fmt(m.after)} € ({thousands(m.persons)} henkeä)</>;
          const s = SOCIO.find((r) => r.label === hover); if (s) return <><b style={{ color: BLUE }}>{s.label}</b>: tulot {fmt(s.income)} €/kk; asumiskustannusta ei tilastoida, joten piste on käyrällä.</>;
          return <span className="text-muted-foreground">Vie osoitin pisteen päälle.</span>;
        })()}
      </p>
      <ul className="mt-2 grid gap-x-6 gap-y-0.5 text-sm sm:grid-cols-2">
        {renters.map((m) => <li key={m.id} className="flex justify-between gap-2"><span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: RED }} />{m.label}</span><span className="tabular-nums">jää {fmt(m.after)} €</span></li>)}
        {soc.map((s) => <li key={s.label} className="flex justify-between gap-2"><span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: BLUE }} />{s.label}</span><span className="tabular-nums text-muted-foreground">tulot {fmt(s.income)} €</span></li>)}
      </ul>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        Musta käyrä kulkee tuloviidennesten I–IV kautta (V: tulot {fmt(Q5.income)} €, jää {fmt(Q5.after)} €, kuvan ulkopuolella). Vaalea vyö on asumiskustannus.
        Punaiset pisteet ovat mitattuja vuokralla asuvia ryhmiä. Sinisille ryhmille tilastoidaan vain tulot, joten ne on sijoitettu käyrälle tulojensa kohdalle.
      </figcaption>
    </figure>
  );
}

/** Sama lisälasku, eri paino: lukijan valitsema yllätysmeno suhteessa jäljelle jäävään. */
function Shock() {
  const [cost, setCost] = useState(100);
  const rows = [
    { label: `Toimeentulotuen perusosa`, left: PERUSOSA, color: TEAL },
    { label: "Pienituloiset vuokralla", left: RENTERS.after, color: RED },
    { label: "Tuloviidennes I", left: Q1.after, color: RED },
    { label: "Tuloviidennes III", left: Q3.after, color: GREY },
    { label: "Tuloviidennes V", left: Q5.after, color: INK },
  ];
  return (
    <section className="my-6 rounded-xl border p-4" aria-label="Yllätysmenon paino">
      <h3 className="font-display text-xl">Sama lisälasku, eri paino</h3>
      <p className="mt-1 text-sm text-muted-foreground">Valitse yllätysmeno, esimerkiksi hammaslääkäri, rikkoutunut puhelin tai matkakortti uuteen työhön. Kuinka suuren osan se vie kuukaudesta, kun asuminen on maksettu?</p>
      <label className="mt-3 flex items-center gap-3">
        <span className="w-24 font-display text-3xl tabular-nums">{fmt(cost)} €</span>
        <input type="range" min={20} max={600} step={10} value={cost} onChange={(e) => setCost(Number(e.target.value))} className="w-full accent-[#a03f28]" aria-label="Yllätysmenon suuruus euroina" />
      </label>
      <ul className="mt-3 space-y-2">
        {rows.map((r) => { const s = Math.min(100, shockShare(cost, r.left)); return (
          <li key={r.label} className="grid grid-cols-[10rem_1fr_3.5rem] items-center gap-2 text-sm sm:grid-cols-[13rem_1fr_3.5rem]">
            <span>{r.label} <span className="text-muted-foreground">({fmt(r.left)} €)</span></span>
            <span className="h-3 rounded bg-muted"><span className="block h-3 rounded" style={{ width: `${s}%`, background: r.color }} /></span>
            <span className="text-right font-semibold tabular-nums">{pct(shockShare(cost, r.left))}</span>
          </li>
        ); })}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">Osuus = yllätysmeno / asumisen jälkeen jäävä raha kuukaudessa. Ryhmien luvut ovat keskiarvoja kulutusyksikköä kohden; perusosa on yksin asuvan määrä.</p>
    </section>
  );
}

function Page() {
  const base = import.meta.env.BASE_URL;
  const full = BASIC.full;
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
        <Link to="/varaa-lahtea" className="font-medium underline-offset-4 hover:underline">Kenellä on varaa lähteä työn perässä? →</Link>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Perusturva · elämänmuutoksen liikkumavara</p>
      <h1 className="mt-1 font-display text-4xl leading-tight">Kun turva riittää arkeen, <span style={{ color: RED }}>mutta ei elämänmuutokseen</span></h1>

      <article className="mt-4 space-y-4 leading-relaxed">
        <p className="text-lg">
          Elämänmuutos vaatii rahaa ennen kuin se tuottaa tuloa. Uusi työ voi edellyttää matkakorttia, työvaatteita tai muuttoa jo ennen
          ensimmäistä palkkaa. Opiskelu voi tarkoittaa välineitä ja odotusta. Jos kaikki kuluu selviytymiseen, ensimmäinen askel voi jäädä
          ottamatta, vaikka halua olisi.
        </p>
        <p>
          Tässä artikkelissa ei verrata tuloja vaan <em>liikkumavaraa</em>: sitä rahaa, joka jää, kun asuminen on maksettu. Siitä katetaan
          ruoka, lääkkeet, liikenne ja laskut, ja vasta sen jälkeen jää jotain säästöön, yllätyksiin tai muutokseen.
        </p>

        <h2 className="pt-4 font-display text-2xl">Asuminen maksaa kaikille lähes saman verran</h2>
        <p>
          Asumiseen kuluu pienituloisimmalla viidenneksellä keskimäärin {fmt(Q1.housing)} euroa kuukaudessa ja suurituloisimmalla {fmt(Q5.housing)} euroa.
          Ero on pieni, mutta se, mitä jää, ei ole: pienituloisimmalle {fmt(Q1.after)} euroa, suurituloisimmalle {fmt(Q5.after)} euroa.
        </p>
        <QuintileBars />
        <Claim status="data">
          Tilastokeskuksen tulonjakotilaston mukaan vuonna {YEAR} pienituloisimman viidenneksen tulot olivat keskimäärin {fmt(Q1.income)} €/kk ja asumisen
          jälkeen jäi {fmt(Q1.after)} €. Suurituloisimmalla tulot olivat {fmt(Q5.income)} € ja jäi {fmt(Q5.after)} €. Asumiskustannukset veivät yli 40 %
          tuloista {fmt(Q1.over40, 1)} %:lla pienituloisimmista ja {fmt(Q5.over40, 1)} %:lla suurituloisimmista, vaikka asumistuki on mukana tuloissa.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Pohjalla jää perusosan verran</h2>
        <p>
          Viidenneksen keskiarvo kätkee eron, joka syntyy asumismuodosta. Pienituloisia vuokralla asuvia on {thousands(RENTERS.persons)}. Heidän tulonsa olivat
          keskimäärin {fmt(RENTERS.income)} euroa kuukaudessa, asumiseen meni {fmt(RENTERS.housing)} euroa, ja jäljelle jäi {fmt(RENTERS.after)} euroa.
          Omistusasunnossa asuvilla pienituloisilla jäi {fmt(OWNERS.after)} euroa.
        </p>
        <p>
          Toimeentulotuen perusosa yksin asuvalle on {PERUSOSA} euroa kuukaudessa. Se on mitoitettu kattamaan arjen menot sen jälkeen, kun asuminen on maksettu.
          Vuokralla asuvien pienituloisten keskimääräinen liikkumavara on siis vain {OVER_BASE} euroa perusosan yläpuolella.
        </p>
        <Claim status="lähde">
          Perusosan määrä {PERUSOSA} €/kk yksin asuvalle on Kelan ilmoittama, eikä sitä lueta sivuston aineistosta. Vertailu on suuntaa antava: ryhmän luku on
          keskiarvo kulutusyksikköä kohden, perusosa yksin asuvan määrä.
        </Claim>
        <Curve />

        <h2 className="pt-4 font-display text-2xl">Pieni summa ei ole silta</h2>
        <p>
          Kun asuminen on maksettu ja kuukauden raha riittää arkeen, mikään ei ole vielä mennyt pieleen. Ongelma näkyy vasta, kun jotain pitäisi muuttaa.
          Kolme asiaa tekee siirtymästä vaikean juuri silloin, kun liikkumavaraa on vähiten.
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li><strong>Puskurin niukkuus.</strong> Toimeentulotuessa käytettävissä olevat varat otetaan huomioon. Säästäminen ei ole kiellettyä, mutta varautumiselle jää vähän tilaa.</li>
          <li><strong>Menot ennen tuloa.</strong> Työmatka, työvälineet, vuokravakuus tai muutto voivat vaatia rahaa ennen ensimmäistä palkkaa. Kela voi myöntää täydentävää ja hyvinvointialue ehkäisevää toimeentulotukea, mutta niitä on haettava erikseen.</li>
          <li><strong>Lyhyt aikajänne.</strong> Toimeentulotuki myönnetään yleensä kuukaudeksi kerrallaan. Elämänmuutos vaatii suunnitelman, joka ulottuu kuukautta pidemmälle.</li>
        </ol>
        <Claim status="lähde">
          Säännöt: Kela, toimeentulotuen tulot ja varat sekä tuen laskeminen. Kohdat kuvaavat toimeentulotukea, eivät kaikkia perusturvan etuuksia.
        </Claim>
        <Shock />

        <h2 className="pt-4 font-display text-2xl">Keitä perusturvan varassa on?</h2>
        <p>
          Kokonaan perusturvan varassa eli vuonna {FULL_LAST.year} {thousands(FULL_LAST.persons)} ihmistä. Heidän tulonsa olivat keskimäärin {fmt(FULL_LAST.income)} euroa
          kuukaudessa kulutusyksikköä kohden. Vuoden {FULL_LAST.year} hinnoin sama ryhmä sai vuonna {FULL_FIRST.year} keskimäärin {fmt(FULL_FIRST.real)} euroa,
          eli ryhmän keskitulo on reaalisesti {fmt(Math.abs(FULL_REAL_CHANGE))} % pienempi.
        </p>
        <Chart label={`Kokonaan perusturvan varassa olevien keskimääräiset kuukausitulot ${full[0]!.year}–${FULL_LAST.year}, nimellisinä ja vuoden ${FULL_LAST.year} hinnoin`}
          yUnit="€/kk kulutusyksikköä kohden" yMin={900}
          lines={[
            { label: `vuoden ${FULL_LAST.year} hinnoin`, color: RED, points: full.map((b) => [b.year, b.real]) },
            { label: "nimellisinä", color: GREY, points: full.map((b) => [b.year, b.income]), dash: true },
          ]} />
        <Claim status="data">
          Tilastokeskus, taulukko 15bu: kokonaan perusturvan varassa olevat ({thousands(full[0]!.persons)} vuonna {full[0]!.year}, {thousands(FULL_LAST.persons)} vuonna {FULL_LAST.year}).
          Reaaliluvut on laskettu kuluttajahintaindeksillä (11xt). Luku on ryhmän keskiarvo, ei samojen ihmisten tulo: ryhmään tulee ja siitä lähtee ihmisiä joka vuosi.
        </Claim>

        <h2 className="pt-4 font-display text-2xl">Mitä tästä voi päätellä</h2>
        <p>
          Perusturva tekee sen, mihin se on mitoitettu: se pitää arjen käynnissä. Samalla se mitoittaa liikkumavaran niin pieneksi, että muutoksen
          ensimmäinen askel on rahoitettava jostain muualta. Liike on lääke, mutta liike maksaa.
        </p>
        <Claim status="tulkinta">
          Muutoksen este voi olla rahan puute, ei halun puute. Artikkeli näyttää rahan määrän ja säännöt, mutta se ei mittaa, kuinka moni jää paikalleen niiden takia.
          Syy-yhteyttä liikkumavaran ja elämänmuutosten välillä ei ole testattu.
        </Claim>
        <p>
          Jos siirtymä on muutto työn perässä, sen hinnan voi laskea omilla luvuillaan artikkelissa{" "}
          <Link to="/varaa-lahtea" className="underline underline-offset-2">Kenellä on varaa lähteä työn perässä?</Link>
        </p>

        <section className="my-6 rounded-xl border p-4">
          <h3 className="font-display text-xl">Jaa kuvana</h3>
          <p className="mt-1 text-sm text-muted-foreground">Artikkelin ydin yhtenä kuvana (1080 × 1350, sopii Facebookiin ja Instagramiin).</p>
          <a href={`${base}kuvat/liikkumavara-facebook.png`} download className="mt-3 inline-block">
            <img src={`${base}kuvat/liikkumavara-facebook.png`} alt="Infografiikka: Kun turva riittää arkeen, mutta ei elämänmuutokseen. Pienituloisille vuokralla asuville jää asumisen jälkeen 592 €, 13 € yli perusosan. Rahan puute voi olla muutoksen este." className="w-full max-w-sm rounded-lg border" loading="lazy" />
          </a>
        </section>

        <p className="text-sm text-muted-foreground">
          Lähteet: <Src href="https://pxdata.stat.fi/PxWeb/pxweb/fi/StatFin/StatFin__tjt/">Tilastokeskus, tulonjakotilasto</Src> (152w, 12g4, 12g9, 12ci, 15bu, {YEAR}),
          kuluttajahintaindeksi (11xt); Kela, toimeentulotuki. Kaikki luvut ovat keskiarvoja kulutusyksikköä kohden (ensimmäinen aikuinen 1, muut aikuiset 0,5, lapset 0,3),
          ja tuloihin sisältyvät tuet, myös asumistuki. Koko väestössä asumisen jälkeen jäi keskimäärin {fmt(ALL.after)} €/kk.
        </p>
        <SeriesNote />
      </article>
    </main>
  );
}
