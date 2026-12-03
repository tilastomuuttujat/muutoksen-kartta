import { createFileRoute } from "@tanstack/react-router";
import { KuntotestiView } from "@/components/KuntotestiView";
import { HK } from "@/lib/kotitalouksien-kuntotesti";

export const Route = createFileRoute("/kotitalouksien-kuntotesti")({
  head: () => ({
    meta: [
      { title: "Kotitalouksien kuntotesti – Murrosmatriisi" },
      { name: "description", content: "Kestävätkö kotitaloudet seuraavan iskun ja kantavatko ne kysyntää? Kotitalouksien kuntotesti Suomelle, Ruotsille, Tanskalle ja Norjalle." },
      { property: "og:title", content: "Kotitalouksien kuntotesti – Murrosmatriisi" },
      { property: "og:description", content: "Velka, puskurit, asuminen, selviytyminen, maksukyky ja kysyntä – ennalta kirjatuin säännöin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <KuntotestiView
      data={HK}
      title="Kotitalouksien kuntotesti"
      docs="https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/kotitalouksien-kuntotesti.md"
      self="/kotitalouksien-kuntotesti"
      intro={<p>Väestö kertoo, onko tulevaisuudessa tekijöitä; kotitaloudet kertovat, kestävätkö nykyiset ihmiset seuraavan iskun ja kantavatko ne kysyntää.
        Kuntotesti on velan kuntotestin vastinpari: yksityinen talous julkisen rinnalla.</p>}
      limits={[
        "Mittari voi luokittua heikoksi, vaikka Suomi olisi muita Pohjoismaita paremmassa asemassa: heikko tarkoittaa EU-mediaania heikompaa ja heikentynyttä tasoa. Näin käy Suomen kotitalouksien velalle ja asumiskulujen osuudelle.",
        "Suomen työeläkesäästöt kuuluvat julkiseen talouteen, Tanskan ja Ruotsin pääosin kotitalouksille. Siksi Suomen kotitalouksien rahoitusvarallisuus näyttää vertailussa pieneltä.",
        "Velka ja rahoitusvarallisuus eivät sisällä asuntovarallisuutta.",
        "Norjalta puuttuvat sektoritilinpidon mittarit (velka, korot, säästäminen, varallisuus, tulot).",
        "Tulonjakotilaston mittarit perustuvat kyselyyn, ja vastaustavat eroavat maittain.",
        "Mittarit kertovat tilan, eivät syitä.",
      ]}
    />
  ),
});
