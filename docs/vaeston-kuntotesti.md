# Väestön kestävyyden kuntotesti – säännöt

Kirjattu 1.12.2026 ennen ensimmäistä laskentaa. Tätä dokumenttia ei muokata: muutokset ja tulokset
lisätään loppuun päivättyinä merkintöinä.

## Tarkoitus

Väestö ratkaisee sekä kasvun että velan kantokyvyn. Testi kysyy, riittääkö tekijöitä ja kantajia:
- syntyykö lapsia
- riittääkö työikäisiä
- vahvistaako maahanmuutto työvoimaa
- jaksavatko ihmiset töissä
- pääsevätkö nuoret aikuiset kiinni elämään
- kestävätkö alueet.

Testi kattaa Suomen, Ruotsin, Tanskan ja Norjan. Rakenne ja tulossäännöt ovat samat kuin muissa
kuntotesteissä. Kokonaispistettä ei lasketa.

## Kuusi kohtaa ja mittarit

Kaikki aineistot ovat Eurostatista. Taso on keskiarvo 2022–2024 ja suunta muutos keskiarvosta
2012–2014, ellei toisin mainita.

| Kohta | Mittari | Aineisto | Parempi | Taso / suunta |
|---|---|---|---|---|
| **1. Syntyvyys** – syntyykö lapsia? | 1a Kokonaishedelmällisyys | demo_find TOTFERRT | suurempi | ka. 2022–2024 / 2012–2014 |
| | 1b Luonnollinen väestönmuutos (syntyneet − kuolleet) tuhatta asukasta kohden | demo_gind NATGROWRT | suurempi | sama |
| **2. Työikäiset** – riittääkö työikäisiä? | 2a Työikäisten (20–64) määrän muutos 2025 → 2050, % | proj_25np BSL | suurempi | ennuste, ei suuntaa |
| | 2b Vanhushuoltosuhde 2050, % | proj_25ndbi OLDDEP1 BSL | pienempi | ennuste, ei suuntaa |
| **3. Maahanmuutto ja kotoutuminen** – vahvistaako maahanmuutto työvoimaa? | 3a Nettomaahanmuutto tuhatta asukasta kohden | demo_gind CNMIGRATRT | suurempi | ka. 2022–2024 / 2012–2014 |
| | 3b Työllisyysaste-ero: maan kansalaiset miinus EU:n ulkopuolisten maiden kansalaiset, 20–64, %-yks. | lfsa_ergan NAT − NEU27_2020_FOR | pienempi | sama |
| **4. Terveys ja työura** – jaksavatko ihmiset töissä? | 4a Terveet elinvuodet syntymähetkellä | hlth_hlye HLY_Y0, T | suurempi | sama |
| | 4b Työllisyysaste 55–64, % | lfsi_emp_a Y55-64 | suurempi | sama |
| **5. Nuoret aikuiset** – pääsevätkö nuoret kiinni elämään? | 5a Työllisyysaste 25–29, % | lfsa_ergan Y25-29, kaikki kansalaisuudet | suurempi | sama |
| | 5b Asumiskustannusrasite 25–29-vuotiailla (asumiskulut yli 40 % tuloista), % | ilc_lvho07a TOTAL Y25-29 | pienempi | sama |
| **6. Alueet** – kestävätkö alueet? | 6a Väestöosuus NUTS3-alueilla, joilla vanhushuoltosuhde on vähintään 45 %, % | demo_r_pjanind3 OLDDEP1, demo_r_gind3 JAN | pienempi | 2024 (tai viimeisin) / 2014 |

**Jos tasojakson vuodet puuttuvat:** käytetään viimeisimpiä kolmea saatavilla olevaa vuotta. Asia
kirjataan.

## Tulossäännöt

Säännöt ovat samat kuin muissa kuntotesteissä:
- **Kunnossa (2):** taso on vähintään muiden Pohjoismaiden mediaanin tasolla, eikä suunta ole
  heikentynyt yli 0,5 yksikköä.
- **Heikko (0):** taso on EU-mediaania heikompi ja suunta on heikentynyt. Jos suuntaa ei ole
  määritelty: taso on EU:n heikoimmassa neljänneksessä.
- **Huomio (1):** muut tapaukset.
- **Kohdan tulos:** mittarien keskiarvo pyöristettynä alaspäin.
- **Puuttuva tieto:** mittari jätetään pois, ja asia kirjataan.

## Rajaukset

- **Kohdat 2a ja 2b** käyttävät samaa väestöennustetta kuin velan kuntotesti (6c ja 5b). Ennusteet
  riippuvat syntyvyys- ja maahanmuutto-oletuksista.
- **Kohta 3a** kertoo muuttoliikkeen määrästä, ei sen laadusta. Kotoutumista mitataan kohdassa 3b.
- **Kohdassa 6a** raja 45 % on valittu ennen laskentaa. Se on noin kymmenen prosenttiyksikköä yli
  EU:n keskiarvon. NUTS3-alueiden koko vaihtelee maittain.
- **Puolen yksikön suunnan raja** on hedelmällisyysluvulle (1a) suuri. Hedelmällisyyden lasku 0,4
  lapsella ei vielä täytä heikentymisen määritelmää. Raja on sama kaikissa kuntotesteissä, eikä
  sitä muuteta tässä.
- **Mittarit eivät ole syy-yhteyksiä.**
