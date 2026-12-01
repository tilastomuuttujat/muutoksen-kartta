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

## 1.12.2026: ensimmäinen laskenta

Laskettu skriptillä scripts/kuntotesti/vaesto.py; tulokset ovat tiedostossa
src/data/vaeston-kuntotesti.json.

**Poikkeamat ja puuttuva tieto:**
- **Norjalta puuttuu 6a.** NUTS3-alueiden väestö tai vanhushuoltosuhde ei ollut saatavilla
  vertailukelpoisesti.
- **Tanskan 3b** on vuosilta 2018–2020, koska uudempia vuosia ei ollut.
- **Suomen 6a:n** viimeisin vuosi on 2023.

**Havainto säännöstä (ei muutosta):**
- Kohdan 6a EU-mediaani on 0,0, koska useimmissa EU-maissa ei ole yhtään NUTS3-aluetta, jossa
  vanhushuoltosuhde olisi vähintään 45 %.
- Siksi mikä tahansa kasvu tasosta nolla täyttää heikon määritelmän. Esimerkiksi Ruotsin
  2,9 %:n ja Tanskan 0,7 %:n osuudet luokittuvat heikoiksi.
- Sääntöä ei muuteta jälkikäteen. Tulkinnassa ratkaisevaa on tason suuruus.

**Tulokset** (kohdat 1–6):

| | 1. Syntyvyys | 2. Työikäiset | 3. Maahanmuutto | 4. Terveys ja työura | 5. Nuoret aikuiset | 6. Alueet |
|---|---|---|---|---|---|---|
| Suomi | heikko | huomio | kunnossa | huomio | huomio | heikko |
| Ruotsi | huomio | kunnossa | heikko | huomio | huomio | heikko* |
| Tanska | huomio | huomio | huomio | huomio | huomio | heikko* |
| Norja | huomio | kunnossa | kunnossa | huomio | huomio | ei tietoa |

\* Säännön ominaisuus, ks. yllä.

**Suomen mittarit** (muiden Pohjoismaiden mediaani / EU-mediaani):
- **1a:** kokonaishedelmällisyys 1,28 (−0,48 vuodesta 2012–2014); 1,47 / 1,42.
- **1b:** luonnollinen väestönmuutos −3,0 ‰ (−4,2); 0,7 / −2,5 → heikko.
- **2a:** työikäisten muutos 2025 → 2050 −0,5 %; +5,3 / −11,3.
- **2b:** vanhushuoltosuhde 2050 43,9 %; 41,0 / 47,9.
- **3a:** nettomaahanmuutto 8,3 ‰ (+5,1); 6,8 / 6,8 → kunnossa.
- **3b:** työllisyysero 16,0 %-yks. (−5,5); 18,3 / 5,9 → kunnossa.
- **4a:** terveet elinvuodet 57,4 (0,0); 65,7 / 62,1.
- **4b:** työllisyysaste 55–64 71,5 % (+13,6); 74,0 / 66,3.
- **5a:** työllisyysaste 25–29 75,0 % (+0,8); 79,3 / 79,3.
- **5b:** asumiskustannusrasite 25–29 9,3 % (+1,9); 22,9 / 9,3.
- **6a:** väestöosuus alueilla, joilla vanhushuoltosuhde ≥ 45 %, 38,5 % (2014: 0,0); 1,8 / 0,0 →
  heikko.

**Tulkinta:**
- Suomen väestön kestävyyden heikot kohdat ovat syntyvyys ja alueet.
  - Kuolleita on enemmän kuin syntyneitä (−3 ‰), ja hedelmällisyys on laskenut lähes puolella
    lapsella kymmenessä vuodessa.
  - Lähes 40 % suomalaisista asuu alueilla, joilla on enintään noin 2,2 työikäistä (15–64)
    jokaista 65 vuotta täyttänyttä kohden. Vuonna 2014 tällaisia alueita ei ollut.
- Maahanmuutto on Suomen vahvuus: nettomaahanmuutto on Pohjoismaiden suurin, ja työllisyysero on
  kaventunut.
- Terveet elinvuodet ovat noin kahdeksan vuotta naapureita vähemmän, mutta mittari perustuu
  itsearvioon, ja maiden vastaustavat eroavat.
