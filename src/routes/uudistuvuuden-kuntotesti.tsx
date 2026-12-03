import { createFileRoute } from "@tanstack/react-router";
import { KuntotestiView } from "@/components/KuntotestiView";
import { UK } from "@/lib/uudistuvuuden-kuntotesti";

export const Route = createFileRoute("/uudistuvuuden-kuntotesti")({
  head: () => ({
    meta: [
      { title: "Uudistuvuuden kuntotesti – Murrosmatriisi" },
      { name: "description", content: "Pysyykö osaaminen ajan tasalla? Uudistuvuuden kuntotesti seuraa osaamisen elinkaarta Suomessa, Ruotsissa, Tanskassa ja Norjassa." },
      { property: "og:title", content: "Uudistuvuuden kuntotesti – Murrosmatriisi" },
      { property: "og:description", content: "Uusi osaaminen, päivitys, uusi tieto, käyttöönotto, uudet rakenteet ja tulos – ennalta kirjatuin säännöin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <KuntotestiView
      data={UK}
      title="Uudistuvuuden kuntotesti"
      docs="https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/uudistuvuuden-kuntotesti.md"
      self="/uudistuvuuden-kuntotesti"
      intro={<p>Uudistuvuus on lopulta osaamisen ajantasaisuutta. Kuntotesti seuraa osaamisen elinkaarta: tuleeko työelämään uutta osaamista, päivittyykö
        työssä olevien osaaminen, syntyykö uutta tietoa, otetaanko se käyttöön, syntyykö uusia yrityksiä ja näkyykö kaikki tämä tuottavuutena.
        Ketju paljastaa, missä osaaminen jumittuu.</p>}
      limits={[
        "Osaamisen ajantasaisuutta ei voi mitata suoraan: mittarit kertovat osallistumisesta ja käyttöönotosta, eivät siitä, onko osaaminen oikeanlaista. Tuottavuus on mukana tarkistuksena.",
        "Aikuiskoulutuksen mittarissa on menetelmämuutos vuonna 2021 useissa maissa.",
        "Digitaitojen ja tekoälyn mittarit alkavat vasta 2021, eikä kasvuyritysten aikasarjasta saatu perusjakson vuosia, joten niillä ei ole suuntaa.",
        "EU-vertailussa ovat mukana myös nopeasti kasvavat uudet jäsenmaat, mikä nostaa esimerkiksi tuottavuuden kasvun mediaania.",
        "Mittarit kertovat tilan, eivät syitä.",
      ]}
    />
  ),
});
