import { createFileRoute } from "@tanstack/react-router";
import { KuntotestiView } from "@/components/KuntotestiView";
import { SK } from "@/lib/siirtyman-kuntotesti";

export const Route = createFileRoute("/siirtyman-kuntotesti")({
  head: () => ({
    meta: [
      { title: "Siirtymän kuntotesti – Murrosmatriisi" },
      { name: "description", content: "Pääsevätkö ihmiset osaamisensa kanssa uuteen työhön? Siirtymän kuntotesti Suomelle, Ruotsille, Tanskalle ja Norjalle." },
      { property: "og:title", content: "Siirtymän kuntotesti – Murrosmatriisi" },
      { property: "og:description", content: "Nopeus, kohtaanto, palvelut, osaamisen päivitys, kannustimet ja ulkopuolelle jääminen – ennalta kirjatuin säännöin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <KuntotestiView
      data={SK}
      title="Siirtymän kuntotesti"
      docs="https://github.com/tilastomuuttujat/muutoksen-kartta/blob/main/docs/siirtyman-kuntotesti.md"
      self="/siirtyman-kuntotesti"
      intro={<p>Siirtymä kysyy, pääsevätkö ihmiset osaamisensa kanssa uuteen työhön, kun vanha työ loppuu: kuinka nopeasti työttömyydestä pääsee pois,
        kohtaavatko työttömät ja avoimet paikat, auttaako julkinen raha paluuta, päivitetäänkö reunalla olevien osaamista, kannattaako työn vastaanottaminen
        ja jääkö osa kokonaan pois.</p>}
      limits={[
        "Työllistymisen nopeus ja siirtymä työvoiman ulkopuolelle ovat samoja mittareita kuin kasvun kuntotestissä.",
        "Palvelumenot ovat sosiaalimenotilastosta, josta puuttuu osa aktiivisista toimista, kuten palkkatuki.",
        "Kannustinmittarit ovat mallilaskelmia tietylle kotitaloustyypille, eivätkä ne kuvaa kaikkia työttömiä.",
        "Yli kaksi vuotta kestäneen työttömyyden ja korkeasti koulutettujen pitkäaikaistyöttömyyden mittareilla ei ole suuntaa (aineisto alkaa myöhemmin).",
        "Avointen paikkojen aste kattaa vain yrityssektorin, koska Tanska julkaisee vain sen.",
        "Mittarit kertovat tilan, eivät syitä. Syitä on testattu Näyttöverkossa (H46–H57).",
      ]}
    />
  ),
});
