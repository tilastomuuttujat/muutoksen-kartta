// Pitkä erkaantuminen 1860–2024 (docs/pitka-erkaantuminen.md): Erkaantumiskartan osio.
import {
  PE,
  PE_HERK,
  PITKA_DOC,
  WAR_BANDS,
  cards,
  fitSeries,
  gapSeries,
  phases,
  type Luokka,
} from "@/lib/pitka-erkaantuminen";

const TONE: Record<Luokka, string> = {
  tukee: "border-foreground/40 bg-transparent text-foreground",
  kumoaa: "border-destructive bg-destructive text-destructive-foreground",
  "ei ratkea": "border-muted-foreground/30 bg-muted text-muted-foreground",
  "ei testattavissa": "border-muted-foreground/30 bg-muted text-muted-foreground",
};

const fi = (v: number, d = 1) => {
  const t = Math.abs(v).toLocaleString("fi-FI", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
  return v < 0 ? `−${t}` : t;
};
const sg = (v: number, d = 1) => (v > 0 ? `+${fi(v, d)}` : fi(v, d));

export function LongDivergence() {
  const ph = phases();
  const catchup = ph.find((p) => p.alku === 1926);
  const after = ph[ph.length - 1]!;
  return (
    <section className="mt-6 rounded-xl border bg-card p-5" aria-labelledby="pitka-h">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">
        Pitkä kaari 1860–2024 · ennakkoon kirjattu testi
      </p>
      <h2 id="pitka-h" className="mt-2 font-display text-xl">
        {catchup
          ? `${Math.round(after.alku - catchup.alku)} vuoden kurotus päättyi vuonna ${after.alku}`
          : "Kurotus ja jälkeen jääminen 1860–2024"}
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
        Kuvassa on Suomen BKT:n kasvu asukasta kohden verrattuna Ruotsin ja Tanskan keskiarvoon
        vuodesta 1860 (Global Macro Database). Vertailu koskee kasvua, ei tasoja. Norja on mukana
        vain herkkyystarkastelussa, koska öljy vaikuttaa sen BKT:hen. Kysymykset ja ratkaisusäännöt
        kirjattiin ennen ajoa.
      </p>
      <GapChart />
      <p className="mt-2 max-w-3xl text-sm">
        {catchup && (
          <>
            Vuosina {catchup.alku}–{catchup.loppu} Suomi kasvoi keskimäärin {fi(catchup.slope, 1)}{" "}
            prosenttiyksikköä vuodessa vertailumaita nopeammin. Vuodesta {after.alku} ero on
            kasvanut toiseen suuntaan {fi(-after.slope, 1)} prosenttiyksikköä vuodessa. Mallin
            mukaan suunta muuttui vuoden {catchup.alku} jälkeen vain kerran, vuonna {after.alku}
            .{" "}
          </>
        )}
        <span className="text-muted-foreground">
          (Kuvaileva, mallin katkokset valittu BIC:llä; ei syy-väite.)
        </span>
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {cards().map((c) => (
          <article key={c.id} className="rounded-lg border p-4 text-sm">
            <h3 className="font-semibold">{c.kysymys}</h3>
            <span
              className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TONE[c.luokka]}`}
            >
              {c.luokka}
            </span>
            {c.teksti.map((t, i) => (
              <p key={i} className="mt-2">
                {t}
              </p>
            ))}
          </article>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold">
          Herkkyystarkastelut (eivät muuta luokkia)
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          <li>
            Norja mukana: E1 {PE_HERK["1_norja"].E1.luokka}, E2 {PE_HERK["1_norja"].E2.luokka}, E3{" "}
            {PE_HERK["1_norja"].E3.luokka}. Viimeinen katkos osuu vuoteen{" "}
            {PE_HERK["1_norja"].E4.katkosvuodet.at(-1)}.
          </li>
          <li>
            Kokonais-BKT asukasta kohden lasketun sijaan: E1 {PE_HERK["2_kokonaisBKT"].E1.luokka},
            E2 {PE_HERK["2_kokonaisBKT"].E2.luokka}, E3 {PE_HERK["2_kokonaisBKT"].E3.luokka}. Suomen
            väestö kasvoi hitaammin kuin vertailumaiden, joten kokonaistuotannon ero on suurempi.
          </li>
          <li>
            Devalvaatiot ilman laman pohjalle osuneita (
            {PE_HERK["3_E3_ilman_lamanpohjia"].poistetut.join(", ")} pois): E3{" "}
            {PE_HERK["3_E3_ilman_lamanpohjia"].luokka} (p ={" "}
            {fi(PE_HERK["3_E3_ilman_lamanpohjia"].p, 3)}).
          </li>
          <li>
            Sotavuodet mukana: 2008–2024 on {PE_HERK["4_E1_sotavuodet_mukana"].sijoitus}. heikoin{" "}
            {PE_HERK["4_E1_sotavuodet_mukana"].n} jaksosta.
          </li>
          <li>Palautus kahdeksan vuoden ikkunalla: E2 {PE_HERK["5_E2_palautus_t8"].luokka}.</li>
        </ul>
      </details>
      <p className="mt-3 text-xs text-muted-foreground">
        Tarkistettu datasta; luokat ennakkoon kirjatuilla säännöillä. 1800-luvun luvut ovat
        rekonstruktioita.{" "}
        <a className="underline" href={PITKA_DOC}>
          Ennakkorekisteröinti, täsmennykset ja kaikki tulokset
        </a>
        .
      </p>
    </section>
  );
}

function GapChart() {
  const pts = gapSeries();
  const fit = fitSeries();
  const vals = [...pts, ...fit].map((p) => p[1]);
  const lo = Math.min(...vals),
    hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08;
  const W = 640,
    H = 240,
    L = 44,
    R = 620,
    TOP = 16,
    BOT = 208;
  const X0 = 1860,
    X1 = 2024;
  const x = (yr: number) => L + ((yr - X0) / (X1 - X0)) * (R - L);
  const y = (v: number) => BOT - ((v - lo + pad) / (hi - lo + 2 * pad)) * (BOT - TOP);
  const ticks: number[] = [];
  for (let t = Math.ceil((lo - pad) / 10) * 10; t <= hi + pad; t += 10) ticks.push(t);
  const path = (p: [number, number][]) =>
    p.map(([a, v], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const ev = PE.E3.tapahtumat;
  const g = Object.fromEntries(pts);
  return (
    <div className="mt-3 overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full min-w-[480px] max-w-3xl"
        role="img"
        aria-label={`Suomen kumulatiivinen kasvuero Ruotsiin ja Tanskaan 1860–2024. Katkokset ${PE.E4.katkosvuodet.join(", ")}.`}
      >
        {WAR_BANDS.map(([a, b]) => (
          <g key={a}>
            <rect
              x={x(a)}
              y={TOP}
              width={x(b + 1) - x(a)}
              height={BOT - TOP}
              fill="var(--muted-foreground)"
              fillOpacity={0.1}
            />
            <text
              x={(x(a) + x(b + 1)) / 2}
              y={TOP + 10}
              textAnchor="middle"
              className="fill-muted-foreground text-[9px]"
            >
              sota
            </text>
          </g>
        ))}
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={L}
              x2={R}
              y1={y(t)}
              y2={y(t)}
              stroke="var(--foreground)"
              strokeOpacity={t === 0 ? 0.35 : 0.07}
            />
            <text
              x={L - 6}
              y={y(t) + 4}
              textAnchor="end"
              className="fill-muted-foreground text-[10px]"
            >
              {sg(t, 0)}
            </text>
          </g>
        ))}
        {PE.E4.katkosvuodet.map((b) => (
          <g key={b}>
            <line
              x1={x(b)}
              x2={x(b)}
              y1={TOP}
              y2={BOT}
              stroke="var(--primary)"
              strokeDasharray="3 3"
              strokeOpacity={0.5}
            />
            <text x={x(b)} y={BOT + 26} textAnchor="middle" className="fill-primary text-[10px]">
              {b}
            </text>
          </g>
        ))}
        <path
          d={path(fit)}
          fill="none"
          stroke="var(--muted-foreground)"
          strokeWidth={1.5}
          strokeDasharray="5 3"
        />
        <path d={path(pts)} fill="none" stroke="var(--primary)" strokeWidth={2} />
        {ev.map((t) => (
          <g key={t}>
            <path
              d={`M${x(t)},${y(g[t] ?? 0) - 9} l-4,-7 h8 z`}
              fill="var(--foreground)"
              fillOpacity={0.55}
            />
            <title>{`Reaalinen devalvaatio ${t}`}</title>
          </g>
        ))}
        {[1860, 1900, 1950, 2000, 2024].map((t) => (
          <text
            key={t}
            x={x(t)}
            y={BOT + 13}
            textAnchor="middle"
            className="fill-muted-foreground text-[10px]"
          >
            {t}
          </text>
        ))}
      </svg>
      <p className="text-xs text-muted-foreground">
        Punainen: Suomen kumulatiivinen kasvuero Ruotsin ja Tanskan keskiarvoon vuodesta 1860,
        prosenttiyksikköä (log-ero × 100). Nouseva käyrä tarkoittaa, että Suomi kasvoi nopeammin.
        Katkoviiva: paloittain suora malli, katkokset {PE.E4.katkosvuodet.join(", ")}. Kolmiot:
        reaaliset devalvaatiot (E3). Varjostus: sotavuodet.
      </p>
    </div>
  );
}
