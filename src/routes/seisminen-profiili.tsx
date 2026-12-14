import { createFileRoute, Link } from "@tanstack/react-router";
import type { Maa } from "@/lib/pohjoismaat-macro";
import {
  KRIISIT,
  MAAT,
  MITTARIT,
  OFFSETS,
  SEISMINEN_DOC,
  VAIHEET,
  esitys,
  jarjestys,
  omaHuippu,
  palautumisaste,
  seismo,
  ura,
  uraero,
  type Kriisi,
  type Mittari,
} from "@/lib/seisminen-profiili";

const description =
  "Pohjoismaiden suuret kriisit yhteisessä tapahtuma-ajassa: missä järjestyksessä kasvu, työttömyys, investoinnit, vienti, velka ja korot reagoivat ja palautuivatko ne.";

export const Route = createFileRoute("/seisminen-profiili")({
  validateSearch: (s: Record<string, unknown>): { kriisi?: number; norja?: boolean } => {
    const out: { kriisi?: number; norja?: boolean } = {};
    const kr = Number(s["kriisi"]);
    if (KRIISIT.some((k) => k.t0 === kr)) out.kriisi = kr;
    if (s["norja"] === true || s["norja"] === "true") out.norja = true;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Seisminen profiili – Murrosmatriisi" },
      { name: "description", content: description },
      { property: "og:title", content: "Seisminen profiili – Murrosmatriisi" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SeismicPage,
});

const COLOR: Record<Maa, string> = {
  FIN: "var(--primary)",
  SWE: "var(--chart-2)",
  DNK: "var(--chart-3)",
  NOR: "var(--muted-foreground)",
};
const fi = (v: number, d = 1) => {
  v = Math.round(v * 10 ** d) / 10 ** d || 0;
  const t = Math.abs(v).toLocaleString("fi-FI", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
  return v < 0 ? `−${t}` : t;
};
const sg = (v: number, d = 1) => (v > 0 ? `+${fi(v, d)}` : fi(v, d));
const off = (o: number) => (o === 0 ? "t0" : o > 0 ? `t+${o}` : `t−${-o}`);

function SeismicPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const k = KRIISIT.find((x) => x.t0 === search.kriisi) ?? KRIISIT[3]!;
  const norja = search.norja === true;
  const maat = MAAT.filter((m) => m.id !== "NOR" || norja);
  const set = (p: { kriisi?: number; norja?: boolean }) =>
    void navigate({
      to: ".",
      search: (prev) => {
        const next = { ...prev, ...p };
        if (!next.norja) delete next.norja;
        return next;
      },
      replace: true,
      resetScroll: false,
    });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <header className="mb-6 border-b pb-6">
        <Link to="/" className="text-sm text-muted-foreground hover:underline">
          ← Murrosmatriisi
        </Link>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Tutkiva näkymä · 1930–2024
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">Seisminen profiili</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted-foreground">
          Kriisi ei näy yhtenä lukuna vaan aaltona. Kun aika pysäytetään kriisin ympärille, näkyy,
          missä järjestyksessä kasvu, työttömyys, investoinnit, vienti, velka ja korot reagoivat,
          siirtyikö sokki työttömyyteen ja velkaan ja palautuiko maa vanhalle uralleen.
        </p>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
          Säännöt (mitä on "reagoi" ja "palautui") kirjattiin ennen lukujen laskemista:{" "}
          <a className="underline" href={SEISMINEN_DOC}>
            docs/seisminen-profiili.md
          </a>
          . Näkymä on tutkiva: se ei anna tukee- tai kumoaa-luokkia. Ennalta kirjatut
          kriisivertailut ovat{" "}
          <Link to="/skanneri" search={{ nakyma: "jalki" }} className="underline">
            kriisin jälki -näkymässä
          </Link>{" "}
          ja{" "}
          <Link to="/erkaantuminen" className="underline">
            Erkaantumiskartassa
          </Link>
          .
        </p>
      </header>

      <section
        aria-label="Valinnat"
        className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-4"
      >
        <span className="mr-1 text-sm text-muted-foreground">Kriisi</span>
        {KRIISIT.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === k.id}
            onClick={() => set({ kriisi: x.t0 })}
            className={`rounded-full border px-3 py-1.5 text-sm ${x.id === k.id ? "bg-foreground text-background" : "bg-background"}`}
          >
            {x.nimi} <span className="opacity-70">({x.t0})</span>
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={norja}
            onChange={(e) => set({ norja: e.target.checked })}
          />
          Norja mukaan (öljy vaikuttaa vuodesta 1975)
        </label>
      </section>

      <section className="mt-6 rounded-xl border bg-card p-4 sm:p-6" aria-labelledby="profiili-h">
        <h2 id="profiili-h" className="font-display text-2xl">
          Kriisiprofiili: {k.nimi}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Vaaka-akseli: vuodet suhteessa kriisivuoteen {k.t0} (t0). Lähtötaso t−1 = {k.t0 - 1}.
          Kasvu on indeksi (t−1 = 100), muut muutoksia lähtövuodesta. Seuranta päättyy vuoteen{" "}
          {k.viimeinen}
          {k.id === "1930" ? " ennen sotavuosia" : ""}.
        </p>
        <Legend maat={maat} />
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MITTARIT.map((m) => (
            <Panel key={m.id} m={m} k={k} maat={maat} />
          ))}
        </div>
        <ReactionTable k={k} maat={maat} />
      </section>

      <Matrix maat={maat} selected={k.id} onPick={(id) => set({ kriisi: Number(id) })} />

      <section className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl bg-muted p-5 text-sm">
          <h2 className="font-display text-xl">Miten luetaan</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <b>Tavallinen vuosimuutos</b> (τ) on maan ja mittarin vuosimuutoksen tyypillinen koko
              vuosina 1950–2024. Sen avulla eri yksiköissä olevat mittarit voi asettaa samaan
              kuvaan.
            </li>
            <li>
              <b>Reagoi:</b> haitallinen muutos lähtövuodesta ylittää 2τ jonakin vuonna t0…t+5.
              Korolla kumpi tahansa suunta.
            </li>
            <li>
              <b>Palautui:</b> kasvu on vähintään lähtövuoden tasolla; muilla mittareilla
              haitallinen poikkeama on enintään τ. Korkoa ei lasketa.
            </li>
            <li>
              <b>Ero urasta:</b> kuinka paljon BKT asukasta kohden on kriisiä edeltäneen kymmenen
              vuoden kasvu-uran ala- tai yläpuolella. Negatiivinen ja pysyvä ero on L-muotoinen
              jälki.
            </li>
          </ul>
        </div>
        <div className="rounded-xl border p-5 text-sm">
          <h2 className="font-display text-xl">Mitä tämä ei kerro</h2>
          <p className="mt-2">
            Järjestys ei ole syy: se, että vienti reagoi ensin, ei todista viennin aiheuttaneen
            muuta. Rajat 2τ ja τ ovat valintoja, eivät merkitsevyystestejä. Osuudet BKT:sta
            muuttuvat myös nimittäjän mukana, joten velkasuhde nousee jo siksi, että BKT laskee.
            Tuottavuutta ei ole mukana, koska aineistossa ei ole työtunteja.
          </p>
          <p className="mt-2 text-muted-foreground">
            Viisi kriisiä ja kolme maata on pieni joukko. Ennalta kirjatut vertailut: kriisien
            tyypit (85 maata) ja julkisen talouden sopeutuminen kriiseissä 1921–2024.
          </p>
        </div>
      </section>
      <footer className="mt-6 text-xs text-muted-foreground">
        Lähde: Global Macro Database 2026_09, projektin tallennettu neljän maan poiminta
        (havaintovuodet 1860–2024). Tutkiva näkymä, ei ennalta rekisteröity tutkimustulos.
      </footer>
    </main>
  );
}

function Legend({ maat }: { maat: { id: Maa; nimi: string }[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {maat.map((m) => (
        <span key={m.id} className="flex items-center gap-2">
          <span className="h-0.5 w-5" style={{ background: COLOR[m.id] }} />
          {m.nimi}
        </span>
      ))}
      <span className="flex items-center gap-2 text-muted-foreground">
        <span className="h-0 w-5 border-t border-dashed border-muted-foreground" />
        kriisiä edeltänyt kasvu-ura
      </span>
      <span className="text-muted-foreground">
        Varjostus: sokki t0…t+2 · pohja t+3…t+5 · jälkiaalto t+5…t+10
      </span>
    </div>
  );
}

function Panel({ m, k, maat }: { m: Mittari; k: Kriisi; maat: { id: Maa; nimi: string }[] }) {
  const W = 340,
    H = 200,
    L = 40,
    R = 330,
    T = 22,
    B = 176;
  const series = maat.map((c) => ({
    c: c.id,
    pts: OFFSETS.map((o) => [o, esitys(c.id, m, k, o)] as const).filter(
      (p): p is readonly [number, number] => p[1] !== null,
    ),
    trend:
      m.esitys === "indeksi"
        ? OFFSETS.filter((o) => o >= -1)
            .map((o) => [o, ura(c.id, k, o)] as const)
            .filter((p): p is readonly [number, number] => p[1] !== null)
        : [],
  }));
  const vals = series.flatMap((s) => [...s.pts.map((p) => p[1]), ...s.trend.map((p) => p[1])]);
  const ref = m.esitys === "indeksi" ? 100 : 0;
  if (!vals.length)
    return (
      <figure className="rounded-lg border p-3 text-sm">
        <figcaption className="font-semibold">{m.lyhyt}</figcaption>
        <p className="mt-6 text-muted-foreground">Ei havaintoja tälle kriisille.</p>
      </figure>
    );
  let lo = Math.min(ref, ...vals),
    hi = Math.max(ref, ...vals);
  const pad = (hi - lo || 1) * 0.08;
  lo -= pad;
  hi += pad;
  const x = (o: number) => L + ((o + 3) / 13) * (R - L);
  const y = (v: number) => B - ((v - lo) / (hi - lo)) * (B - T);
  const raw = (hi - lo) / 4,
    p10 = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((q) => q * p10).find((q) => q >= raw) ?? 10 * p10;
  const ticks: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step)
    ticks.push(Math.round(t / step) * step);
  const path = (p: readonly (readonly [number, number])[]) =>
    p
      .map(
        ([o, v], i) =>
          `${i && p[i - 1]![0] === o - 1 ? "L" : "M"}${x(o).toFixed(1)},${y(v).toFixed(1)}`,
      )
      .join(" ");
  return (
    <figure className="rounded-lg border p-3">
      <figcaption className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{m.lyhyt}</span>
        <span className="text-xs text-muted-foreground">{m.yksikko}</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 h-auto w-full"
        role="img"
        aria-label={`${m.nimi}, ${k.nimi}, tapahtuma-aika t−3…t+10`}
      >
        {VAIHEET.map((v, i) => (
          <rect
            key={v.nimi}
            x={x(v.alku)}
            y={T}
            width={x(Math.min(v.loppu, 10)) - x(v.alku)}
            height={B - T}
            fill="var(--muted-foreground)"
            fillOpacity={[0.12, 0.07, 0.03][i]}
          />
        ))}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={R} y1={y(t)} y2={y(t)} stroke="var(--border)" />
            <text
              x={L - 5}
              y={y(t) + 4}
              textAnchor="end"
              fontSize="11"
              fill="var(--muted-foreground)"
            >
              {t.toLocaleString("fi-FI")}
            </text>
          </g>
        ))}
        <line
          x1={L}
          x2={R}
          y1={y(ref)}
          y2={y(ref)}
          stroke="var(--foreground)"
          strokeOpacity={0.45}
        />
        <line
          x1={x(0)}
          x2={x(0)}
          y1={T}
          y2={B}
          stroke="var(--foreground)"
          strokeOpacity={0.35}
          strokeDasharray="2 3"
        />
        {series.map((s) => (
          <g key={s.c}>
            {s.trend.length > 1 && (
              <path
                d={path(s.trend)}
                fill="none"
                stroke={COLOR[s.c]}
                strokeWidth={1.2}
                strokeDasharray="4 3"
                strokeOpacity={0.7}
              />
            )}
            <path
              d={path(s.pts)}
              fill="none"
              stroke={COLOR[s.c]}
              strokeWidth={s.c === "FIN" ? 2.6 : 1.6}
            />
          </g>
        ))}
        {[-3, 0, 2, 5, 10].map((o) => (
          <text
            key={o}
            x={x(o)}
            y={H - 6}
            textAnchor="middle"
            fontSize="11"
            fill="var(--muted-foreground)"
          >
            {off(o)}
          </text>
        ))}
      </svg>
    </figure>
  );
}

function ReactionTable({ k, maat }: { k: Kriisi; maat: { id: Maa; nimi: string }[] }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <h3 className="text-sm font-semibold">Reaktiojärjestys ja palautuminen</h3>
      <table className="mt-2 w-full min-w-[640px] text-sm">
        <thead className="text-left text-xs text-muted-foreground">
          <tr>
            <th className="py-1 pr-3 font-medium">Maa</th>
            <th className="py-1 pr-3 font-medium">
              Reagoi (vuosi, jona haitallinen muutos ylitti 2τ)
            </th>
            <th className="py-1 pr-3 text-right font-medium">Palautui t+5</th>
            <th className="py-1 pr-3 text-right font-medium">Palautui t+10</th>
            <th className="py-1 pr-3 text-right font-medium">Ero urasta t+5</th>
            <th className="py-1 text-right font-medium">t+10</th>
          </tr>
        </thead>
        <tbody>
          {maat.map((c) => {
            const order = jarjestys(c.id, k);
            const p5 = palautumisaste(c.id, k, 5),
              p10 = palautumisaste(c.id, k, 10);
            const u5 = uraero(c.id, k, 5),
              u10 = uraero(c.id, k, 10);
            return (
              <tr key={c.id} className="border-t align-top">
                <td className="py-2 pr-3 font-semibold" style={{ color: COLOR[c.id] }}>
                  {c.nimi}
                </td>
                <td className="py-2 pr-3">
                  <div className="flex flex-wrap gap-1">
                    {order.map(({ m, r }) => (
                      <span
                        key={m.id}
                        className={`rounded-full border px-2 py-0.5 text-xs ${r === null ? "text-muted-foreground opacity-60" : ""}`}
                      >
                        {m.lyhyt} {r === null || r === undefined ? "–" : off(r)}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">
                  {p5.n ? `${p5.palautui}/${p5.n}` : "–"}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">
                  {p10.n ? `${p10.palautui}/${p10.n}` : "–"}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">
                  {u5 === null ? "–" : `${sg(u5)} %`}
                </td>
                <td className="py-2 text-right tabular-nums">
                  {u10 === null ? "–" : `${sg(u10)} %`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-1 text-xs text-muted-foreground">
        Palautui: montako viidestä suunnallisesta mittarista (kasvu, työttömyys, investoinnit,
        vienti, velka) oli palannut lähtötasolle. Ero urasta: BKT asukasta kohden suhteessa kriisiä
        edeltäneeseen kasvu-uraan; negatiivinen = jäi uran alle. "–" reaktiossa: ei ylittänyt rajaa.
      </p>
    </div>
  );
}

function Matrix({
  maat,
  selected,
  onPick,
}: {
  maat: { id: Maa; nimi: string }[];
  selected: string;
  onPick: (id: string) => void;
}) {
  return (
    <section className="mt-6 rounded-xl border bg-card p-4 sm:p-6" aria-labelledby="matriisi-h">
      <h2 id="matriisi-h" className="font-display text-2xl">
        Kriisimatriisi: kaikki kriisit samassa kuvassa
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
        Jokainen solu on seismogrammi: viiden suunnallisen mittarin haitallinen poikkeama
        lähtövuodesta tavallisina vuosimuutoksina (τ). Mitä korkeampi käyrä, sitä suurempi isku.
        Numerot: palautuneet mittarit t+5 ja kasvun ero urasta t+5. Valitse solu nähdäksesi
        profiilin.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {MITTARIT.filter((m) => m.haitta !== "ei").map((m, i) => (
          <span key={m.id} className="flex items-center gap-1.5">
            <span
              className="h-0 w-4 border-t-2"
              style={{ borderColor: LINE[i], borderStyle: DASH[i] ? "dashed" : "solid" }}
            />
            {m.lyhyt}
          </span>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-1 text-sm">
          <thead>
            <tr>
              <th />
              {maat.map((c) => (
                <th key={c.id} className="text-left font-semibold" style={{ color: COLOR[c.id] }}>
                  {c.nimi}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {KRIISIT.map((k) => (
              <tr key={k.id}>
                <th className="pr-2 text-left align-top text-xs font-medium">
                  {k.nimi}
                  <div className="text-muted-foreground">{k.t0}</div>
                </th>
                {maat.map((c) => (
                  <td key={c.id} className="p-0 align-top">
                    <button
                      type="button"
                      onClick={() => onPick(k.id)}
                      aria-pressed={k.id === selected}
                      className={`w-full rounded-md border p-1.5 text-left ${k.id === selected ? "border-foreground/50 bg-muted/50" : "hover:bg-muted/30"}`}
                    >
                      <Cell maa={c.id} k={k} />
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Solu kattaa vuodet t−1…t+10; varjostus on sokkivaihe t0…t+2. Pystyasteikko on sama kaikissa
        soluissa (0–10 τ, yli leikataan), katkoviiva 2τ on reaktioraja. Maan oma BKT-huippu voi
        poiketa yhteisestä kriisivuodesta; se näkyy solun alakulmassa.
      </p>
    </section>
  );
}

const LINE = [
  "var(--primary)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--foreground)",
];
const DASH = [undefined, undefined, undefined, undefined, "3 2"];

function Cell({ maa, k }: { maa: Maa; k: Kriisi }) {
  const W = 160,
    H = 70,
    L = 2,
    R = 158,
    T = 4,
    B = 66,
    MAX = 10;
  const x = (o: number) => L + ((o + 1) / 11) * (R - L);
  const y = (v: number) => B - (Math.max(0, Math.min(MAX, v)) / MAX) * (B - T);
  const ms = MITTARIT.filter((m) => m.haitta !== "ei");
  const p5 = palautumisaste(maa, k, 5);
  const u5 = uraero(maa, k, 5);
  const peak = omaHuippu(maa, k);
  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`${k.nimi}: seismogrammi`}
      >
        <rect
          x={x(0)}
          y={T}
          width={x(2) - x(0)}
          height={B - T}
          fill="var(--muted-foreground)"
          fillOpacity={0.1}
        />
        <line x1={L} x2={R} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeOpacity={0.3} />
        <line
          x1={L}
          x2={R}
          y1={y(2)}
          y2={y(2)}
          stroke="var(--foreground)"
          strokeOpacity={0.12}
          strokeDasharray="2 2"
        />
        {ms.map((m, i) => {
          const pts = OFFSETS.filter((o) => o >= -1)
            .map((o) => [o, seismo(maa, m, k, o)] as const)
            .filter((p): p is readonly [number, number] => p[1] !== null);
          const d = pts
            .map(
              ([o, v], j) =>
                `${j && pts[j - 1]![0] === o - 1 ? "L" : "M"}${x(o).toFixed(1)},${y(v).toFixed(1)}`,
            )
            .join(" ");
          return (
            <path
              key={m.id}
              d={d}
              fill="none"
              stroke={LINE[i]}
              strokeWidth={1.4}
              strokeDasharray={DASH[i]}
            />
          );
        })}
      </svg>
      <div className="mt-0.5 flex justify-between text-[11px] tabular-nums">
        <span>{p5.n ? `${p5.palautui}/${p5.n} palautui` : "–"}</span>
        <span>{u5 === null ? "" : `ura ${sg(u5, 0)} %`}</span>
      </div>
      {peak !== null && peak !== k.t0 - 1 && (
        <div className="text-[10px] text-muted-foreground">oma huippu {peak}</div>
      )}
    </div>
  );
}
