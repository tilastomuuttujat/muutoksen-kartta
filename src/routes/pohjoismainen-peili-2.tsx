import { createFileRoute, Link } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useState } from "react";
import type { Maa } from "@/lib/pohjoismaat-macro";
import {
  ALKU,
  LASKETTAVAT,
  RYHMITELTAVAT,
  LOPPU,
  NAKYVAT,
  SARJAT,
  erotNyt,
  eroLuku,
  eroYksikko,
  jaksot,
  kayra,
  lohkot,
  maaNimi,
  maatOf,
  naytto,
  nayttoYksikko,
  odotus,
  osuudet,
  rivi,
  ryhmittely,
  sarja,
  takaisin,
  vertailuvuosi,
  type Sarja,
  type Verrokit,
} from "@/lib/peili2";
import { Peili2Kayrat, kaari } from "@/components/Peili2Kayrat";
import { monotonePath } from "@/lib/curve";
import { ALA, Peili2Kartta, VALI, YLA, fi, sg, soluVari, useWidth } from "@/components/Peili2Kartta";

const title = "Pohjoismainen peili 2 – Murrosmatriisi";
const description =
  "Missä Suomen käyrä kulkee eri uraa kuin Ruotsin ja Tanskan? 153 pitkää sarjaa 1850–2024 samassa kartassa, ryhmiteltyinä sen mukaan, mitkä erot liikkuvat yhdessä.";
export const Route = createFileRoute("/pohjoismainen-peili-2")({
  validateSearch: zodValidator(
    z.object({
      verrokit: fallback(z.string(), "se-dk").default("se-dk"),
      alku: fallback(z.number(), 1950).default(1950),
      jarjestys: fallback(z.string(), "teemat").default("teemat"),
      sarja: fallback(z.string(), "rGDP_pc_USD").default("rGDP_pc_USD"),
      kayrat: fallback(z.string(), "teemat").default("teemat"),
      tasoitus: fallback(z.string(), "5").default("5"),
    }),
  ),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Peili2Page,
});

const JAKSOT = [1850, 1950, 1990];
const VARI: Record<Maa, string> = {
  FIN: "var(--primary)",
  SWE: "var(--chart-2)",
  DNK: "var(--chart-3)",
  NOR: "var(--muted-foreground)",
};
const VIIVA: Record<Maa, string | undefined> = { FIN: undefined, SWE: undefined, DNK: "6 3", NOR: "2 3" };
const GEN: Record<Maa, string> = { FIN: "Suomen", SWE: "Ruotsin", DNK: "Tanskan", NOR: "Norjan" };
const lista = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} ja ${a[a.length - 1]}`);
const pros = (x: number) => `${Math.round(100 * x)} %`;
const puoli = (u: number) => (u > 0 ? "yläpuolella" : u < 0 ? "alapuolella" : "välissä");

function Peili2Page() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const verrokit: Verrokit = search.verrokit === "se-dk-no" ? "se-dk-no" : "se-dk";
  const alku = JAKSOT.includes(search.alku) ? search.alku : 1950;
  const jarjestys = search.jarjestys === "ryhmat" ? "ryhmat" : "teemat";
  const maat = maatOf(verrokit);
  const muut = maat.filter((m) => m !== "FIN");
  const keiden = lista(muut.map((m) => GEN[m]));
  const s = sarja(search.sarja) ?? SARJAT[0]!;
  const [kaikki, setKaikki] = useState(false);

  const set = (patch: Partial<typeof search>) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true, resetScroll: false });
  const valitse = (id: string) => {
    set({ sarja: id });
    document.getElementById("sarja")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const vv = vertailuvuosi(maat);
  const os = (m: Maa) => osuudet(maat, m)[vv - ALKU]!;
  const oFin = os("FIN");
  const nyt = erotNyt(maat);
  const nytMuut = muut.map((m) => ({ m, n: erotNyt(maat, m).length }));
  const g = ryhmittely(maat);
  const kartta = lohkot(jarjestys, maat);
  const naytettavat = kaikki ? nyt : nyt.slice(0, 15);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <header className="mb-8 border-b pb-7">
        <Link to="/" className="text-sm text-muted-foreground hover:underline">
          ← Murrosmatriisi
        </Link>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Tutkiva kokeilu · 1850–2024 · {SARJAT.length} sarjaa
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Pohjoismainen peili 2</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Missä Suomen käyrä kulkee eri uraa kuin naapurien – ja mitkä erot liikkuvat yhdessä? Jokainen sarja
          asetetaan {keiden} vaihteluväliin.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Uusi versio omalla sivullaan.{" "}
          <Link to="/pohjoismainen-peili" className="underline underline-offset-4">
            Aiempi Pohjoismainen peili
          </Link>{" "}
          on ennallaan.
        </p>
      </header>

      <section aria-label="Valinnat" className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Verrokkimaat
          <select
            aria-label="Verrokkimaat"
            className="mt-2 block w-full rounded-md border bg-background p-2 font-normal"
            value={verrokit}
            onChange={(e) => set({ verrokit: e.target.value })}
          >
            <option value="se-dk">Ruotsi ja Tanska</option>
            <option value="se-dk-no">Ruotsi, Tanska ja Norja</option>
          </select>
        </label>
        <div className="text-sm">
          <span className="font-semibold">Aikajakso</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {JAKSOT.map((y) => (
              <button
                key={y}
                aria-pressed={alku === y}
                className={`rounded-full border px-3 py-1.5 ${alku === y ? "bg-foreground text-background" : "bg-background"}`}
                onClick={() => set({ alku: y })}
              >
                {y}–{LOPPU}
              </button>
            ))}
          </div>
        </div>
      </section>

      <Peili2Kayrat
        maat={maat}
        alku={alku}
        tila={search.kayrat === "ryhmat" ? "ryhmat" : "teemat"}
        tasoitus={search.tasoitus !== "0"}
        onTila={(t) => set({ kayrat: t })}
        onTasoitus={(t) => set({ tasoitus: t ? "5" : "0" })}
        onSarja={valitse}
      />

      <section className="mt-12" aria-labelledby="osuus-h">
        <h2 id="osuus-h" className="font-display text-3xl">
          Suomi on {keiden} välin ulkopuolella {oFin.yla + oFin.ala} sarjassa {oFin.n}:stä
        </h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Vuonna {vv} osuus oli {pros((oFin.yla + oFin.ala) / oFin.n)}: {oFin.yla} sarjassa Suomi oli verrokkeja
          ylempänä ja {oFin.ala} sarjassa alempana. Luku ei yksin kerro poikkeamasta. Jos maat olisivat keskenään
          vaihdettavissa, kukin olisi muiden välin ulkopuolella {pros(odotus(maat))} ajasta. Samalla tavalla
          laskettuna{" "}
          {lista(
            muut.map((m) => {
              const o = os(m);
              return `${maaNimi(m)} oli ulkona ${pros((o.yla + o.ala) / o.n)} sarjoista`;
            }),
          )}
          .
        </p>
        <div className="mt-5 rounded-xl border bg-card p-4 sm:p-6">
          <OsuusKuva maat={maat} alku={alku} />
        </div>
      </section>

      <section className="mt-12" aria-labelledby="nyt-h">
        <h2 id="nyt-h" className="font-display text-3xl">
          {nyt.length} sarjassa ero on kestänyt yli kymmenen vuotta ja jatkuu yhä
        </h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Suomi on ollut näissä sarjoissa yhtäjaksoisesti samalla puolella {keiden} vaihteluväliä vähintään
          kymmenen vuotta. Vertailuksi: {lista(nytMuut.map((x) => `${GEN[x.m].replace(/n$/, "lla")} vastaavia on ${x.n}`))}
          . Pitkä ero on tutkimuskysymys, ei näyttö virheestä: osa eroista on vanhoja rakenne-eroja, osa
          mittaustapojen eroja.
        </p>
        <div className="mt-5 overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[34rem] text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr className="border-b">
                <th className="p-3 font-medium">Sarja</th>
                <th className="p-3 font-medium">Suomi on</th>
                <th className="p-3 font-medium">Alkaen</th>
                <th className="p-3 text-right font-medium">Ero nyt</th>
                <th className="hidden p-3 font-medium sm:table-cell">Eron kulku {ALKU}–{LOPPU}</th>
              </tr>
            </thead>
            <tbody>
              {naytettavat.map(({ r, j, solu }) => (
                <tr key={r.s.id} className="border-b last:border-0">
                  <td className="p-3">
                    <button className="text-left font-medium underline-offset-4 hover:underline" onClick={() => valitse(r.s.id)}>
                      {r.s.nimi}
                    </button>
                    <span className="block text-xs text-muted-foreground">{r.s.teema}</span>
                  </td>
                  <td className="p-3">
                    <span className="mr-2 inline-block size-2.5 rounded-sm" style={{ background: j.suunta > 0 ? YLA : ALA }} />
                    {puoli(j.suunta)}
                  </td>
                  <td className="p-3 tabular-nums">
                    {j.alku} <span className="text-muted-foreground">({j.pituus} v)</span>
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {sg(eroLuku(r.s, solu.ero), 2)} <span className="text-muted-foreground">{eroYksikko(r.s)}</span>
                  </td>
                  <td className="hidden p-3 sm:table-cell">
                    <Kipina arvot={kayra(r)} alku={ALKU} w={170} h={26} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {nyt.length > 15 && (
          <button className="mt-3 text-sm underline underline-offset-4" onClick={() => setKaikki(!kaikki)}>
            {kaikki ? "Näytä vain 15 pisintä" : `Näytä kaikki ${nyt.length}`}
          </button>
        )}
      </section>

      <section className="mt-12" aria-labelledby="ryhmat-h">
        <h2 id="ryhmat-h" className="font-display text-3xl">
          {g.ryhmat[0] ? `${g.ryhmat[0].jasenet.length} sarjan ero liikkuu yhtenä nippuna` : "Erot, jotka liikkuvat yhdessä"}
        </h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Sarjat on ryhmitelty sen mukaan, liikkuuko niiden ero verrokkeihin samaan aikaan – samaan suuntaan tai
          peilikuvana. Ryhmiä on {g.ryhmat.length}, ja {g.yksin.length} sarjaa kulkee omaa polkuaan. Ryhmä kertoo
          samanaikaisuudesta, ei yhteisestä syystä: pitkillä sarjoilla jo yhteinen suunta riittää tuomaan ne samaan
          ryhmään.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {g.ryhmat.map((r) => (
            <article key={r.id} className="rounded-xl border bg-card p-5">
              <h3 className="font-display text-xl">
                Ryhmä {r.id} · {r.jasenet.length} sarjaa
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {r.teemat
                  .slice(0, 3)
                  .map((t) => `${t.teema} ${t.n}`)
                  .join(" · ")}
              </p>
              <div className="mt-3">
                <Kipina arvot={r.kayra} alku={alku} w={480} h={70} akseli />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Keskeisin sarja:{" "}
                <button className="underline underline-offset-2" onClick={() => valitse(r.keskeinen.id)}>
                  {r.keskeinen.nimi}
                </button>
                . Käyrä nollan yläpuolella = Suomi on siinä verrokkeja ylempänä, peilikuvasarjoissa alempana.
              </p>
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer font-medium">Ryhmän sarjat</summary>
                <ul className="mt-2 space-y-1">
                  {r.jasenet.map((j) => (
                    <li key={j.s.id}>
                      <button className="text-left underline-offset-4 hover:underline" onClick={() => valitse(j.s.id)}>
                        {j.s.nimi}
                      </button>
                      {j.merkki < 0 && <span className="text-muted-foreground"> · peilikuva</span>}
                    </li>
                  ))}
                </ul>
              </details>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12" aria-labelledby="kartta-h">
        <h2 id="kartta-h" className="font-display text-3xl">
          Erojen kartta
        </h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Rivi on yksi sarja, ruutu yksi vuosi. Väri kertoo vain suunnan, ei sitä, kumpi on parempi. Napauta riviä,
          niin sarja avautuu kartan alle.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Selite vari={YLA} teksti="Suomi verrokkien yläpuolella" />
          <Selite vari={ALA} teksti="alapuolella" />
          <Selite vari={VALI} alpha={0.25} teksti="verrokkien välissä" />
          <span className="text-muted-foreground">Tummempi = suurempi ero sarjan omassa historiassa. Tyhjä = ei yhteistä havaintoa.</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-1 text-muted-foreground">Rivien järjestys</span>
          {(
            [
              ["teemat", "Teemoittain"],
              ["ryhmat", "Yhdessä liikkuvat ryhmät"],
            ] as const
          ).map(([id, nimi]) => (
            <button
              key={id}
              aria-pressed={jarjestys === id}
              className={`rounded-full border px-3 py-1.5 ${jarjestys === id ? "bg-foreground text-background" : "bg-background"}`}
              onClick={() => set({ jarjestys: id })}
            >
              {nimi}
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-xl border bg-card p-3 sm:p-5">
          <Peili2Kartta lohkot={kartta} maat={maat} alku={alku} valittu={s.id} onValitse={valitse} />
        </div>
        {jarjestys === "ryhmat" && (
          <p className="mt-2 text-sm text-muted-foreground">⇅ = sarja liikkuu ryhmänsä peilikuvana.</p>
        )}
      </section>

      <SarjaOsio s={s} maat={maat} alku={alku} />

      <section className="mt-12" aria-labelledby="hakemisto-h">
        <h2 id="hakemisto-h" className="font-display text-3xl">
          Sarjahakemisto
        </h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Kaikki kartan {NAKYVAT.length} sarjaa tekstinä. Työkirjan {LASKETTAVAT.length} sarjaa on mukana osuuksissa ja
          ryhmissä; {NAKYVAT.filter((s) => s.rinnakkainen).length} rinnakkaista sarjaa (toisen sarjan osa tai lähes kopio)
          näkyy vain kartassa. {NAKYVAT.filter((s) => s.taydennys && !s.rinnakkainen).length} täydennystä (TTT:n
          visuaalinen peili ja Vapaa-aika) on mukana kartassa ja teemakäyrissä mutta ei osuuksissa;{" "}
          {RYHMITELTAVAT.length - LASKETTAVAT.length} niistä on mukana ryhmissä.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {kartta.map((l) => (
            <details key={l.otsikko} className="rounded-xl border bg-card p-4">
              <summary className="cursor-pointer font-semibold">
                {l.otsikko} <span className="font-normal text-muted-foreground">· {l.sarjat.length}</span>
              </summary>
              <ul className="mt-3 space-y-1.5 text-sm">
                {l.sarjat.map(({ s: x, kaanteinen }) => {
                  const c = rivi(x, maat).solut.at(-1);
                  return (
                    <li key={x.id}>
                      <button className="text-left underline-offset-4 hover:underline" onClick={() => valitse(x.id)}>
                        {x.nimi}
                      </button>
                      <span className="text-muted-foreground">
                        {c ? ` · ${c.vuosi} ${puoli(c.ulkona)}` : " · ei yhteisiä vuosia"}
                        {kaanteinen ? " · peilikuva" : ""}
                        {x.rinnakkainen ? " · rinnakkainen" : ""}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-6 border-t pt-8 md:grid-cols-2" aria-labelledby="ohje-h">
        <div>
          <h2 id="ohje-h" className="font-display text-2xl">
            Näin luet sivua
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Vaihteluväli on verrokkien pienin ja suurin arvo samana vuonna. Mukana ovat vain vuodet, joilta kaikilla on havainto; mitään ei ole täydennetty arvioilla.</li>
            <li>Osuudet, prosentit ja väkilukuun suhteutetut luvut verrataan sellaisinaan, dollari- ja energiamäärät suhteena. Kansallisen valuutan sarjoista ja indekseistä verrataan vain kymmenen vuoden kasvua.</li>
            <li>Ulkona oleminen on tavallista, joten Suomen lukujen rinnalla näytetään aina sama luku naapureille.</li>
            <li>Sivu ei arvota suuntia, ei laske maille kokonaispisteitä eikä nimeä päätöksiä erojen syiksi.</li>
            <li>Osa sarjoista on mallinnettuja tai asiantuntija-arvioita; laji näkyy sarjan tiedoissa.</li>
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">Säännöt kirjattiin ennen ensimmäistä laskentaa: docs/pohjoismainen-peili-2.md.</p>
        </div>
        <div>
          <h2 className="font-display text-2xl">Lähteet</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            {[...new Set(SARJAT.map((x) => x.lahde))].map((l) => (
              <li key={l}>
                {l} <span className="opacity-70">· {SARJAT.filter((x) => x.lahde === l).length}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            Jordà–Schularick–Taylor-sarjat ovat lisenssillä CC BY-NC-SA 4.0 (ei kaupalliseen käyttöön) ja V-Dem-sarjat
            CC BY-SA 4.0.
          </p>
        </div>
      </section>
    </main>
  );
}

function Selite({ vari, teksti, alpha = 1 }: { vari: string; teksti: string; alpha?: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="size-3 rounded-sm" style={{ background: vari, opacity: alpha }} />
      {teksti}
    </span>
  );
}

/** Pieni käyrä asteikolla −1…1; puuttuvat vuodet katkaisevat viivan. */
function Kipina({ arvot, alku, w, h, akseli }: { arvot: (number | null)[]; alku: number; w: number; h: number; akseli?: boolean }) {
  const a = arvot.slice(alku - ALKU);
  const x = (i: number) => (i / Math.max(1, a.length - 1)) * w;
  const y = (v: number) => h / 2 - v * (h / 2 - 2);
  const d = kaari(a, 0, x, y);
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="block w-full" style={{ height: h }} aria-hidden="true">
        <line x1={0} x2={w} y1={h / 2} y2={h / 2} stroke="var(--border)" />
        <path d={d} fill="none" stroke="var(--primary)" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
      </svg>
      {akseli && (
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          <span>{alku}</span>
          <span>{LOPPU}</span>
        </div>
      )}
    </div>
  );
}

const vuosiTikit = (a: number, b: number) => {
  const step = b - a > 120 ? 25 : b - a > 50 ? 10 : 5;
  const out: number[] = [];
  for (let v = Math.ceil(a / step) * step; v <= b; v += step) out.push(v);
  return out;
};

function OsuusKuva({ maat, alku }: { maat: Maa[]; alku: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const w = width || 720;
  const h = 300;
  const L = 44;
  const R = 12;
  const T = 10;
  const nH = 34;
  const B = 24 + nH + 14;
  const x = (v: number) => L + ((v - alku) / (LOPPU - alku)) * (w - L - R);
  const y = (p: number) => T + (1 - p) * (h - T - B);
  const fin = osuudet(maat, "FIN").filter((o) => o.vuosi >= alku);
  const maxN = Math.max(...fin.map((o) => o.n));
  const viiva = (m: Maa) =>
    kaari(
      osuudet(maat, m)
        .filter((o) => o.vuosi >= alku)
        .map((o) => (o.n < 20 ? null : (o.yla + o.ala) / o.n)),
      alku,
      x,
      y,
    );
  const e = odotus(maat);
  return (
    <div ref={ref}>
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {maat.map((m) => (
          <span key={m} className="flex items-center gap-2">
            <svg width="22" height="6" aria-hidden="true">
              <line x1="0" x2="22" y1="3" y2="3" stroke={VARI[m]} strokeWidth={m === "FIN" ? 3 : 1.5} strokeDasharray={VIIVA[m]} />
            </svg>
            {maaNimi(m)}
          </span>
        ))}
        <span className="text-muted-foreground">Katkoviiva = vaihdettavien maiden odotus {pros(e)}</span>
      </div>
      <svg width={w} height={h} role="img" aria-label="Osuus sarjoista, joissa maa on muiden vaihteluvälin ulkopuolella, vuosittain" className="block">
        {[0, 0.25, 0.5, 0.75, 1].map((p) => (
          <g key={p}>
            <line x1={L} x2={w - R} y1={y(p)} y2={y(p)} stroke="var(--border)" />
            <text x={L - 6} y={y(p) + 4} textAnchor="end" fontSize="12" fill="var(--muted-foreground)">
              {pros(p)}
            </text>
          </g>
        ))}
        <line x1={L} x2={w - R} y1={y(e)} y2={y(e)} stroke="var(--foreground)" strokeDasharray="4 4" />
        {[...maat].reverse().map((m) => (
          <path key={m} d={viiva(m)} fill="none" stroke={VARI[m]} strokeWidth={m === "FIN" ? 3 : 1.5} strokeDasharray={VIIVA[m]} />
        ))}
        {fin.map((o) => (
          <rect
            key={o.vuosi}
            x={x(o.vuosi) - (w - L - R) / (LOPPU - alku) / 2}
            width={(w - L - R) / (LOPPU - alku) + 0.3}
            y={h - 24 - (o.n / maxN) * nH}
            height={(o.n / maxN) * nH}
            fill="var(--muted-foreground)"
            opacity="0.3"
          />
        ))}
        <text x={L} y={h - 24 - nH - 4} fontSize="11" fill="var(--muted-foreground)">
          Sarjoja mukana (enintään {maxN})
        </text>
        {vuosiTikit(alku, LOPPU).map((v) => (
          <text key={v} x={x(v)} y={h - 6} textAnchor={v === LOPPU ? "end" : "middle"} fontSize="12" fill="var(--muted-foreground)">
            {v}
          </text>
        ))}
      </svg>
      <p className="mt-2 text-xs text-muted-foreground">
        Viiva näkyy vuosilta, joilta on vähintään 20 sarjaa. Sarjojen määrä kasvaa ajan myötä, joten eri vuosikymmenten
        osuudet eivät kuvaa samaa joukkoa.
      </p>
    </div>
  );
}

function SarjaOsio({ s, maat, alku }: { s: Sarja; maat: Maa[]; alku: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const r = rivi(s, maat);
  const muut = maat.filter((m) => m !== "FIN");
  const vika = r.solut.at(-1);
  const pitkat = jaksot(r.solut);
  const pisteet = maat.map((m) => {
    const out: { vuosi: number; v: number }[] = [];
    for (let v = alku; v <= LOPPU; v++) {
      const a = naytto(s, m, v);
      if (a !== null) out.push({ vuosi: v, v: a });
    }
    return { m, out };
  });
  const kaikki = pisteet.flatMap((p) => p.out);
  const x0 = Math.min(...kaikki.map((p) => p.vuosi));
  const x1 = Math.max(...kaikki.map((p) => p.vuosi));
  const lo = Math.min(...kaikki.map((p) => p.v));
  const hi = Math.max(...kaikki.map((p) => p.v));
  const pad = (hi - lo || 1) * 0.06;
  const w = width || 720;
  const h = w < 500 ? 240 : 320;
  const L = 52;
  const R = 12;
  const T = 10;
  const B = 24;
  const x = (v: number) => L + ((v - x0) / Math.max(1, x1 - x0)) * (w - L - R);
  const y = (v: number) => T + (1 - (v - (lo - pad)) / (hi - lo + 2 * pad)) * (h - T - B);
  const polku = (out: { vuosi: number; v: number }[]) => {
    const osat: { x: number; y: number }[][] = [];
    out.forEach((p, i) => {
      if (!i || out[i - 1]!.vuosi !== p.vuosi - 1) osat.push([]);
      osat.at(-1)!.push({ x: x(p.vuosi), y: y(p.v) });
    });
    return osat.map(monotonePath).join(" ");
  };
  const reuna = (nh: typeof r.solut, k: "yla" | "ala") => nh.map((c) => ({ x: x(c.vuosi), y: y(takaisin(s, c[k])) }));
  const nauhat: (typeof r.solut)[] = [];
  for (const c of r.solut.filter((c) => c.vuosi >= alku)) {
    const last = nauhat.at(-1);
    if (last && last.at(-1)!.vuosi === c.vuosi - 1) last.push(c);
    else nauhat.push([c]);
  }
  const raaka = (hi - lo || 1) / 4;
  const kymmen = 10 ** Math.floor(Math.log10(raaka));
  const askel = ([1, 2, 2.5, 5, 10].find((k) => k * kymmen >= raaka) ?? 10) * kymmen;
  const tikit: number[] = [];
  for (let v = Math.ceil((lo - pad) / askel) * askel; v <= hi + pad; v += askel) tikit.push(v);
  const cw = (w - L - R) / Math.max(1, x1 - x0);
  const d = askel < 0.1 ? 2 : askel < 1 ? 1 : 0;

  return (
    <section id="sarja" className="mt-12 scroll-mt-4" aria-labelledby="sarja-h">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Valittu sarja · {s.teema}</p>
      <h2 id="sarja-h" className="mt-2 font-display text-3xl">
        {s.nimi}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {nayttoYksikko(s)}
        {s.muunnos === "kasvu10" && " · tasoja ei voi verrata maiden välillä, joten kuvassa on kasvu"}
        {s.rinnakkainen && " · rinnakkainen sarja, ei mukana osuuksissa eikä ryhmissä"}
      </p>
      <div className="mt-4 rounded-xl border bg-card p-4 sm:p-6">
        <div ref={ref} />
        {kaikki.length ? (
          <>
            <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {maat.map((m) => (
                <span key={m} className="flex items-center gap-2">
                  <svg width="22" height="6" aria-hidden="true">
                    <line x1="0" x2="22" y1="3" y2="3" stroke={VARI[m]} strokeWidth={m === "FIN" ? 3 : 1.5} strokeDasharray={VIIVA[m]} />
                  </svg>
                  {maaNimi(m)}
                </span>
              ))}
              <span className="text-muted-foreground">Varjostus = verrokkien vaihteluväli</span>
            </div>
            <svg width={w} height={h} role="img" aria-label={`${s.nimi}: ${lista(maat.map(maaNimi))}`} className="block">
              {tikit.map((t) => (
                <g key={t}>
                  <line x1={L} x2={w - R} y1={y(t)} y2={y(t)} stroke="var(--border)" />
                  <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--muted-foreground)">
                    {fi(t, d)}
                  </text>
                </g>
              ))}
              {nauhat.map((nh, i) => (
                <path
                  key={i}
                  d={`${monotonePath(reuna(nh, "yla"))} ${monotonePath(reuna(nh, "ala").reverse()).replace(/^M/, "L")}Z`}
                  fill="var(--chart-2)"
                  opacity="0.16"
                />
              ))}
              {[...pisteet].reverse().map((p) => (
                <path key={p.m} d={polku(p.out)} fill="none" stroke={VARI[p.m]} strokeWidth={p.m === "FIN" ? 3 : 1.5} strokeDasharray={VIIVA[p.m]} />
              ))}
              {vuosiTikit(x0, x1).map((v) => (
                <text key={v} x={x(v)} y={h - 6} textAnchor="middle" fontSize="12" fill="var(--muted-foreground)">
                  {v}
                </text>
              ))}
            </svg>
            <p className="mt-4 text-xs text-muted-foreground">Suomen asema vuosittain (sama väritys kuin kartassa)</p>
            <svg width={w} height={16} className="mt-1 block" aria-hidden="true">
              {r.solut
                .filter((c) => c.vuosi >= alku)
                .map((c) => {
                  const v = soluVari(c);
                  return <rect key={c.vuosi} x={x(c.vuosi) - cw / 2} width={cw + 0.3} y={0} height={16} fill={v.fill} opacity={v.alpha} />;
                })}
            </svg>
          </>
        ) : (
          <p className="py-10 text-muted-foreground">Tältä aikajaksolta ei ole havaintoja.</p>
        )}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Viimeisin yhteinen vuosi{vika ? ` · ${vika.vuosi}` : ""}</p>
          {vika ? (
            <>
              <p className="mt-2 font-display text-2xl">Suomi on verrokkien {puoli(vika.ulkona)}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Suomi {fi(takaisin(s, vika.f), 2)}, verrokit {fi(takaisin(s, vika.ala), 2)}–{fi(takaisin(s, vika.yla), 2)}. Ero
                keskiarvoon {sg(eroLuku(s, vika.ero), 2)} {eroYksikko(s).replace(/\.$/, "")}.
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm">Ei yhteisiä havaintovuosia.</p>
          )}
        </div>
        <div className="rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Vähintään 10 vuoden jaksot välin ulkopuolella</p>
          {pitkat.length ? (
            <ul className="mt-2 space-y-1 text-sm">
              {pitkat.map((j) => (
                <li key={j.alku}>
                  <span className="mr-2 inline-block size-2.5 rounded-sm" style={{ background: j.suunta > 0 ? YLA : ALA }} />
                  {j.alku}–{j.loppu} {puoli(j.suunta)} ({j.pituus} v)
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm">Ei yhtään.</p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">{r.solut.length} yhteistä vuotta ({lista(["Suomi", ...muut.map(maaNimi)])}).</p>
        </div>
        <div className="rounded-xl border bg-card p-5 text-sm">
          <p className="text-muted-foreground">Lähde</p>
          <p className="mt-2">{s.lahde}</p>
          {s.laji && <p className="mt-2 text-muted-foreground">Laji: {s.laji}</p>}
          {s.lisenssi && <p className="mt-1 text-muted-foreground">Lisenssi: {s.lisenssi}</p>}
          {s.huom && <p className="mt-2 text-muted-foreground">{s.huom}</p>}
        </div>
      </div>
      <a href="#kartta-h" className="mt-3 inline-block text-sm underline underline-offset-4">
        ↑ Takaisin karttaan
      </a>
    </section>
  );
}
