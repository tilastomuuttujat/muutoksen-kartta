import { createFileRoute } from "@tanstack/react-router";
import { KuntotestiView } from "@/components/KuntotestiView";
import { VK } from "@/lib/velan-kuntotesti";

export const Route = createFileRoute("/velan-kuntotesti")({
  head: () => ({
    meta: [
      { title: "Velan kuntotesti – Murrosmatriisi" },
      { name: "description", content: "Velkasuhde on yksi luku. Velan kuntotesti kysyy velasta kuusi asiaa Suomelle, Ruotsille, Tanskalle ja Norjalle." },
      { property: "og:title", content: "Velan kuntotesti – Murrosmatriisi" },
      { property: "og:description", content: "Määrä, syntytapa, käyttö, kestävyys, näkymätön velka ja kantajat – ennalta kirjatuin säännöin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <KuntotestiView
      data={VK}
      title="Velan kuntotesti"
      docs="https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/velan-kuntotesti.md"
      self="/velan-kuntotesti"
      intro={<p>Velkasuhde on yksi luku. Kuntotesti kysyy velasta kuusi asiaa: paljonko sitä on, mistä se syntyi, mihin se käytettiin, kantaako talous sen,
        mitä velkaa ei näy ja kuka sen kantaa. Jokainen kohta saa tuloksen <em>kunnossa</em>, <em>huomio</em> tai <em>heikko</em> säännöillä, jotka kirjattiin
        ennen ensimmäistä laskentaa.</p>}
      limits={[
        "Kuntotesti kertoo tilan, ei syitä. Kohtien 1–3 syitä on testattu Näyttöverkossa (H58–H64).",
        "Norjalta puuttuu Eurostatista useita julkisen talouden mittareita, ja sen öljyrahasto tekee velan vertailusta poikkeuksellisen.",
        "EU-vertailussa ovat mukana myös nopeasti kasvavat uudet jäsenmaat, mikä nostaa esimerkiksi koulutusmenojen kasvun mediaania.",
        "Suomen työeläkkeet ovat osin rahastoituja, mikä keventää tulevaa ikääntymistä; vanhushuoltosuhde kuvaa väestöä, ei menoja.",
        "Osa tauluista alkaa vasta 2021–2022, joten velan maturiteetin ja haltijoiden suunta on lyhyeltä ajalta (kirjattu poikkeama).",
      ]}
    />
  ),
});
