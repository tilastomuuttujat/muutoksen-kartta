import { createFileRoute, Link } from "@tanstack/react-router";
import { BLUE, Chart, Claim, GREY, OCHRE, RED, SeriesNote, TEAL } from "@/components/Publication";
import {
  Q1,
  Q4,
  dkLagRows,
  lagRows,
  logPct,
  num,
  pct,
  pts,
  q1Contrib,
  q1Parts,
  tfrChange,
} from "@/lib/synteesi";

const DOC =
  "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/synteesi-pilotti.md";
const REG = "https://github.com/tilastomuuttujat/muutoksen-kartta/commit/23e1a4c";

export const Route = createFileRoute("/synteesi")({
  head: () => ({
    meta: [
      { title: "Synteesi: kestävätkö kerrosten väliset havainnot vastakokeen? – Murrosmatriisi" },
      {
        name: "description",
        content:
          "Synteesipilotin kaksi havaintoa testattiin etukäteen kirjatuilla vastakokeilla. Tuotannon ja tulojen eriytyminen kestää; nuorten tulojen ja syntyvyyden viive ei toistunut Tanskassa.",
      },
      {
        property: "og:title",
        content: "Synteesi: kestävätkö kerrosten väliset havainnot vastakokeen?",
      },
      {
        property: "og:description",
        content: "Kaksi pilottihavaintoa, etukäteen kirjatut vastakokeet ja niiden tulokset.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const COUNTRY: Record<string, { name: string; color: string }> = {
  FI: { name: "Suomi", color: BLUE },
  SE: { name: "Ruotsi", color: OCHRE },
  NO: { name: "Norja", color: GREY },
  DK: { name: "Tanska", color: TEAL },
};

function Verdict({
  q,
  title,
  label,
  color,
  children,
}: {
  q: string;
  title: string;
  label: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{q}</p>
      <p className="mt-1 font-display text-lg leading-snug">{title}</p>
      <p className="mt-2">
        <span
          className="rounded-full px-2 py-0.5 text-xs font-semibold text-white"
          style={{ background: color }}
        >
          {label}
        </span>
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

/** Vaakapalkit: arvot log-yksikköinä tai osuuksina, nollaviiva keskellä tarvittaessa. */
function Bars({
  rows,
  unit,
  fmtv,
  label,
}: {
  rows: { id: string; label: string; value: number; color: string }[];
  unit: string;
  fmtv: (v: number) => string;
  label: string;
}) {
  const max = Math.max(...rows.map((r) => Math.abs(r.value)));
  const hasNeg = rows.some((r) => r.value < 0);
  return (
    <figure className="my-4 rounded-xl border p-3" aria-label={label}>
      <div className="space-y-2">
        {rows.map((r) => {
          const w = (Math.abs(r.value) / max) * (hasNeg ? 50 : 100);
          const left = hasNeg ? (r.value < 0 ? 50 - w : 50) : 0;
          return (
            <div key={r.id}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span>{r.label}</span>
                <span className="tabular-nums font-semibold">{fmtv(r.value)}</span>
              </div>
              <div className="relative mt-1 h-3 rounded bg-muted/50">
                {hasNeg && <span className="absolute inset-y-0 left-1/2 w-px bg-foreground/40" />}
                <span
                  className="absolute inset-y-0 rounded"
                  style={{ left: `${left}%`, width: `${w}%`, background: r.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-2 text-xs text-muted-foreground">{unit}</figcaption>
    </figure>
  );
}

/** Viivekorrelaatiot: Suomi kaikilla viiveillä, Tanska viiveillä 0–3. Testattu viive korostettu. */
function LagChart() {
  const fi = lagRows("25_29"),
    dk = dkLagRows("25_29");
  const ks = [-3, -2, -1, 0, 1, 2, 3];
  const W = 460,
    H = 230,
    L = 40,
    R = 10,
    T = 14,
    B = 46;
  const slot = (W - L - R) / ks.length,
    bw = slot * 0.32;
  const y = (r: number) => T + (1 - (r + 0.6) / 1.2) * (H - T - B);
  const tested = Q4.tanskan_valinta.k;
  return (
    <figure className="my-4 rounded-xl border p-3">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto h-auto w-full max-w-xl"
        role="img"
        aria-label="Korrelaatio nuorten tulomuutoksen ja 25–29-vuotiaiden hedelmällisyysmuutoksen välillä eri viiveillä, Suomi ja Tanska"
      >
        {[-0.6, -0.3, 0, 0.3, 0.6].map((v) => (
          <g key={v}>
            <line
              x1={L}
              x2={W - R}
              y1={y(v)}
              y2={y(v)}
              className="stroke-border"
              strokeWidth={v === 0 ? 1.5 : 1}
            />
            <text
              x={L - 4}
              y={y(v) + 4}
              textAnchor="end"
              className="fill-muted-foreground text-[12px]"
            >
              {num(v, 1)}
            </text>
          </g>
        ))}
        {ks.map((k, i) => {
          const cx = L + slot * (i + 0.5);
          const f = fi.find((t) => t.k === k),
            d = dk.find((t) => t.k === k);
          return (
            <g key={k}>
              {k === tested && (
                <rect
                  x={cx - slot / 2 + 2}
                  y={T}
                  width={slot - 4}
                  height={H - T - B}
                  fill={RED}
                  opacity={0.07}
                />
              )}
              {f?.r != null && (
                <rect
                  x={cx - bw - 1}
                  width={bw}
                  y={Math.min(y(f.r), y(0))}
                  height={Math.abs(y(f.r) - y(0))}
                  fill={BLUE}
                />
              )}
              {d?.r != null && (
                <rect
                  x={cx + 1}
                  width={bw}
                  y={Math.min(y(d.r), y(0))}
                  height={Math.abs(y(d.r) - y(0))}
                  fill={TEAL}
                />
              )}
              <text
                x={cx}
                y={H - B + 16}
                textAnchor="middle"
                className="fill-muted-foreground text-[12px]"
              >
                {k > 0 ? `+${k}` : k}
              </text>
            </g>
          );
        })}
        <text x={L} y={H - 8} className="fill-muted-foreground text-[11px]">
          ← syntyvyyden muutos edellä
        </text>
        <text x={W - R} y={H - 8} textAnchor="end" className="fill-muted-foreground text-[11px]">
          tulomuutos edellä (vuotta) →
        </text>
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4" style={{ background: BLUE }} />
          Suomi, 25–34-v. tulo
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4" style={{ background: TEAL }} />
          Tanska, 25–29-v. tulo
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 opacity-40" style={{ background: RED }} />
          testattu viive
        </span>
        <span>
          Pearsonin r, vuosimuutokset rajattu 5–95 %:iin ja AR(1)-suodatettu. Tanskasta vain viiveet
          0–3.
        </span>
      </figcaption>
    </figure>
  );
}

function Page() {
  const v1 = Q1.V1,
    v2 = Q1.V2,
    v3 = Q1.V3,
    nu = Q1.lisa_nuoret;
  const fi = Q4.suomi_lapaisi!,
    dk = Q4.V6_tanska;
  const r30 = Q4.V4_paa.find((t) => t.ika === "30_34" && t.k === 0)!;
  const r1 = Q4.V4_paa.find((t) => t.ika === "25_29" && t.k === 1)!;
  const rev2 = Q4.V5_kaanteinen.find((t) => t.ika === "25_29" && t.k === -2)!;
  const others = Q4.V4_paa.filter((t) => t !== fi && t !== r30);
  const [y0, y1] = Q1.jakso as [number, number];
  const S = Q1.sarjat,
    T4 = Q4.sarjat;
  const parts = q1Parts();
  const tfr = tfrChange();
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap gap-4 text-sm">
        <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">
          ← Murrosmatriisi
        </Link>
        <Link to="/naytto" className="font-medium underline-offset-4 hover:underline">
          Näyttöverkko →
        </Link>
        <a
          href={`${import.meta.env.BASE_URL}maasto-v09/index.html`}
          className="font-medium underline-offset-4 hover:underline"
        >
          Tilastomaaston tutkimussynteesi v0.9 (tutkiva, ei esirekisteröity) →
        </a>
        <a
          href={`${import.meta.env.BASE_URL}maasto-v10/index.html`}
          className="font-medium underline-offset-4 hover:underline"
        >
          Neljä yhteiskunnallista kykyä v1.0 (tutkiva, ei esirekisteröity) →
        </a>
        <a href={`${import.meta.env.BASE_URL}maasto-v20/index.html`} className="font-medium underline-offset-4 hover:underline">Tutkimuksesta ratkaisuihin v2.0 (tutkiva) →</a>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Synteesi · pilotti
      </p>
      <h1 className="mt-1 font-display text-4xl leading-tight">
        Kestävätkö kerrosten väliset havainnot vastakokeen?
      </h1>

      <article className="mt-4 space-y-4 leading-relaxed">
        <p className="text-lg">
          Synteesi etsii yhteyksiä yhteiskunnan kerrosten välillä: tuotannon, tulojen, toimintavaran
          ja inhimillisten seurausten. Pilotti nosti esiin kaksi kiinnostavaa havaintoa. Kerrosten
          yhdistäminen tuottaa kuitenkin helposti myös näennäisiä yhteyksiä, joten kummallekin
          havainnolle tehtiin vastakokeet ennen kuin niitä viedään Näyttöverkkoon.
        </p>
        <p>
          Vastakokeiden säännöt{" "}
          <a href={REG} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            kirjattiin ennen ajoa
          </a>
          . Tulokset ja kaikki säännöt ovat{" "}
          <a href={DOC} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            rekisterissä
          </a>
          . Toisen kysymyksen suomalainen tulos oli jo nähty pilotissa, joten se ei ole sokko. Uutta
          tietoa tuovat monivertailukorjaus, käänteisen suunnan kontrolli ja Tanskan toisto.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <Verdict
            q="Kysymys 1"
            title="Kasvoivatko kotitalouksien tulot tuotantoa nopeammin?"
            label={Q1.arvio}
            color={TEAL}
          >
            Ero ei ole pääosin hintojen mittausilmiö. Tulojen osuus BKT:sta kasvoi, ja
            tulonsiirtojen paino kasvoi.
          </Verdict>
          <Verdict
            q="Kysymys 4"
            title="Edeltääkö nuorten tulomuutos syntyvyyden muutosta?"
            label={Q4.arvio}
            color={OCHRE}
          >
            Kahden vuoden viive löytyi Suomesta, mutta ei toistunut Tanskassa.
          </Verdict>
        </div>

        <h2 className="pt-6 font-display text-2xl">1. Tuotanto pysähtyi, tulot kasvoivat</h2>
        <p>
          Vuosina {y0}–{y1} kotitalouksien reaalitulo asukasta kohti kasvoi{" "}
          {logPct(v1.d_tulo_asukas)}, mutta BKT asukasta kohti muuttui {logPct(v1.d_bkt_asukas, 1)}.
          Pilotissa kysyttiin, onko kyse yhteiskunnan mekanismin muutoksesta. Ensin oli suljettava
          pois kolme arkisempaa selitystä.
        </p>
        <Chart
          label={`Kotitalouksien reaalitulo, BKT asukasta ja työikäistä kohti sekä nuorten mediaanitulo, indeksi ${y0} = 100`}
          yUnit={`indeksi, ${y0} = 100`}
          yMin={80}
          lines={[
            {
              label: "Kotitalouksien reaalitulo / asukas",
              color: TEAL,
              points: pts(S.tulo_asukas),
            },
            { label: "BKT / asukas", color: RED, points: pts(S.bkt_asukas) },
            { label: "BKT / 15–64-vuotias", color: RED, points: pts(S.bkt_tyoikainen), dash: true },
            { label: "25–34-v. mediaanitulo", color: BLUE, points: pts(S.nuoret_25_34) },
          ]}
        />

        <h3 className="pt-2 font-display text-xl">Onko ero hintojen mittausilmiö?</h3>
        <p>
          Tulot muutetaan reaalisiksi kuluttajahinnoilla, tuotanto BKT:n omalla hintaindeksillä. Jos
          kuluttajahinnat nousevat hitaammin kuin BKT:n hinnat, tulot näyttävät kasvavan tuotantoa
          nopeammin, vaikka mikään ei olisi muuttunut. Eriytyminen ({num(v1.eriytyminen_d, 3)}{" "}
          log-yksikköä) jakautuu täsmälleen kahteen osaan:
        </p>
        <Bars
          label="Eriytymisen hajotelma"
          unit={`log-yksikköä, ${y0}–${y1}; osat summautuvat eriytymiseen`}
          fmtv={(v) => num(v, 3)}
          rows={parts.map((p) => ({
            id: p.id,
            label: `${p.label} · ${pct(p.share)}`,
            value: p.value,
            color: p.id === "hinta" ? GREY : TEAL,
          }))}
        />
        <Claim status="data">
          Hintaero selittää {pct(v1.hinnan_osuus!)} eriytymisestä ({v1.luokka}). Loput tulee siitä,
          että kotitalouksien käytettävissä olevan tulon osuus BKT:sta nousi{" "}
          {pct(v1.b6n_per_bkt["2008"], 1)}:sta {pct(v1.b6n_per_bkt["2025"], 1)}:iin.
        </Claim>

        <h3 className="pt-2 font-display text-xl">Mistä tulojen kasvu tuli?</h3>
        <Bars
          label="Tulolajien panokset kotitalouksien nimellisen tulon kasvuun"
          unit={`panos nimelliseen kasvuun, % vuoden ${y0} tulosta; kasvu yhteensä ${pct(v2.kasvu_suhteessa_2008)}`}
          fmtv={(v) => (v > 0 ? "+" : "") + pct(v, 1)}
          rows={q1Contrib().map((c) => ({
            ...c,
            color:
              c.id === "etuudet"
                ? OCHRE
                : c.id === "verot"
                  ? GREY
                  : c.id === "palkat"
                    ? BLUE
                    : GREY,
          }))}
        />
        <Claim status="data">
          Sosiaalietuuksien osuus tulojen kasvusta oli {pct(v2.etuuksien_osuus_kasvusta)}, vaikka
          niiden osuus vuoden {y0} tuloista oli {pct(v2.etuuksien_osuus_2008)}. Etukäteen kirjatun
          säännön mukaan {v2.luokka}.
        </Claim>

        <h3 className="pt-2 font-display text-xl">
          Selittääkö ikääntyminen tuotannon pysähtymisen?
        </h3>
        <Claim status="data">
          Työikäisten osuus väestöstä pieneni. Se painoi BKT:ta asukasta kohti{" "}
          {num(v3.ikarakenne_termi, 3)} log-yksikköä. Työikäistä kohti BKT kasvoi{" "}
          {logPct(v3.d_bkt_tyoikainen, 1)}.
        </Claim>
        <Claim status="data">
          Nuoret aikuiset eivät ole mukana koko väestön tulonkasvussa: 25–34-vuotiaiden reaalinen
          mediaanitulo kasvoi vuosina {nu.vuodet[0]}–{nu.vuodet[1]} {pct(nu.nuoret_25_34)}, koko
          väestön tulo asukasta kohti {pct(nu.kaikki_asukasta_kohti)}.
        </Claim>
        <Claim status="tulkinta">
          Eriytyminen kestää vastakokeen. Se ei ole pääosin mittausilmiö vaan tulojen jaon muutos,
          jossa yhdistyvät väestön ikääntyminen ja tulonsiirtojen kasvava paino. Tämä kuvaa, mitä
          tapahtui, ei sitä, mikä sen aiheutti.
        </Claim>

        <h2 className="pt-6 font-display text-2xl">2. Nuorten tulot ja syntyvyys</h2>
        <p>
          Pilotissa nuorten aikuisten tulomuutos näytti edeltävän hedelmällisyyden muutosta kahdella
          vuodella. Lyhyessä sarjassa usean viiveen ja ikäryhmän kokeileminen tuottaa kuitenkin
          helposti sattumalöydöksiä. Siksi testejä oli kahdeksan monivertailukorjauksella,
          syntyvyyden edeltävä suunta testattiin kontrolliksi, ja tulos toistettiin Tanskassa.
        </p>
        <LagChart />
        <Claim status="data">
          Suomessa 25–29-vuotiailla kahden vuoden viive antoi r = {num(fi.r!, 2)} (n = {fi.n}, q ={" "}
          {num(fi.q!, 2)}) ja läpäisi etukäteen kirjatun rajan. Muissa testeissä q oli vähintään{" "}
          {num(Math.min(...others.map((t) => t.q!)), 2)}, paitsi 30–34-vuotiailla samana vuonna (r ={" "}
          {num(r30.r!, 2)}), mikä ei kerro edeltävyydestä.
        </Claim>
        <Claim status="data">
          Kahden varoitusmerkin vuoksi tulos on hauras. Yhden vuoden viiveellä korrelaatio oli
          negatiivinen (r = {num(r1.r!, 2)}), ja kun syntyvyys edeltää tuloa kahdella vuodella, r ={" "}
          {num(rev2.r!, 2)}. Lyhyessä sarjassa syntyy voimakkaita korrelaatioita kumpaankin
          suuntaan.
        </Claim>
        <Claim status="data">
          Tanskassa sama viive antoi r = {num(dk.r!, 2)} (n = {dk.n}, yksisuuntainen p ={" "}
          {num(dk.p1!, 2)}). Viive ei toistunut. Ruotsia ja Norjaa ei voitu testata, koska nuorten
          reaalitulosarjaa ei ole tallennettu.
        </Claim>

        <h3 className="pt-2 font-display text-xl">Syntyvyys laski kaikkialla, Suomessa eniten</h3>
        <Chart
          label="Kokonaishedelmällisyysluku Pohjoismaissa 2000–2024"
          yUnit="lasta 100 naista kohden"
          yMin={120}
          shade={[2010, 2024]}
          lines={(["FI", "SE", "NO", "DK"] as const).map((g) => ({
            label: COUNTRY[g]!.name,
            color: COUNTRY[g]!.color,
            points: pts(T4.tfr[g]).map(([y, v]) => [y, v * 100] as [number, number]),
            width: g === "FI" ? 3 : 2,
          }))}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-1 font-medium">Maa</th>
                <th className="font-medium">Hedelmällisyys 2010 → 2024</th>
                <th className="font-medium">Nuorten reaalinen mediaanitulo 2010–2024</th>
              </tr>
            </thead>
            <tbody>
              {tfr.map((t) => (
                <tr key={t.geo} className="border-b">
                  <td className="py-1">{COUNTRY[t.geo]!.name}</td>
                  <td className="tabular-nums">
                    {num(t.from, 2)} → {num(t.to, 2)}
                  </td>
                  <td className="tabular-nums">
                    {t.income == null
                      ? "ei tallennettu"
                      : (t.income > 0 ? "+" : "") + pct(t.income, 1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          Suomi: 25–34-vuotiaat; Tanska: 25–29-vuotiaat. Ikäryhmät eivät ole täysin
          vertailukelpoiset.
        </p>
        <Claim status="tulkinta">
          Kahden vuoden viive ei ole yleinen mekanismi, joka näkyisi myös toisessa Pohjoismaassa. Se
          voi olla Suomen oma piirre, sattumaa lyhyessä sarjassa tai jonkin muun tekijän heijastus.
          Kiinnostavampi kysymys on, miksi Suomen syntyvyys laski muita enemmän ja voiko nuorten
          heikko tulokehitys selittää siitä osan. Siihen tarvitaan Ruotsin ja Norjan nuorten
          reaalitulot.
        </Claim>

        <section className="mt-6 rounded-xl border p-4 text-sm">
          <h2 className="font-display text-lg">Mitä pilotti opetti synteesistä</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong>Hajotelma ennen tulkintaa.</strong> Kun kaksi sarjaa erkanee, erosta lasketaan
              ensin, mikä osa johtuu mittaustavasta, väestörakenteesta ja tulolajeista.
            </li>
            <li>
              <strong>Viive vaatii toiston.</strong> Yhden maan lyhyestä sarjasta löytyvä viive
              kirjataan ehdokkaaksi vasta, kun se toistuu toisessa maassa tai toisella jaksolla.
            </li>
            <li>
              <strong>Käänteinen suunta aina mukaan.</strong> Jos vastakkainen suunta on yhtä
              voimakas, edeltävyydestä ei voi päätellä mitään.
            </li>
          </ul>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            <Link to="/naytto" className="font-medium underline underline-offset-4">
              Näyttöverkko →
            </Link>
            <Link to="/selittamaton" className="font-medium underline underline-offset-4">
              Selittämätön: syntyvyyden lasku →
            </Link>
            <Link to="/erkaantuminen" className="font-medium underline underline-offset-4">
              Erkaantumiskartta →
            </Link>
            <Link to="/liikkumavara" className="font-medium underline underline-offset-4">
              Liikkumavara →
            </Link>
          </p>
        </section>
        <SeriesNote>
          Lähteet: Tilastokeskus (kansantalouden tilinpito: BKT, kotitalouksien tulot, palkat,
          etuudet ja verot; elinkustannusindeksi; väestörakenne), pohjoismaiset tilastovirastot
          (nuorten mediaanitulot), Eurostat (hedelmällisyys). Aineisto: Muutoksen kartan skanneri
          (Turso), Erkaantumiskartta ja Neon. Laskenta: scripts/synteesi/build.py.
        </SeriesNote>
      </article>
    </main>
  );
}
