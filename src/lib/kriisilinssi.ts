// Kriisien arkkityypit: ennakkorekisteröidyn testin tulokset sivuston teksteiksi.
// Säännöt ja tulokset: docs/kriisilinssi.md. Luvut: src/data/kriisilinssi.json (scripts/kriisilinssi/).
import data from "@/data/kriisilinssi.json";

export const KRIISILINSSI_DOC =
  "https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/kriisilinssi.md";

type Pred = { nro: string; n: number[]; mediaanit: (number | null)[]; luokka: string };
const A = data.osaA as unknown as {
  ryhmat: Record<string, number>;
  ennusteet: Pred[];
  arkkityypit: Record<string, { arvio: string }>;
  suomi_2008: { ala: string | null; K: number; S: number };
};
const pred = (nro: string) => A.ennusteet.find((p) => p.nro === nro)!;
const m = (nro: string, i: number) => pred(nro).mediaanit[i]!;
const f = (v: number, d = 1) =>
  v.toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d });

export type Verdict = "tukee" | "kaatuu" | "kesken" | "ei testattavissa";
export type Archetype = {
  id: 1 | 2 | 3;
  name: string;
  claim: string;
  verdict: Verdict;
  badge: string;
  text: string[];
};

export const VERDICT_LABEL: Record<Verdict, string> = {
  tukee: "Sai tukea",
  kaatuu: "Kaatui",
  kesken: "Kesken",
  "ei testattavissa": "Ei testattavissa",
};

export function archetypes(): Archetype[] {
  const v = (id: number) => A.arkkityypit[String(id)]!.arvio as Verdict;
  const g = A.ryhmat;
  const fi08 = A.suomi_2008;
  return [
    {
      id: 1,
      name: "Fyysinen sokki",
      claim: "Isku tulee reaalimaailmasta, ja paluu uralle on nopea (V-muoto).",
      verdict: v(1),
      badge: `${VERDICT_LABEL[v(1)]} vain pandemian osalta`,
      text: [
        `Pandemiataantuma (${g["P_maita"]} maata) palasi huipputasolle mediaanina ${f(m("A9", 0), 0)} vuodessa, pankkikriisitaantumat ${f(m("A9", 1), 0)} vuodessa. Viiden vuoden kuluttua poikkeama aiemmalta kasvu-uralta oli noin ${f(100 * m("A10", 0))} % pankkikriisien ${f(100 * m("A10", 1))} %:n sijaan.`,
        "Pandemia on yksi yhteinen tapahtuma, jonka kaikki maat kokivat samaan aikaan ja jota vastaan ne tekivät poikkeuksellisen elvytyksen. Tulos ei siksi kerro fyysisistä sokeista yleensä. Sotien ja nälkävuosien nopeampi paluu näkyy vain Suomen aineistossa yllä, ja se on tutkiva havainto.",
      ],
    },
    {
      id: 2,
      name: "Luotto- ja pankkikriisi",
      claim: "Hissillä kellariin: syvä ja laaja isku, hidas toipuminen ja pysyvä jälki.",
      verdict: v(2),
      badge: `${VERDICT_LABEL[v(2)]} (5/5 ennustetta)`,
      text: [
        `Pankkikriisiin liittyneissä taantumissa (${g["F"]}) bruttokansantuote asukasta kohti laski mediaanina ${f(m("A1", 0))} %, tavallisissa taantumissa (${g["N"]}) ${f(m("A1", 1))} %. Toipuminen kesti ${f(m("A2", 0), 0)} vuotta ${f(m("A2", 1), 0)} vuoden sijaan. Työttömyys nousi ${f(m("A4", 0))} prosenttiyksikköä ${f(m("A4", 1))}:n sijaan, ja julkinen velka kasvoi ${f(m("A5", 0))} prosenttiyksikköä suhteessa BKT:hen ${f(m("A5", 1))}:n sijaan.`,
        "Tulos toistaa taloushistorian tunnetun havainnon. Suomen 1990-luvun lama osui luokkaan sääntöjen mukaan, ja se oli Pohjoismaiden 1990-luvun pankkikriiseistä syvin.",
      ],
    },
    {
      id: 3,
      name: "Ulkoinen kysyntäsokki",
      claim:
        "Hiipuva tasanko: isku osuu vientiin, kotitaloudet puskuroidaan, ja työttömyys kasvaa vähemmän.",
      verdict: v(3),
      badge: VERDICT_LABEL[v(3)],
      text: [
        `Taantumissa, joissa vienti romahti kulutusta enemmän (${g["U"]}), kotitalouksien kulutus ei ollut paremmin suojattua kuin muissa tavallisissa taantumissa (${g["K"]}), eikä työttömyys noussut vähemmän. Molemmat erot olivat päinvastaiseen suuntaan. Vain yksi osa ennusteesta toteutui: kasvu-ura jäi selvemmin alle aiemman.`,
        `Suomen vuoden 2008 taantuma luokittui säännöillä ulkoiseksi. BKT asukasta kohti laski ${f(fi08.S)} % eikä palannut huipputasolle kymmenessä vuodessa. "Hiipuva tasanko" kuvaa siis Suomen kokemusta, mutta ei omaa kriisityyppiä, jolla olisi muista eroava kotitalouksien puskuri.`,
      ],
    },
  ];
}
