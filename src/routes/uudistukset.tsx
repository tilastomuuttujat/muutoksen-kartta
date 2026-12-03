import { createFileRoute, Link } from "@tanstack/react-router";
import NAYTTO from "@/data/naytto.json";
import { ABOUT, COLOUR, REFORMS, TARGET, count, verdict, type Reform } from "@/lib/uudistukset";

export const Route = createFileRoute("/uudistukset")({
  head: () => ({
    meta: [
      { title: "Uudistusten jälki – Murrosmatriisi" },
      { name: "description", content: "Yhdeksän suurta rakenneuudistusta: muuttivatko ne Suomen suuntaa naapureihin nähden? Ennalta kirjattu testi." },
      { property: "og:title", content: "Uudistusten jälki – Murrosmatriisi" },
      { property: "og:description", content: "Kolme yhdeksästä uudistuksesta muutti suuntaa selvästi. Hallituksen väri ei juuri muuttanut." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const TONE: Record<ReturnType<typeof verdict>, string> = { vaikutti: "#06685e", "väärä suunta": "#a03f28", "ei erotu": "#8a8f98" };
const nf = (v: number, d = 1) => { const t = Math.abs(v).toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d }); return v < 0 ? `−${t}` : t; };

function Badge({ r }: { r: Reform }) {
  const v = verdict(r);
  return <span className="inline-block shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold text-white" style={{ background: TONE[v] }}>{v}</span>;
}

function GapChart({ r }: { r: Reform }) {
  const pts = r.gap.filter(([y]) => y >= r.year - 10 && y <= r.year + 6);
  const W = 320, H = 150, L = 38, R = 310, T = 12, B = 122;
  const ys = pts.map((p) => p[1]); const lo = Math.min(...ys), hi = Math.max(...ys), pad = (hi - lo) * 0.12 || 1;
  const y0 = pts[0]![0], y1 = pts.at(-1)![0];
  const x = (y: number) => L + ((y - y0) / Math.max(1, y1 - y0)) * (R - L);
  const y = (v: number) => B - ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (B - T);
  const d = (seg: [number, number][]) => seg.map(([a, b], i) => `${i ? "L" : "M"}${x(a).toFixed(1)},${y(b).toFixed(1)}`).join(" ");
  const before = pts.filter(([a]) => a <= r.year), after = pts.filter(([a]) => a >= r.year);
  const dec = r.id === "R4" ? 2 : 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img"
      aria-label={`${r.measure}: Suomen ero naapureihin ${y0}–${y1}, uudistus vuonna ${r.year}`}>
      <rect x={x(Math.max(y0, r.year - 5))} y={T} width={x(r.year) - x(Math.max(y0, r.year - 5))} height={B - T} fill="currentColor" opacity={0.05} />
      <rect x={x(r.year)} y={T} width={x(Math.min(y1, r.year + 5)) - x(r.year)} height={B - T} fill={TONE[verdict(r)]} opacity={0.1} />
      {lo < 0 && hi > 0 && <line x1={L} x2={R} y1={y(0)} y2={y(0)} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="3 3" />}
      <path d={d(before)} fill="none" stroke="currentColor" strokeOpacity={0.55} strokeWidth={2} />
      <path d={d(after)} fill="none" stroke={TONE[verdict(r)]} strokeWidth={2.5} />
      <line x1={x(r.year)} x2={x(r.year)} y1={T - 4} y2={B} stroke="currentColor" strokeOpacity={0.6} />
      <text x={x(r.year)} y={T - 2} textAnchor="middle" className="fill-foreground text-[10px] font-semibold">{r.year}</text>
      {[hi, lo].map((v, i) => <text key={i} x={L - 4} y={y(v) + 3} textAnchor="end" className="fill-muted-foreground text-[9px]">{nf(v, dec)}</text>)}
      {[y0, y1].map((t) => <text key={t} x={x(t)} y={H - 8} textAnchor="middle" className="fill-muted-foreground text-[9px]">{t}</text>)}
    </svg>
  );
}

function ReformCard({ r }: { r: Reform }) {
  return (
    <article className="flex flex-col rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-lg leading-tight">{r.name}</h3>
        <Badge r={r} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{ABOUT[r.id]}</p>
      <p className="mt-2 text-xs font-semibold">{r.measure}, Suomi miinus naapurit · odotettu suunta {r.sign > 0 ? "ylös" : "alas"}</p>
      <div className="mt-1"><GapChart r={r} /></div>
      <p className="mt-1 text-xs text-muted-foreground">
        {r.E === null ? "Muutosta ei voitu laskea." : <>Suunnan muutos {nf(r.E, r.id === "R4" ? 2 : 1)}; tavallisen vaihtelun raja {r.p90 === null ? "–" : nf(r.sign * r.p90, r.id === "R4" ? 2 : 1)}.
        {r.share !== null && ` Suurempi kuin ${Math.round(r.share * 100)} % muista vuosista.`}</>}
        {r.nPlacebo < 10 && ` Vertailuvuosia vain ${r.nPlacebo}, joten raja on epävarma.`}
      </p>
      <p className="mt-auto pt-2 text-[11px] text-muted-foreground">Kohdistus: {TARGET[r.id]}</p>
    </article>
  );
}

function Page() {
  const order = ["vaikutti", "ei erotu", "väärä suunta"] as const;
  const sorted = [...REFORMS].sort((a, b) => order.indexOf(verdict(a)) - order.indexOf(verdict(b)) || a.year - b.year);
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-6">
        <div className="flex flex-wrap gap-4 text-sm">
          <Link to="/" className="text-muted-foreground underline-offset-4 hover:underline">← Murrosmatriisi</Link>
          <Link to="/naytto" className="font-medium underline-offset-4 hover:underline">Näyttöverkko (H96, H96b) →</Link>
          <Link to="/vari-vai-valine" className="font-medium underline-offset-4 hover:underline">Väri vai väline? (yhteenveto) →</Link>
        </div>
        <h1 className="mt-2 font-display text-4xl">Uudistusten jälki</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Muuttavatko suuret rakenneuudistukset Suomen suuntaa? Jokaiselle uudistukselle kirjattiin ennen laskentaa mittari ja suunta, johon sen
          pitäisi vaikuttaa. Kaaviossa on Suomen ero Ruotsin, Tanskan ja Norjan keskiarvoon. Uudistus <strong>vaikutti</strong>, jos ero kääntyi viiden
          vuoden aikana odotettuun suuntaan enemmän kuin 90 %:ssa saman mittarin muista vuosista.
        </p>
        <div className="mt-4 grid max-w-xl grid-cols-3 gap-3 text-center">
          {order.map((v) => (
            <div key={v} className="rounded-lg border p-3">
              <div className="font-display text-3xl tabular-nums" style={{ color: TONE[v] }}>{count(v)}</div>
              <div className="text-xs text-muted-foreground">{v}</div>
            </div>
          ))}
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((r) => <ReformCard key={r.id} r={r} />)}
      </section>

      <section className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border p-5">
          <h2 className="font-display text-xl">Uudistukset vai hallituksen väri?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Samalla mittarilla tarkasteltiin vuosia, joina hallituksen sijainti vasemmisto–oikeisto-akselilla muuttui selvästi
            ({COLOUR.shifts.join(", ")}).
          </p>
          <div className="mt-3 space-y-2 text-sm">
            {[["Uudistukset", COLOUR.shareReforms, "#06685e"], ["Hallituksen värin vaihdokset", COLOUR.shareColour, "#8a8f98"]].map(([lab, v, c]) => (
              <div key={lab as string}>
                <div className="flex justify-between"><span>{lab as string}</span><span className="tabular-nums">{Math.round((v as number) * 100)} %</span></div>
                <div className="h-3 rounded bg-muted"><div className="h-3 rounded" style={{ width: `${(v as number) * 100}%`, background: c as string }} /></div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Osuus, joka ylitti tavallisen vaihtelun. Hallituksen väri ei juuri muuta suuntaa (H93–H95), suuret uudistukset joskus muuttavat.</p>
        </div>
        <div className="rounded-xl border p-5">
          <h2 className="font-display text-xl">Mitä onnistuneilla on yhteistä?</h2>
          <p className="mt-2 text-sm">
            Kaikki kolme vaikuttanutta uudistusta kohdistuivat suoraan rahaan tai ikärajoihin: eläkeikään, veroprosenttiin ja eläkkeen vähimmäistasoon.
            Palveluihin ja käyttäytymiseen kohdistuneet uudistukset (varhaiskasvatus, nuorisotakuu, oppivelvollisuus) eivät erottuneet tai menivät väärään suuntaan.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Tämä on tulosten jälkeen tehty havainto, ei testi. Se testattiin kuudella uudella uudistuksella (H97, alla).
          </p>
        </div>
      </section>

      <H97Section />

      <section className="mt-8 text-sm text-muted-foreground">
        <h2 className="font-display text-xl text-foreground">Rajaukset</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Vertailu naapureihin ei poista niiden omia uudistuksia ja kriisejä. Esimerkiksi investointien käänne osui myös talouden elpymiseen 2015–2019.</li>
          <li>Eurostatin työvoimatutkimuksen menetelmä muuttui vuonna 2021. Oppivelvollisuuden laajennuksen ja varhaiskasvatuksen palautuksen jälkeiset luvut voivat osin johtua siitä.</li>
          <li>Vuoden 2020 ja 2021 uudistuksista on vain 3–4 vuoden seuranta, ja koronavuodet osuvat niihin.</li>
          <li>Takuueläkkeen ja varhaiskasvatuksen mittareissa vertailuvuosia on vähän, joten tavallisen vaihtelun raja on epävarma.</li>
          <li>Uudistukset valittiin tunnettuuden perusteella. Säännöt, mittarit ja suunnat kirjattiin ennen laskentaa (docs/naytto-rekisteri.md, H96 ja H96b).</li>
        </ul>
      </section>
    </main>
  );
}

type H97R = { id: string; name: string; measure: string; class: string; E: number | null; p90: number | null; hit: boolean; wrong: boolean; sign: number; sensitivity?: { hit: boolean } };
function H97Section() {
  const t = (NAYTTO.hypotheses as unknown as Record<string, { tests: { detail: { reforms: H97R[] } }[] }>)["h97"]?.tests[0];
  if (!t) return null;
  const rows = t.detail.reforms;
  const v = (r: H97R) => (r.E === null ? "ei laskettavissa" : r.hit ? "vaikutti" : r.wrong ? "väärä suunta" : "ei erotu");
  const col: Record<string, string> = { vaikutti: "#06685e", "väärä suunta": "#a03f28", "ei erotu": "#8a8f98", "ei laskettavissa": "#b9b2a7" };
  return (
    <section className="mt-8 rounded-xl border p-5">
      <h2 className="font-display text-xl">Testi uusilla uudistuksilla: onnistuvatko raha ja ikärajat useammin?</h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
        Hypoteesi kirjattiin ennen laskentaa, ja siihen valittiin kuusi uudistusta, joita yllä ei ole. <strong>Tulos: jako ei toistunut.</strong> Rahaan kohdistuneista vaikutti
        yksi kolmesta. Palveluista yhtä voitiin arvioida, ja se meni väärään suuntaan. Kahden palveluuudistuksen sarjat alkavat liian myöhään. Lyhyemmällä esijaksolla
        molemmat ylittäisivät tavallisen vaihtelun, mikä on hypoteesia vastaan (terveydenhuoltolain vertailussa on tilastomuutos).
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {["raha", "palvelut"].map((c) => (
          <div key={c}>
            <h3 className="text-sm font-semibold">{c === "raha" ? "Raha ja ikärajat" : "Palvelut"}</h3>
            <ul className="mt-1 space-y-1 text-sm">
              {rows.filter((r) => r.class === c).map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-2 border-b py-1">
                  <span>{r.name}<span className="block text-xs text-muted-foreground">{r.measure}{r.E === null && r.sensitivity?.hit ? " · lyhyellä esijaksolla: vaikuttaisi" : ""}</span></span>
                  <span className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold text-white" style={{ background: col[v(r)] }}>{v(r)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Status Näyttöverkossa: oletus (H97). Kolme ja kolme uudistusta on pieni joukko.</p>
    </section>
  );
}
