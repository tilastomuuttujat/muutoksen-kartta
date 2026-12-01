# Velan kuntotesti – säännöt

Kirjattu 1.12.2026 ennen ensimmäistä laskentaa. Tätä dokumenttia ei muokata: muutokset ja tulokset
lisätään loppuun päivättyinä merkintöinä.

## Tarkoitus

Velkasuhde on yksi luku. Velan kuntotesti kysyy velasta kuusi eri asiaa ja antaa jokaiselle
tuloksen **kunnossa**, **huomio** tai **heikko** Suomelle, Ruotsille, Tanskalle ja Norjalle.

Kokonaispistettä ei lasketa. Profiili näytetään rinnakkain, jotta heikkoudet eivät peity
vahvuuksien alle.

Kohdat 1–3 on testattu Näyttöverkossa hypoteeseina H58–H64. Niiden mittarit on valittu näiden
testien pohjalta. Kohdat 4–6 lasketaan nyt ensimmäistä kertaa.

## Kuusi kohtaa ja mittarit

Kaikki aineistot ovat Eurostatista, ellei toisin mainita. "Parempi" kertoo, kumpi suunta on hyvä.

| Kohta | Mittari | Aineisto | Parempi | Taso | Suunta |
|---|---|---|---|---|---|
| **1. Määrä** – paljonko velkaa on? | 1a Valtion (keskushallinnon) velka, % BKT:sta | gov_10q_ggdebt, S1311, GD, Q4 | pienempi | 2024 | 2014 → 2024 |
| **2. Syntytapa** – syntyikö velka pysyvästä alijäämästä? | 2a Valtion perusjäämä (B9 + D41PAY), % BKT:sta | gov_10dd_edpt1 (B9), gov_10a_main (D41PAY), S1311 | suurempi | ka. 2015–2024 | ka. 2010–2014 → 2020–2024 |
| | 2b Rakenteellinen perusjäämä ilman sosiaaliturvarahastojen ylijäämää | AMECO UBLGBPS − gov_10a_main S1314 B9 | suurempi | ka. 2015–2024 | ka. 2010–2014 → 2020–2024 |
| **3. Käyttö** – rakensiko velka tulevaa? | 3a Julkiset investoinnit, % BKT:sta | gov_10a_main, S13, P51G | suurempi | ka. 2015–2024 | ka. 2010–2014 → 2020–2024 |
| | 3b Koulutusmenot, reaalimuutos asukasta kohden | gov_10a_exp GF09 S13 × nama_10_pc CLV10_EUR_HAB | suurempi | 2013–2014 → viimeisin kahden vuoden ka. | ei erillistä |
| **4. Kestävyys** – kantaako talous velan? | 4a Korkomenot, % vero- ja maksutuloista | gov_10a_main, S13: D41PAY / (D2REC + D5REC + D91REC + D61REC) | pienempi | 2024 | 2021 → 2024 |
| | 4b Velan korko miinus nimellinen kasvu (r − g), %-yks. | gov_10dd_acd (S13) − nama_10_gdp B1GQ CP_MNAC kasvu | pienempi | ka. 2022–2024 | ka. 2015–2019 → 2022–2024 |
| **5. Näkymätön** – mitä velkaa ei näy? | 5a Julkiset takaukset, % BKT:sta | gov_cl_guar, S13, FGT | pienempi | 2024 (tai viimeisin) | 2014 → 2024 |
| | 5b Vanhushuoltosuhteen kasvu 2025 → 2050, %-yks. | proj_25ndbi, OLDDEP1, BSL | pienempi | ennuste | ei erillistä |
| **6. Kantajat** – kuka velan kantaa ja kuinka herkkä se on? | 6a Enintään vuoden maturiteetin osuus julkisesta velasta, % | gov_10dd_rmd, S13, Y_LE1 / TOTAL | pienempi | 2024 | 2014 → 2024 |
| | 6b Ulkomaisten haltijoiden osuus julkisesta velasta, % | gov_10dd_ggd, S13, sector2 S2 / S1_S2 | pienempi | 2024 | 2014 → 2024 |
| | 6c Työikäisten (20–64) määrän muutos 2025 → 2050, % | proj_25np, BSL | suurempi | ennuste | ei erillistä |

## Tulossäännöt

**Vertailukohdat**
- **Pohjoismaiden mediaani** lasketaan kolmesta muusta maasta. Suomelle se on Ruotsin, Tanskan ja
  Norjan mediaani; Ruotsille Suomen, Tanskan ja Norjan, ja niin edelleen.
- **EU-mediaani** ja **EU:n heikoin neljännes** lasketaan EU27-maista, joista tieto on saatavilla.

**Mittarin tulos**
- **Kunnossa (2):** taso on vähintään Pohjoismaiden mediaanin tasolla, eikä suunta ole heikentynyt.
  Suunnan raja: heikkeneminen on enemmän kuin 0,5 yksikköä mittarin omassa yksikössä. Jos suuntaa
  ei ole määritelty, ratkaisee taso.
- **Heikko (0):** taso on EU-mediaania heikompi ja suunta on heikentynyt. Jos suuntaa ei ole
  määritelty: taso on EU:n heikoimmassa neljänneksessä.
- **Huomio (1):** muut tapaukset.

**Kohdan tulos:** mittarien pisteiden keskiarvo pyöristettynä alaspäin. Esimerkiksi 2 + 1 → 1,5 →
huomio.

**Puuttuva tieto:** mittari jätetään pois kyseisen maan kohdalta, ja asia kirjataan. Jos kohdasta
puuttuvat kaikki mittarit, tulos on "ei tietoa".

## Rajaukset

- **Norja** on mukana vertailumaana. Sen valtion öljyrahasto tekee nettovelasta poikkeuksellisen,
  joten kuntotesti mittaa bruttolukuja.
- **Kohta 2b:** sosiaaliturvarahastojen ylijäämän vähentäminen on likiarvo, koska ylijäämä ei ole
  suhdannekorjattu.
- **Kohta 5b** kuvaa väestörakennetta, ei menoja. Tulevat ikääntymismenot riippuvat myös
  eläkejärjestelmästä ja palveluista. Suomen työeläkkeet ovat osin rahastoituja.
- **Mittarit eivät ole syy-yhteyksiä.** Kuntotesti kertoo tilan, ei sitä, miksi tila on tällainen.

## 1.12.2026: ensimmäinen laskenta ja poikkeamat

Laskettu skriptillä scripts/kuntotesti/velka.py; tulokset ovat tiedostossa
src/data/velan-kuntotesti.json.

**Poikkeamat kirjauksesta** (aineiston saatavuus, havaittu ennen tulosten tulkintaa):
- **4a:** Ruotsilta puuttuvat pääomaverot (D91REC), joten ne laskettiin nollaksi. Erä on pieni.
- **4b:** gov_10dd_acd alkaa vasta 2021, joten suuntaa (2015–2019) ei voinut laskea. Velan korko
  on AMECOn implisiittinen korko (AYIGD) sekä tasossa että suunnassa.
- **6a ja 6b:** gov_10dd_rmd ja gov_10dd_ggd alkavat 2021–2022, joten suunta on 2022 → 2024
  kirjatun 2014 → 2024 sijaan.
- **Puuttuva tieto:**
  - Norjalta puuttuvat 2a, 2b, 5a ja 6a.
  - Tanskalta puuttuu 6a.

**Tulokset** (kohdat 1–6):

| | 1. Määrä | 2. Syntytapa | 3. Käyttö | 4. Kestävyys | 5. Näkymätön | 6. Kantajat |
|---|---|---|---|---|---|---|
| Suomi | heikko | huomio | heikko | heikko | huomio | huomio |
| Ruotsi | kunnossa | huomio | kunnossa | huomio | kunnossa | huomio |
| Tanska | kunnossa | kunnossa | heikko | huomio | huomio | huomio |
| Norja | huomio | ei tietoa | kunnossa | huomio | huomio | huomio |

**Suomen mittarit:**
- **1a:** valtion velka 68,7 % BKT:sta, +13,7 %-yks. vuodesta 2014. Muiden Pohjoismaiden mediaani
  21,4 ja EU-mediaani 54,7 → heikko.
- **2a:** valtion perusjäämä −1,85 (Pohjoismaat 1,54, EU −0,90) → huomio.
- **2b:** rakenteellinen perusjäämä ilman rahastoja −1,74 (Pohjoismaat 2,05) → huomio.
- **3a:** investoinnit 4,26 (Pohjoismaat 5,07, EU 3,69) → huomio.
- **3b:** koulutusmenot +2,7 % (Pohjoismaat 3,8, EU 18,2; EU:n heikoin neljännes) → heikko.
- **4a:** korkomenot 3,78 % vero- ja maksutuloista, +2,63 vuodesta 2021 (Pohjoismaat 1,78, EU 3,69)
  → heikko.
- **4b:** r − g −2,07 (Pohjoismaat −4,00, EU −6,58), ei heikentynyt → huomio.
- **5a:** takaukset 16,99 % BKT:sta, −8,78 vuodesta 2014 (Pohjoismaat 9,88, EU 4,57) → huomio.
- **5b:** vanhushuoltosuhteen kasvu +5,8 %-yks. (Pohjoismaat 8,5) → kunnossa.
- **6a:** lyhyen velan osuus 16,3 % (Pohjoismaat 36,8) → kunnossa.
- **6b:** ulkomaisten haltijoiden osuus 56,3 %, +7,3 vuodesta 2022 (Pohjoismaat 42,9, EU 52,0)
  → heikko.
- **6c:** työikäisten määrän muutos −0,5 % (Pohjoismaat +5,3, EU −11,3) → huomio.

**Huomio tulkintaan:** EU-mediaaneissa ovat mukana myös nopeasti kasvavat uudet jäsenmaat. Tämä
nostaa esimerkiksi koulutusmenojen kasvun mediaania (3b), ja siksi myös Tanska saa kohdasta 3
tuloksen heikko.
