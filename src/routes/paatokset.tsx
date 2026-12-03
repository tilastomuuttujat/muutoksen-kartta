import { createFileRoute, Link } from "@tanstack/react-router";
import { DECISIONS, KIND_LABEL, START, END, lag, pos, type Decision, type Kind } from "@/lib/paatokset";

export const Route = createFileRoute("/paatokset")({
  validateSearch: (s: Record<string, unknown>): { valittu?: string } =>
    typeof s["valittu"] === "string" ? { valittu: s["valittu"] } : {},
  head: () => ({
    meta: [
      { title: "Päätöksen pitkä kaari – Murrosmatriisi" },
      { name: "description", content: "Kahdeksan rakennepäätöstä, jotka ratkaisivat aikansa kriisin ja lukitsivat Suomen polun vuosikymmeniksi." },
      { property: "og:title", content: "Päätöksen pitkä kaari – Murrosmatriisi" },
      { property: "og:description", content: "Torpparivapautuksesta peruskouluun: miten aikansa ratkaisu muuttui 30–60 vuodessa uudeksi lukoksi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const TONE: Record<Kind, string> = { paatos: "var(--primary)", seuraus: "var(--muted-foreground)", lukko: "var(--destructive)" };
const TICKS = [1860, 1900, 1940, 1980, 2020];

function Lane({ d, active, onPick }: { d: Decision; active: boolean; onPick: () => void }) {
  const first = d.phases[0]!.year, last = d.phases.at(-1)!.year;
  return (
    <button type="button" onClick={onPick} aria-pressed={active}
      className={`grid w-full grid-cols-[minmax(0,11rem)_minmax(0,1fr)] items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors ${active ? "bg-accent" : "hover:bg-muted"}`}>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{d.title}</span>
        <span className="block text-xs text-muted-foreground">{d.short}</span>
      </span>
      <span className="relative block h-6">
        <span className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded bg-border" style={{ left: `${pos(first) * 100}%`, width: `${(pos(last) - pos(first)) * 100}%` }} />
        {d.phases.map((p) => (
          <span key={p.label} title={`${p.year} · ${p.label}`}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${p.kind === "lukko" ? "h-3.5 w-3.5 rotate-45 rounded-none" : "h-3 w-3"}`}
            style={{ left: `${pos(p.year) * 100}%`, background: TONE[p.kind] }} />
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
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← Etusivulle</Link>
      <h1 className="mt-2 font-display text-4xl">Päätöksen pitkä kaari</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Kahdeksan rakennepäätöstä, jotka ratkaisivat aikansa kriisin – ja joista 30–60 vuodessa tuli uusi lukko.
        Valitse rivi nähdäksesi, miten kaari eteni.
      </p>
      <p className="mt-2 text-xs text-muted-foreground">Pilotti. Kuvaukset ovat toimituksellisia tulkintoja kartan ilmiöistä, eivät testattuja syy-seurauksia.</p>

      <section className="mt-6 rounded-xl border p-3" aria-label="Kahdeksan päätöksen aikajana">
        <div className="mb-1 flex items-center gap-4 px-2 text-xs text-muted-foreground">
          {(["paatos", "seuraus", "lukko"] as Kind[]).map((k) => (
            <span key={k} className="flex items-center gap-1.5"><span className={`inline-block h-2.5 w-2.5 ${k === "lukko" ? "rotate-45" : "rounded-full"}`} style={{ background: TONE[k] }} />{KIND_LABEL[k]}</span>
          ))}
        </div>
        {DECISIONS.map((d) => (
          <Lane key={d.id} d={d} active={d.id === sel.id} onPick={() => navigate({ search: { valittu: d.id }, replace: true, resetScroll: false })} />
        ))}
        <div className="grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)] gap-3 px-2">
          <span />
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
