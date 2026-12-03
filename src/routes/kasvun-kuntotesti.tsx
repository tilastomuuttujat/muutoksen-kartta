import { createFileRoute } from "@tanstack/react-router";
import { KuntotestiView } from "@/components/KuntotestiView";
import { KK } from "@/lib/kasvun-kuntotesti";

export const Route = createFileRoute("/kasvun-kuntotesti")({
  head: () => ({
    meta: [
      { title: "Kasvun kuntotesti – Murrosmatriisi" },
      { name: "description", content: "BKT:n kasvu on yksi luku. Kasvun kuntotesti kysyy, onko kasvu yhteiskunnalle hyödyllistä – Suomi, Ruotsi, Tanska ja Norja." },
      { property: "og:title", content: "Kasvun kuntotesti – Murrosmatriisi" },
      { property: "og:description", content: "Työ, tulot, jääminen, kestävyys, leveys ja luonto – ennalta kirjatuin säännöin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <KuntotestiView
      data={KK}
      title="Kasvun kuntotesti"
      docs="https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/kasvun-kuntotesti.md"
      self="/kasvun-kuntotesti"
      intro={<p>BKT:n kasvu on yksi luku. Kuntotesti kysyy, onko kasvu yhteiskunnalle hyödyllistä: pääsevätkö ihmiset mukaan, kulkeeko kasvu
        kotitalouksiin, jääkö arvo maahan, kantaako kasvu itsensä, nojaako se moneen ja säilyykö sen perusta. Testi mittaa kasvun laatua, ei määrää –
        kasvun määrä näkyy taulukon alarivillä taustatietona.</p>}
      limits={[
        "Testi mittaa kasvun laatua, ei määrää. Maa voi saada hyvät tulokset, vaikka kasvua syntyisi vähän.",
        "Kestävyyden rakenteellinen perusjäämä on sama mittari kuin velan kuntotestin kohdassa 2b.",
        "Tulomittarit perustuvat tulonjakotilastoon (EU-SILC), ja ne on deflatoitu kuluttajahinnoilla, BKT omilla hinnoillaan; ero näkyy kaikissa maissa.",
        "Maankäyttösektorin nielu vaihtelee hakkuiden ja inventointimenetelmien mukaan.",
        "EU-vertailussa ovat mukana myös nopeasti kasvavat uudet jäsenmaat.",
        "Mittarit kertovat tilan, eivät syitä.",
      ]}
    />
  ),
});
