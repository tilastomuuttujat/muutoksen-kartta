import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { COUNTRY, SCORE_LABEL, type Score } from "@/lib/kuntotesti";
import { COUNTRIES, TESTS } from "@/lib/kuntotestit";
import { duel, onlyOne, tilt, type DimRef } from "@/lib/maavertailu";

export const Route = createFileRoute("/maavertailu")({
  head: () => ({
    meta: [
      { title: "Pohjoismaiden sormenjäljet – Murrosmatriisi" },
      { name: "description", content: "Suomi, Ruotsi, Tanska ja Norja kuuden kuntotestin valossa: maiden profiilit ja Suomi rinnakkain naapurin kanssa." },
      { property: "og:title", content: "Pohjoismaiden sormenjäljet – Murrosmatriisi" },
      { property: "og:description", content: "Neljä maata, 36 kohtaa, ei voittajaa: jokaisella maalla oma profiilinsa." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const COLOR: Record<Score, string> = { 2: "#0f8a7a", 1: "#d9a441", 0: "#c4522f" };
const FLAG: Record<string, string> = { FI: "🇫🇮", SE: "🇸🇪", DK: "🇩🇰", NO: "🇳🇴" };
const NONE = "rgba(127,127,127,.18)";

function arc(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) => `${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}`;
  return `M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 0 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 0 0 ${p(r0, a0)} Z`;
}

/** Sormenjälki: kuusi sektoria (testit), kussakin kuusi viipaletta (kohdat). */
function Fingerprint({ c, size = 190, labels = false }: { c: string; size?: number; labels?: boolean }) {
  const cx = size / 2, R = size / 2 - (labels ? 30 : 4), r0 = R * 0.34, seg = (Math.PI * 2) / 6, gap = 0.05;
  return (
    <svg viewBox={labels ? `-40 0 ${size + 80} ${size}` : `0 0 ${size} ${size}`} width="100%" role="img" aria-label={`${COUNTRY[c]}: kuuden kuntotestin profiili`}>
      {TESTS.map((t, ti) => {
        const dims = Object.keys(t.data.dims), w = (seg - gap) / dims.length;
        return (
          <g key={t.key}>
            {dims.map((d, di) => {
              const s = t.data.results[c]?.[d]?.score ?? null;
              const a0 = ti * seg + gap / 2 + di * w;
              const rr = s === null ? r0 + (R - r0) * 0.3 : r0 + (R - r0) * (0.45 + 0.275 * s);
              return (
                <path key={d} d={arc(cx, cx, r0, rr, a0 + 0.006, a0 + w - 0.006)} fill={s === null ? NONE : COLOR[s]}>
                  <title>{`${t.name} · ${t.data.dims[d]!.name}: ${s === null ? "ei tietoa" : SCORE_LABEL[s]}`}</title>
                </path>
              );
            })}
            {labels && (() => {
              const a = ti * seg + seg / 2, x = cx + (R + 14) * Math.sin(a), y = cx - (R + 14) * Math.cos(a);
              const anchor = Math.abs(Math.sin(a)) < 0.3 ? "middle" : Math.sin(a) > 0 ? "start" : "end";
              return <text x={x} y={y} textAnchor={anchor} dominantBaseline="middle" className="fill-muted-foreground" style={{ fontSize: 10 }}>{t.name}</text>;
            })()}
          </g>
        );
      })}
      <circle cx={cx} cy={cx} r={r0 - 3} className="fill-background" />
      <text x={cx} y={cx} textAnchor="middle" dominantBaseline="central" style={{ fontSize: size * 0.13 }}>{FLAG[c]}</text>
    </svg>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      {([2, 1, 0] as Score[]).map((s) => (
        <span key={s} className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: COLOR[s] }} />{SCORE_LABEL[s]}</span>
      ))}
      <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: NONE }} />ei tietoa</span>
      <span>· pidempi viipale = parempi tulos</span>
    </div>
  );
}

function Mini({ items, empty }: { items: DimRef[]; empty: string }) {
  if (!items.length) return <p className="text-xs text-muted-foreground">{empty}</p>;
  return <ul className="space-y-0.5 text-xs">{items.map((r) => <li key={r.test.key + r.dim}><span className="text-muted-foreground">{r.test.name} ·</span> {r.name}</li>)}</ul>;
}

function CountryCard({ c, active, onPick }: { c: string; active: boolean; onPick: () => void }) {
  const strong = onlyOne(c, 2), weak = onlyOne(c, 0);
  return (
    <div className={`flex min-w-0 flex-col rounded-xl border p-4 text-left transition ${active ? "border-foreground shadow-md" : ""}`}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-display text-xl">{COUNTRY[c]}</h3>
        {c !== "FI" && (active
          ? <span className="text-xs text-muted-foreground">vertailussa</span>
          : <button type="button" onClick={onPick} className="text-xs underline underline-offset-4 hover:text-foreground">vertaa Suomeen</button>)}
      </div>
      <div className="mx-auto my-2 w-full max-w-[200px]"><Fingerprint c={c} /></div>
      <div className="mt-1 grid gap-3">
        <div><div className="mb-1 text-xs font-semibold" style={{ color: COLOR[2] }}>Ainoana kunnossa</div><Mini items={strong} empty="Ei kohtia, joissa vain tämä maa on kunnossa." /></div>
        <div><div className="mb-1 text-xs font-semibold" style={{ color: COLOR[0] }}>Ainoana heikko</div><Mini items={weak} empty="Ei kohtia, joissa vain tämä maa on heikko." /></div>
      </div>
    </div>
  );
}

function Dot({ s }: { s: Score | null }) {
  return <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full" title={s === null ? "ei tietoa" : SCORE_LABEL[s]} style={{ background: s === null ? NONE : COLOR[s] }} />;
}

function Duel({ b }: { b: string }) {
  const rows = duel("FI", b);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="mt-8 rounded-2xl border p-5">
      <h2 className="font-display text-2xl">Suomi {FLAG["FI"]} vs. {COUNTRY[b]} {FLAG[b]}</h2>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
        Jokainen rivi on yksi testi. Vaaka kallistuu sen maan puolelle, jonka tulos on parempi useammassa testin kuudesta kohdasta.
        Testejä ei lasketa yhteen. Avaa rivi nähdäksesi kohdat.
      </p>
      <div className="mt-4 space-y-2">
        {TESTS.map((t) => {
          const k = tilt(rows, t.key), isOpen = open === t.key;
          return (
            <div key={t.key} className="rounded-lg border">
              <button type="button" onClick={() => setOpen(isOpen ? null : t.key)} aria-expanded={isOpen}
                className="grid w-full grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-center gap-3 p-3 text-left sm:grid-cols-[12rem_minmax(0,1fr)]">
                <span className="min-w-0"><span className="block font-semibold">{t.name}</span><span className="block truncate text-xs text-muted-foreground">{t.question}</span></span>
                <span className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                  <span className="flex flex-wrap justify-end gap-1">{Array.from({ length: k.a }, (_, i) => <span key={i} className="h-3.5 w-3.5 shrink-0 rounded-sm sm:h-5 sm:w-5" style={{ background: "#2a5fa8" }} />)}</span>
                  <span className="w-12 text-center text-xs sm:w-14 tabular-nums text-muted-foreground">{k.tasan} tasan</span>
                  <span className="flex flex-wrap gap-1">{Array.from({ length: k.b }, (_, i) => <span key={i} className="h-3.5 w-3.5 shrink-0 rounded-sm sm:h-5 sm:w-5" style={{ background: "#8a8f98" }} />)}</span>
                </span>
              </button>
              {isOpen && (
                <ul className="border-t px-3 py-2 text-sm">
                  {rows.filter((r) => r.test.key === t.key).map((r) => (
                    <li key={r.dim} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-1.5">
                      <span className="min-w-0"><span className="font-medium">{r.name}</span> <span className="text-muted-foreground">– {r.question}</span></span>
                      <span className="flex items-center gap-1.5 text-xs">
                        <Dot s={r.a} /><span className="w-16 text-center text-muted-foreground">{r.side === "a" ? "◀ Suomi" : r.side === "b" ? `${COUNTRY[b]} ▶` : r.side}</span><Dot s={r.b} />
                      </span>
                    </li>
                  ))}
                  <li className="pt-1"><Link to={t.to} className="text-xs underline underline-offset-4">Mittarit ja luvut: {t.name.toLowerCase()} →</Link></li>
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: "#2a5fa8" }} />Suomi parempi</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: "#8a8f98" }} />{COUNTRY[b]} parempi</span>
      </div>
    </section>
  );
}

function Page() {
  const [b, setB] = useState("SE");
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-6">
        <div className="flex flex-wrap gap-4 text-sm">
          <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
          <Link to="/kuntotestit" className="font-medium underline-offset-4 hover:underline">Taulukkonäkymä →</Link>
        </div>
        <h1 className="mt-2 font-display text-4xl">Pohjoismaiden sormenjäljet</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Kuusi kuntotestiä, 36 kohtaa, neljä maata. Jokaisen maan kuvio on sen sormenjälki: kuusi sektoria ovat testit ja jokainen viipale yksi kohta.
          Voittajaa ei ole – kuvio kertoo, missä maa on vahva ja missä se kaipaa huomiota, ei miksi.
        </p>
        <div className="mt-3"><Legend /></div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {COUNTRIES.map((c) => <CountryCard key={c} c={c} active={c === b || c === "FI"} onPick={() => c !== "FI" && setB(c)} />)}
      </section>

      <section className="mt-6 grid items-center gap-6 rounded-2xl border p-5 md:grid-cols-[340px_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[340px]"><Fingerprint c="FI" size={300} labels /></div>
        <div className="text-sm">
          <h2 className="font-display text-xl">Näin luet sormenjälkeä</h2>
          <p className="mt-1 text-muted-foreground">Sektorit kiertävät myötäpäivään ylhäältä: {TESTS.map((t) => t.name).join(", ")}. Mitä pidempi ja vihreämpi viipale, sitä paremmin kohta on kunnossa suhteessa muihin Pohjoismaihin ja EU:hun.</p>
          <p className="mt-2 text-muted-foreground">Suomen kuviossa kasvun, uudistuvuuden ja siirtymän sektorit ovat pääosin keltaisia ilman punaista, kun taas väestön, kotitalouksien ja julkisen velan sektoreissa on lyhyitä punaisia viipaleita.</p>
        </div>
      </section>

      <Duel b={b} />

      <p className="mt-6 max-w-3xl text-xs text-muted-foreground">
        Säännöt kaikissa testeissä: kunnossa = vähintään muiden Pohjoismaiden mediaanin tasolla eikä heikentynyt; heikko = EU-mediaania heikompi ja heikentynyt.
        Tulos kertoo tilan, ei syytä; syitä testataan <Link to="/naytto" className="underline underline-offset-4">Näyttöverkossa</Link>.
      </p>
    </main>
  );
}
