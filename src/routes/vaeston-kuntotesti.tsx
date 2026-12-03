import { createFileRoute } from "@tanstack/react-router";
import { KuntotestiView } from "@/components/KuntotestiView";
import { PK } from "@/lib/vaeston-kuntotesti";

export const Route = createFileRoute("/vaeston-kuntotesti")({
  head: () => ({
    meta: [
      { title: "Väestön kestävyyden kuntotesti – Murrosmatriisi" },
      { name: "description", content: "Riittääkö tekijöitä ja kantajia? Väestön kestävyyden kuntotesti Suomelle, Ruotsille, Tanskalle ja Norjalle." },
      { property: "og:title", content: "Väestön kestävyyden kuntotesti – Murrosmatriisi" },
      { property: "og:description", content: "Syntyvyys, työikäiset, maahanmuutto, terveys, nuoret aikuiset ja alueet – ennalta kirjatuin säännöin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <KuntotestiView
      data={PK}
      title="Väestön kestävyyden kuntotesti"
      docs="https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/vaeston-kuntotesti.md"
      self="/vaeston-kuntotesti"
      intro={<p>Väestö ratkaisee sekä kasvun että velan kantokyvyn. Kuntotesti kysyy, riittääkö tekijöitä ja kantajia: syntyykö lapsia, riittääkö työikäisiä,
        vahvistaako maahanmuutto työvoimaa, jaksavatko ihmiset töissä, pääsevätkö nuoret aikuiset kiinni elämään ja kestävätkö alueet.</p>}
      limits={[
        "Työikäisten ja vanhushuoltosuhteen ennusteet riippuvat syntyvyys- ja maahanmuutto-oletuksista; ne ovat samat kuin velan kuntotestissä.",
        "Nettomaahanmuutto kertoo määrästä, ei laadusta; kotoutumista mitataan työllisyyserolla.",
        "Alueiden mittarissa EU-mediaani on nolla, koska useimmissa EU-maissa ei ole yhtään aluetta, jossa vanhushuoltosuhde ylittää 45 %. Siksi jo pieni kasvu luokittuu heikoksi. Sääntöä ei muutettu jälkikäteen.",
        "Hedelmällisyyden laskun raja (0,5 lasta) on sama kuin muissa kuntotesteissä, ja se on hedelmällisyydelle karkea.",
        "Norjalta puuttuu alueiden mittari; Tanskan kotoutumismittari on vuosilta 2018–2020.",
        "Mittarit kertovat tilan, eivät syitä.",
      ]}
    />
  ),
});
