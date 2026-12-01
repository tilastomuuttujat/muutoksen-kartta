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
