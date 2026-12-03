import { createFileRoute, Link } from "@tanstack/react-router";
import { DECISIONS, EVIDENCE_LABEL, KIND_LABEL, START, END, lag, lagRange, pos, stagger, type Decision, type EvidenceStatus, type Kind } from "@/lib/paatokset";

export const Route = createFileRoute("/paatokset")({
  validateSearch: (s: Record<string, unknown>): { valittu?: string } =>
    typeof s["valittu"] === "string" ? { valittu: s["valittu"] } : {},
  head: () => ({
    meta: [
      { title: "Päätöksen pitkä kaari – Murrosmatriisi" },
      { name: "description", content: "Yhdeksän rakennepäätöstä, jotka ratkaisivat aikansa kriisin ja lukitsivat Suomen polun vuosikymmeniksi." },
      { property: "og:title", content: "Päätöksen pitkä kaari – Murrosmatriisi" },
      { property: "og:description", content: "Torpparivapautuksesta rahoitusmarkkinoiden vapauttamiseen: miten aikansa ratkaisu muuttui uudeksi lukoksi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

// Kolme eri sävyä ja kolme muotoa: päätös (pallo), seuraus (pieni pallo), lukko (salmiakki).
const TONE: Record<Kind, string> = { paatos: "#06685e", seuraus: "#8a8f98", lukko: "#a03f28" };
const EV_TONE: Record<EvidenceStatus, string> = { testattu: "#06685e", mitattu: "#2a5fa8", "ei-testattu": "#8a8f98" };
const TICKS = [1860, 1900, 1940, 1980, 2020];

function Lane({ d, active, onPick }: { d: Decision; active: boolean; onPick: () => void }) {
  const first = d.phases[0]!.year, last = d.phases.at(-1)!.year;
  const dy = stagger(d.phases.map((p) => p.year));
  return (
    <button type="button" onClick={onPick} aria-pressed={active}
      className={`grid w-full grid-cols-1 items-center gap-1 rounded-lg px-2 py-2 text-left transition-colors sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-3 ${active ? "bg-accent" : "hover:bg-muted"}`}>
      <span className="flex min-w-0 items-baseline justify-between gap-2 sm:block">
        <span className="block truncate text-sm font-semibold">{d.title}</span>
        <span className="block shrink-0 text-xs text-muted-foreground">{d.short} · {lag(d)} v</span>
      </span>
      <span className="relative block h-7">
        <span className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded bg-border" style={{ left: `${pos(first) * 100}%`, width: `${(pos(last) - pos(first)) * 100}%` }} />
        {d.phases.map((p, i) => (
          <span key={p.label} title={`${p.year} · ${p.label} (${KIND_LABEL[p.kind]})`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ring-2 ring-background ${p.kind === "lukko" ? "h-3.5 w-3.5 rotate-45" : p.kind === "seuraus" ? "h-2.5 w-2.5 rounded-full" : "h-3 w-3 rounded-full"}`}
            style={{ left: `${pos(p.year) * 100}%`, top: `calc(50% + ${dy[i]! * 8}px)`, background: TONE[p.kind] }} />
        ))}
      </span>
    </button>
  );
}

function Detail({ d }: { d: Decision }) {
  return (
    <article className="rounded-xl border bg-card p-5">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{d.axis}</p>
      <h2 className="font-display text-2xl">{d.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">Ratkaisusta lukoksi noin {lag(d)} vuodessa</p>
      <ol className="mt-4 flex flex-col gap-2 border-l-2 pl-4">
        {d.phases.map((p) => (
          <li key={p.label} className="relative text-sm">
            <span className="absolute -left-[1.4rem] top-1.5 h-2.5 w-2.5 rounded-full" style={{ background: TONE[p.kind] }} />
            <span className="font-semibold tabular-nums">{p.year}</span> {p.label}{" "}
            <span className="text-xs text-muted-foreground">({KIND_LABEL[p.kind]})</span>
          </li>
        ))}
      </ol>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        {([["Miksi päätös tehtiin", d.why], ["Mitä saavutettiin", d.achieved], ["Mitä ei osattu ennakoida", d.unforeseen], ["Ero muihin Pohjoismaihin", d.nordic]] as const).map(([k, v]) => (
          <div key={k} className="rounded-lg bg-muted/50 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{k}</dt>
            <dd className="mt-1 text-sm">{v}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-5" aria-label="Mitä data sanoo">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mitä data sanoo</h3>
        <ul className="mt-2 space-y-2">
          {d.evidence.map((e) => (
            <li key={e.text} className="flex flex-col gap-1 rounded-lg border p-3 text-sm sm:flex-row sm:items-start sm:gap-3">
              <span className="w-fit shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ background: EV_TONE[e.status] }}>{EVIDENCE_LABEL[e.status]}</span>
              <span>{e.text}{e.to && <> <Link to={e.to} className="font-medium underline underline-offset-4">{e.label} →</Link></>}</span>
            </li>
          ))}
        </ul>
      </section>
      {d.links.length > 0 && (
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className="text-muted-foreground">Katso tämän päivän tila:</span>
          {d.links.map((l) => <Link key={l.to} to={l.to} className="font-medium underline-offset-4 hover:underline">{l.label} →</Link>)}
        </p>
      )}
    </article>
  );
}

function Page() {
  const { valittu } = Route.useSearch();
  const navigate = Route.useNavigate();
  const sel = DECISIONS.find((d) => d.id === valittu) ?? DECISIONS[0]!;
  const range = lagRange();
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← Etusivulle</Link>
      <h1 className="mt-2 font-display text-4xl">Päätöksen pitkä kaari</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        {DECISIONS.length === 9 ? "Yhdeksän" : DECISIONS.length} rakennepäätöstä, jotka ratkaisivat aikansa kriisin ja joista tuli myöhemmin uusi lukko.
        Ratkaisusta lukkoon kului {range.min}–{range.max} vuotta (mediaani {Math.round(range.median)}). Valitse rivi nähdäksesi, miten kaari eteni.
      </p>
      <p className="mt-2 text-xs text-muted-foreground">Pilotti. Kaaret ovat toimituksellisia tulkintoja kartan ilmiöistä, eivät testattuja syy-seurauksia. Jokaisen kortin "Mitä data sanoo" -kohta kertoo, mitä sivuston aineistot kaaresta näyttävät: testattu (ennalta kirjattu testi), mitattu (kuvaava luku) tai ei testattu.</p>

      <section className="mt-6 rounded-xl border p-3" aria-label="Päätösten aikajana">
        <div className="mb-1 flex items-center gap-4 px-2 text-xs text-muted-foreground">
          {(["paatos", "seuraus", "lukko"] as Kind[]).map((k) => (
            <span key={k} className="flex items-center gap-1.5"><span className={`inline-block ${k === "lukko" ? "h-2.5 w-2.5 rotate-45" : k === "seuraus" ? "h-2 w-2 rounded-full" : "h-2.5 w-2.5 rounded-full"}`} style={{ background: TONE[k] }} />{KIND_LABEL[k]}</span>
          ))}
          <span className="ml-auto hidden sm:inline">v = vuotta ratkaisusta lukkoon</span>
        </div>
        {DECISIONS.map((d) => (
          <Lane key={d.id} d={d} active={d.id === sel.id} onPick={() => navigate({ search: { valittu: d.id }, replace: true, resetScroll: false })} />
        ))}
        <div className="grid grid-cols-1 gap-3 px-2 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
          <span className="hidden sm:block" />
          <span className="relative block h-4 text-[10px] text-muted-foreground">
            {TICKS.map((t) => <span key={t} className="absolute -translate-x-1/2" style={{ left: `${pos(t) * 100}%` }}>{t}</span>)}
          </span>
        </div>
      </section>

      <div className="mt-6"><Detail d={sel} /></div>
      <p className="mt-6 text-xs text-muted-foreground">Aikajana {START}–{END}. Vuodet viittaavat kartan ilmiöihin.</p>
    </main>
  );
}
