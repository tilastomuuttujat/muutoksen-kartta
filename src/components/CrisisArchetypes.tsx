// Kriisien arkkityypit: ennakkorekisteröidyn maavertailun tulos (docs/kriisilinssi.md).
import { KRIISILINSSI_DOC, archetypes, type Verdict } from "@/lib/kriisilinssi";

const TONE: Record<Verdict, string> = {
  tukee: "border-foreground/40 bg-transparent text-foreground",
  kaatuu: "border-destructive bg-destructive text-destructive-foreground",
  kesken: "border-muted-foreground/30 bg-muted text-muted-foreground",
  "ei testattavissa": "border-muted-foreground/30 bg-muted text-muted-foreground",
};

export function CrisisArchetypes() {
  return (
    <section className="rounded-xl border bg-card p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">
        Kriisien tyypit · ennakkoon kirjattu testi
      </p>
      <h2 className="mt-2 font-display text-xl">
        Kolmesta kriisityypistä kaksi sai tukea, yksi kaatui
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
        Kolme kriisityyppiä muotoiltiin Suomen aineiston pohjalta. Ne testattiin 85 korkean
        tulotason maan 750 taantumalla vuosina 1870–2024 (Global Macro Database). Ennusteet ja
        ratkaisusäännöt kirjattiin ennen ajoa. Sotavuodet on rajattu pois. Tyyppi kuvaa, miten
        kriisit eroavat keskimäärin, ei sitä, mikä yksittäisen kriisin aiheutti.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {archetypes().map((a) => (
          <article key={a.id} className="rounded-lg border p-4 text-sm">
            <h3 className="font-semibold">
              {a.id}. {a.name}
            </h3>
            <p className="mt-1 text-xs italic text-muted-foreground">{a.claim}</p>
            <span
              className={`mt-2 inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TONE[a.verdict]}`}
            >
              {a.badge}
            </span>
            {a.text.map((t, i) => (
              <p key={i} className="mt-2">
                {t}
              </p>
            ))}
          </article>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Tarkistettu datasta; luokat ennakkoon kirjatuilla säännöillä.{" "}
        <a className="underline" href={KRIISILINSSI_DOC}>
          Ennakkorekisteröinti, täsmennykset ja kaikki tulokset
        </a>
        .
      </p>
    </section>
  );
}
