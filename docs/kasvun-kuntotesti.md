# Kasvun kuntotesti – säännöt

Kirjattu 1.12.2026 ennen ensimmäistä laskentaa. Tätä dokumenttia ei muokata: muutokset ja tulokset
lisätään loppuun päivättyinä merkintöinä.

## Tarkoitus

BKT:n kasvu on yksi luku. Kasvun kuntotesti kysyy, onko kasvu yhteiskunnalle hyödyllistä: pääsevätkö
ihmiset mukaan, kulkeeko kasvu kotitalouksiin, jääkö arvo maahan, kantaako kasvu itsensä, nojaako
se moneen ja säilyykö sen perusta.

Testi kattaa Suomen, Ruotsin, Tanskan ja Norjan, ja jokainen kohta saa tuloksen **kunnossa**,
**huomio** tai **heikko**. Rakenne ja tulossäännöt ovat samat kuin velan kuntotestissä
(docs/velan-kuntotesti.md). Kokonaispistettä ei lasketa.

## Kuusi kohtaa ja mittarit

Kaikki aineistot ovat Eurostatista, ellei toisin mainita.

- **Taso** on keskiarvo 2022–2024, ellei toisin mainita.
- **Suunta** on tason muutos keskiarvosta 2012–2014, ellei toisin mainita.
- "Parempi" kertoo, kumpi suunta on hyvä.

| Kohta | Mittari | Aineisto | Parempi | Taso / suunta |
|---|---|---|---|---|
| **1. Työ** – pääsevätkö ihmiset mukaan? | 1a Työttömistä seuraavalla neljänneksellä töissä, % | lfsi_long_q UNE_EMP, PC_UNE, NSA | suurempi | ka. 2022–2024 / 2012–2014 |
| | 1b Pitkäaikaistyöttömien osuus työttömistä, % | une_ltu_a, LTU, PC_UNE, 15–74 | pienempi | sama |
| | 1c Työllisyysaste 20–64, % | lfsi_emp_a, EMP_LFS, PC_POP | suurempi | sama |
| **2. Tulot** – kulkeeko kasvu kotitalouksiin? | 2a Mediaanitulon reaalikasvu miinus BKT:n reaalikasvu asukasta kohden, %-yks. | ilc_di03 MED_EI NAC (HICP-deflatoitu), nama_10_pc CLV10_EUR_HAB | suurempi | 2013–2014 → 2023–2024, ei suuntaa |
| | 2b Pienituloisimman kymmenyksen ylärajan reaalikasvu miinus mediaanin reaalikasvu, %-yks. | ilc_di01 D1 TC NAC, ilc_di03 | suurempi | 2013–2014 → 2023–2024, ei suuntaa |
| **3. Jääminen** – jääkö arvo maahan? | 3a Nettotulot ulkomailta (ensitulo), % BKT:sta | bop_c6_a IN1 BAL | suurempi | ka. 2022–2024 / 2012–2014 |
| | 3b Palkansaajakorvaukset, % BKT:sta | nama_10_gdp D1 / B1GQ, CP_MNAC | suurempi | sama |
| **4. Kestävyys** – kantaako kasvu itsensä? | 4a Rakenteellinen perusjäämä ilman sosiaaliturvarahastojen ylijäämää, % | AMECO UBLGBPS − gov_10a_main S1314 B9 | suurempi | sama |
| | 4b Työttömistä seuraavalla neljänneksellä työvoiman ulkopuolella, % | lfsi_long_q UNE_INAC, PC_UNE | pienempi | sama |
| **5. Leveys** – nojaako kasvu moneen? | 5a Suurimman toimialan osuus arvonlisän kasvusta, % | nama_10_a64 B1G CLV15_MEUR, toimialat A*64 | pienempi | 2014 → 2024, ei suuntaa |
| | 5b Toimialoja, joiden kasvu kattaa 80 % kasvusta, kpl | sama | suurempi | 2014 → 2024, ei suuntaa |
| **6. Luonto** – säilyykö perusta? | 6a Kasvihuonepäästöjen muutos ilman maankäyttösektoria, % | env_air_gge GHG TOTX4_MEMO | pienempi | 2013 → 2023, ei suuntaa |
| | 6b Maankäyttösektorin nettonielu, % päästöistä | env_air_gge CRF4 / TOTX4_MEMO (nielu = −CRF4) | suurempi | 2023 / 2013 → 2023 |

**Kohtien 5a ja 5b laskenta:**
- Toimialan kontribuutio on (arvonlisä 2024 − arvonlisä 2014). Osuudet lasketaan positiivisten
  kontribuutioiden summasta.
- 5a on suurimman positiivisen kontribuution osuus.
- 5b on pienin määrä toimialoja, joiden positiiviset kontribuutiot yhdessä ylittävät 80 %.
- Ketjutettujen volyymien summautumattomuus jätetään huomiotta.

## Tulossäännöt

Säännöt ovat samat kuin velan kuntotestissä:
- **Kunnossa (2):** taso on vähintään muiden Pohjoismaiden mediaanin tasolla, eikä suunta ole
  heikentynyt yli 0,5 yksikköä.
- **Heikko (0):** taso on EU-mediaania heikompi ja suunta on heikentynyt. Jos suuntaa ei ole
  määritelty: taso on EU:n heikoimmassa neljänneksessä.
- **Huomio (1):** muut tapaukset.
- **Kohdan tulos:** mittarien keskiarvo pyöristettynä alaspäin.
- **Puuttuva tieto:** mittari jätetään pois, ja asia kirjataan.

## Rajaukset

- **Kohta 4a on sama mittari kuin velan kuntotestin 2b.** Se kuuluu molempiin, koska alijäämä on
  sekä velan syntytapa että merkki siitä, ettei kasvu rahoita menoja.
- **Kohdat 2a ja 2b** perustuvat tulonjakotilastoon (EU-SILC), jonka tulovuosi on edeltävä vuosi.
- **Kohta 6b:** maankäyttösektorin nielu vaihtelee hakkuiden ja inventointimenetelmien mukaan.
- **EU-vertailu:** nopeasti kasvavat uudet jäsenmaat vaikuttavat EU-mediaaneihin.
- **Mittarit eivät ole syy-yhteyksiä.**

## 1.12.2026: ensimmäinen laskenta

Laskettu skriptillä scripts/kuntotesti/kasvu.py; tulokset ovat tiedostossa
src/data/kasvun-kuntotesti.json.

**Poikkeamat ja lisäykset:**
- Norjalta puuttuu 4a (AMECOn rakenteellinen perusjäämä tai sosiaaliturvarahastojen jäämä).
- Lisätty taustatieto, joka ei vaikuta tuloksiin: reaali-BKT asukasta kohden 2014 → 2024. Testi
  mittaa kasvun laatua, ei määrää, ja ilman taustatietoa tulos voisi antaa väärän kuvan.

**Tulokset** (kohdat 1–6):

| | 1. Työ | 2. Tulot | 3. Jääminen | 4. Kestävyys | 5. Leveys | 6. Luonto | BKT/as. 2014 → 2024 |
|---|---|---|---|---|---|---|---|
| Suomi | huomio | kunnossa | huomio | huomio | kunnossa | huomio | +6,6 % |
| Ruotsi | huomio | huomio | huomio | huomio | kunnossa | huomio | +10,0 % |
| Tanska | huomio | huomio | huomio | kunnossa | heikko | huomio | +17,1 % |
| Norja | kunnossa | heikko | heikko | huomio | heikko | huomio | +9,2 % |

**Suomen mittarit:**
- **1a:** työttömistä töihin neljänneksessä 30,1 % (2012–2014 → +5,1); Pohjoismaat 37,1 → huomio.
- **1b:** pitkäaikaistyöttömiä 22,0 % (−4,5); Pohjoismaat 15,9 → huomio.
- **1c:** työllisyysaste 77,9 % (+5,3); Pohjoismaat 80,4 → huomio.
- **2a:** mediaanitulo miinus BKT −6,4 %-yks.; Pohjoismaat −11,1 → kunnossa.
- **2b:** pienituloisimmat miinus mediaani +0,4; Pohjoismaat −1,8 → kunnossa.
- **3a:** nettotulot ulkomailta 0,4 % BKT:sta; Pohjoismaat 2,7 → huomio.
- **3b:** palkansaajakorvaukset 48,2 % (−1,5); Pohjoismaat 47,6 → huomio.
- **4a:** rakenteellinen perusjäämä ilman rahastoja −1,3; Pohjoismaat 3,3 → huomio.
- **4b:** työttömistä työvoiman ulkopuolelle 21,8 % (−5,3); Pohjoismaat 20,3 → huomio.
- **5a:** suurimman toimialan osuus kasvusta 18,8 %; Pohjoismaat 29,5 → kunnossa.
- **5b:** 14 toimialaa kattaa 80 %; Pohjoismaat 12 → kunnossa.
- **6a:** päästöt ilman maankäyttöä −34,5 %; Pohjoismaat −19,9 → kunnossa.
- **6b:** maankäyttösektorin nettonielu −16,6 % päästöistä, eli sektori on päästölähde (−56,6
  vuodesta 2013); Pohjoismaat 26,5 → heikko.

**Tulkinta:**
- Suomen kasvu on laadultaan kohtalainen: laaja, tasaisesti jaettu ja päästöjä vähentävä. Se on
  kuitenkin heikko työllistämään, ja metsien nielu on romahtanut.
- Tanskan kasvu on määrältään suurin mutta kapein (lääketeollisuus).
- Norjan kasvu nojaa harvaan alaan.
- Suomen ongelma ei ole kasvun laatu vaan sen määrä (+6,6 % vs. Tanska +17,1 %).
