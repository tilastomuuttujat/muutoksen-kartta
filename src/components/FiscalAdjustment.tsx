// Kriisien jälkeinen julkisen talouden sopeutuminen (docs/kriisisopeutuminen.md).
import {
  KS,
  MAA,
  SOPEUTUMINEN_DOC,
  finnishEpisodes,
  growthFit,
  rows,
  type Luokka,
} from "@/lib/kriisisopeutuminen";

const TONE: Record<Luokka | "kesken" | "kaatuu", string> = {
  tukee: "border-foreground/40 bg-transparent text-foreground",
  kumoaa: "border-destructive bg-destructive text-destructive-foreground",
  kaatuu: "border-destructive bg-destructive text-destructive-foreground",
  "ei ratkea": "border-muted-foreground/30 bg-muted text-muted-foreground",
  "ei testattavissa": "border-muted-foreground/30 bg-muted text-muted-foreground",
  kesken: "border-muted-foreground/30 bg-muted text-muted-foreground",
};

const ABBR: Record<string, string> = { SWE: "SE", DNK: "DK", NOR: "NO" };

const fi = (v: number, d = 1) => {
  const t = Math.abs(v).toLocaleString("fi-FI", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
  return v < 0 ? `−${t}` : t;
};
const sg = (v: number, d = 1) => (v > 0 ? `+${fi(v, d)}` : fi(v, d));
const Badge = ({ l }: { l: keyof typeof TONE }) => (
  <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TONE[l]}`}>
    {l}
  </span>
);

export function FiscalAdjustment() {
  const g = growthFit();
  const fiEps = finnishEpisodes();
  const n = KS.jaksot.length;
  return (
    <section className="rounded-xl border bg-card p-5" aria-labelledby="sopeutuminen-h">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">
        Julkinen talous kriisin jälkeen · ennakkoon kirjattu testi
      </p>
      <h2 id="sopeutuminen-h" className="mt-2 font-display text-xl">
        Suomen julkinen talous heikkeni kriisien jälkeen enemmän – ero vastaa heikompaa kasvua
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
        Testattava väite: Suomen julkinen talous sopeutuu kriisin jälkeen heikommin kuin Ruotsin,
        Tanskan ja Norjan. Mukana ovat kaikki Pohjoismaiden taantumat vuodesta 1921, joissa BKT
        asukasta kohden laski vähintään 2 % ja joiden seurantaan ei osu sotavuosia: {n} jaksoa,
        joista Suomen {fiEps.length} ({fiEps.join(", ")}). Aineisto on Global Macro Database.
        Ennusteet ja ratkaisusäännöt kirjattiin ennen ajoa.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr>
              <th className="py-1 pr-2 font-medium">Mittari (mediaani)</th>
              <th className="py-1 pr-2 text-right font-medium">Suomi</th>
              <th className="py-1 pr-2 text-right font-medium">Muut</th>
              <th className="py-1 pr-2 text-right font-medium">Ero</th>
              <th className="py-1 pr-2 text-right font-medium">p</th>
              <th className="py-1 font-medium">Luokka</th>
            </tr>
          </thead>
          <tbody>
            {rows().map((r) => (
              <tr key={r.id} className="border-t">
                <td className="py-1.5 pr-2">{r.nimi}</td>
                <td className="py-1.5 pr-2 text-right tabular-nums">
                  {r.fi === null ? "–" : sg(r.fi)}
                </td>
                <td className="py-1.5 pr-2 text-right tabular-nums">
                  {r.muut === null ? "–" : sg(r.muut)}
                </td>
                <td className="py-1.5 pr-2 text-right tabular-nums">
                  {r.ero === null ? "–" : sg(r.ero)}
                </td>
                <td className="py-1.5 pr-2 text-right tabular-nums">
                  {r.p === null ? "–" : fi(r.p, 2)}
                </td>
                <td className="py-1.5">
                  <Badge l={r.luokka} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 max-w-3xl text-sm">
        Kokonaisarvio: <Badge l={KS.paa.kokonaisarvio} /> Kaikki erot ovat väitteen suuntaisia ja
        ylittävät kirjatut kynnykset, mutta Suomen jaksoja on vain {fiEps.length}, eikä yksikään ero
        ole merkitsevä. Palautusosuutta (S2) ei voitu testata.
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Scatter />
        <div className="text-sm">
          <h3 className="font-semibold">Kun kasvun jälki otetaan huomioon, ero kääntyy</h3>
          <p className="mt-1">
            Mitä syvemmälle BKT jäi aiemmasta urastaan, sitä heikommaksi rahoitusjäämä jäi kaikissa
            maissa: 10 % syvempi jälki vastasi noin {fi(g.b / 10)} prosenttiyksikköä heikompaa
            rahoitusjäämää.
          </p>
          <p className="mt-2">
            Tämän jälkeen Suomen jäännösten mediaani on {sg(g.resFI)} ja muiden {sg(g.resMuut)}{" "}
            (valtion jäämällä {sg(g.resFIv)} ja {sg(g.resMuutv)}). Suomen julkinen talous jäi siis
            vähän paremmaksi kuin sen BKT:n jälki olisi antanut odottaa. Herkkyystarkastelussa S1 on{" "}
            <Badge l={g.luokka} />.
          </p>
          <p className="mt-2 text-muted-foreground">
            Tulkinta: Suomen heikompi julkinen talous kriisien jälkeen näyttää seuraavan heikommasta
            kasvusta, ei poikkeuksellisesta finanssipoliittisesta reaktiosta. Sama tulos saatiin
            suhdannekorjatuilla luvuilla kriiseistä 2009 ja 2020 (Näyttöverkko H75). Samanaikaisuus
            ei osoita syy-yhteyttä.
          </p>
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold">Herkkyystarkastelut ja pandemia</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          <li>
            Norjan kaikki jaksot mukana: velan nousu (S3){" "}
            {KS.herkkyys["2_norja_kaikki"].luokat["S3"]}, kokonaisarvio{" "}
            {KS.herkkyys["2_norja_kaikki"].kokonaisarvio}.
          </li>
          <li>
            Pysyvä taso jo vuosina t+4…t+6: kokonaisarvio{" "}
            {KS.herkkyys["3_taso_t4_t6"].kokonaisarvio}.
          </li>
          <li>
            Kaikki taantumat ilman syvyysrajaa: kokonaisarvio{" "}
            {KS.herkkyys["4_ei_syvyysrajaa"].kokonaisarvio}.
          </li>
          <li>Vain sodanjälkeiset jaksot: vertailujaksoja liian vähän (ei testattavissa).</li>
          <li>
            Pandemia (kuvaileva, seurantaa vain vuoteen 2024): rahoitusjäämä 2017–2019 → 2023–2024{" "}
            {KS.pandemia2020
              .map((p) => `${MAA[p.maa]} ${sg(p.B_2017_2019)} → ${sg(p.B_2023_2024)}`)
              .join(", ")}{" "}
            % BKT:sta.
          </li>
        </ul>
      </details>
      <p className="mt-3 text-xs text-muted-foreground">
        Tarkistettu datasta; luokat ennakkoon kirjatuilla säännöillä. Rahoitusjäämää ei ole
        suhdannekorjattu. Vanhimpien jaksojen julkisen talouden luvut ovat epävarmimpia.{" "}
        <a className="underline" href={SOPEUTUMINEN_DOC}>
          Ennakkorekisteröinti, täsmennykset ja kaikki tulokset
        </a>
        .
      </p>
    </section>
  );
}

function Scatter() {
  const pts = KS.jaksot.filter((j) => j.M_B !== null);
  const g = growthFit();
  const W = 320,
    H = 240,
    L = 40,
    R = 308,
    TOP = 12,
    BOT = 204;
  const xs = pts.map((p) => 100 * p.J),
    ys = pts.map((p) => p.M_B!);
  const x0 = Math.min(...xs) - 2,
    x1 = Math.max(...xs, 0) + 2;
  const xL = (v: number) => (x(v) > R - 40 ? -6 : 6);
  const y0 = Math.min(...ys) - 1,
    y1 = Math.max(...ys) + 1;
  const x = (v: number) => L + ((v - x0) / (x1 - x0)) * (R - L);
  const y = (v: number) => BOT - ((v - y0) / (y1 - y0)) * (BOT - TOP);
  const line = (j: number) => g.a + g.b * (j / 100);
  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full max-w-sm"
        role="img"
        aria-label="Rahoitusjäämän muutos kriisin jälkeen BKT:n jäljen funktiona, jaksoittain"
      >
        <line x1={L} x2={R} y1={y(0)} y2={y(0)} stroke="var(--foreground)" strokeOpacity={0.3} />
        <line
          x1={x(0)}
          x2={x(0)}
          y1={TOP}
          y2={BOT}
          stroke="var(--foreground)"
          strokeOpacity={0.15}
        />
        <clipPath id="sopeutuminen-clip">
          <rect x={L} y={TOP} width={R - L} height={BOT - TOP} />
        </clipPath>
        <line
          x1={x(x0)}
          x2={x(x1)}
          y1={y(line(x0))}
          y2={y(line(x1))}
          stroke="var(--muted-foreground)"
          strokeDasharray="5 3"
          clipPath="url(#sopeutuminen-clip)"
        />
        {pts.map((p) => {
          const f = p.maa === "FIN";
          return (
            <g key={`${p.maa}${p.t}`}>
              <circle
                cx={x(100 * p.J)}
                cy={y(p.M_B!)}
                r={f ? 5 : 4}
                fill={f ? "var(--primary)" : "var(--muted-foreground)"}
                fillOpacity={f ? 1 : 0.6}
              />
              <text
                x={x(100 * p.J) + xL(100 * p.J)}
                textAnchor={xL(100 * p.J) < 0 ? "end" : "start"}
                y={y(p.M_B!) + 3}
                className={`text-[9px] ${f ? "fill-primary" : "fill-muted-foreground"}`}
              >
                {p.maa === "FIN" ? p.t : `${ABBR[p.maa]} ${p.t}`}
              </text>
            </g>
          );
        })}
        {[-20, -10, 0]
          .filter((t) => t >= x0 && t <= x1)
          .map((t) => (
            <text
              key={t}
              x={x(t)}
              y={BOT + 14}
              textAnchor="middle"
              className="fill-muted-foreground text-[10px]"
            >
              {sg(t, 0)} %
            </text>
          ))}
        {[-6, -3, 0, 3]
          .filter((t) => t >= y0 && t <= y1)
          .map((t) => (
            <text
              key={t}
              x={L - 5}
              y={y(t) + 3}
              textAnchor="end"
              className="fill-muted-foreground text-[10px]"
            >
              {sg(t, 0)}
            </text>
          ))}
        <text
          x={(L + R) / 2}
          y={H - 4}
          textAnchor="middle"
          className="fill-muted-foreground text-[10px]"
        >
          BKT:n jälki t+5, % aiemmasta urasta
        </text>
      </svg>
      <figcaption className="text-xs text-muted-foreground">
        Pystyakseli: julkisyhteisöjen rahoitusjäämän muutos (%-yks. BKT:sta) kriisiä edeltäneestä
        tasosta vuosiin t+6…t+8. Punaiset pisteet: Suomi. Katkoviiva: kaikkiin jaksoihin sovitettu
        suora.
      </figcaption>
    </figure>
  );
}
