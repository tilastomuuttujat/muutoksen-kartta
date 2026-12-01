# Uudistuvuuden kuntotesti – säännöt

Kirjattu 1.12.2026 ennen ensimmäistä laskentaa. Tätä dokumenttia ei muokata: muutokset ja tulokset
lisätään loppuun päivättyinä merkintöinä.

## Tarkoitus

Uudistuvuus tarkoittaa lopulta osaamisen ajantasaisuutta. Testi seuraa osaamisen elinkaarta:
- tuleeko työelämään uutta osaamista
- päivittyykö jo työssä olevien osaaminen
- syntyykö uutta tietoa
- otetaanko se käyttöön
- syntyykö uusia yrityksiä ja tehtäviä
- näkyykö uudistuminen tuottavuutena.

Ketju paljastaa, missä osaaminen jumittuu. Testi kattaa Suomen, Ruotsin, Tanskan ja Norjan, ja
rakenne ja tulossäännöt ovat samat kuin kasvun ja velan kuntotesteissä. Kokonaispistettä ei
lasketa.

**Rajanveto siirtymän kuntotestiin:** uudistuvuus kysyy, pysyykö osaaminen ajan tasalla. Siirtymä
kysyy, pääsevätkö ihmiset osaamisensa kanssa uuteen työhön. Työttömien koulutus kuuluu
siirtymään.

## Kuusi kohtaa ja mittarit

Kaikki aineistot ovat Eurostatista. "Parempi" kertoo, kumpi suunta on hyvä.

| Kohta | Mittari | Aineisto | Parempi | Taso / suunta |
|---|---|---|---|---|
| **1. Uusi osaaminen** – tuleeko työelämään uutta osaamista? | 1a Korkea-asteen tutkinnon suorittaneet 25–34-vuotiaista, % | edat_lfse_03, ED5-8, Y25-34 | suurempi | ka. 2022–2024 / 2012–2014 |
| | 1b Luonnontieteiden ja tekniikan (STEM) tutkinnot tuhatta 20–29-vuotiasta kohden | educ_uoe_grad04, ED5-8 | suurempi | ka. 2022–2024 / 2013–2015 |
| **2. Osaamisen päivitys** – uudistuvatko jo työssä olevat? | 2a Koulutukseen osallistuneet 25–64-vuotiaista viimeisten 4 viikon aikana, % | trng_lfse_01, Y25-64 | suurempi | ka. 2022–2024 / 2012–2014 |
| | 2b Vähintään perustason digitaidot, % väestöstä | isoc_sk_dskl_i21, I_DSK2_BAB, kaikki | suurempi | viimeisimpien saatavilla olevien vuosien ka. (2021–), ei suuntaa |
| **3. Uuden tiedon tuottaminen** – syntyykö uutta tietoa? | 3a T&K-menot, % BKT:sta | rd_e_gerdtot, TOTAL | suurempi | ka. 2021–2023 / 2011–2013 |
| | 3b Tutkijat, % työvoimasta (kokoaikaisiksi muutettuna) | rd_p_perslf, RSE, PC_ACT_FTE | suurempi | ka. 2021–2023 / 2011–2013 |
| **4. Käyttöönotto** – otetaanko uusi tieto käyttöön? | 4a ICT-asiantuntijat, % työllisistä | isoc_sks_itspt | suurempi | ka. 2022–2024 / 2012–2014 |
| | 4b Tekoälyä käyttävät yritykset, % (vähintään 10 työllistä) | isoc_eb_ai, E_AI_TANY, GE10 | suurempi | viimeisimpien kahden vuoden ka., ei suuntaa |
| **5. Uudet rakenteet** – syntyykö uusia yrityksiä ja tehtäviä? | 5a Kasvuyritysten osuus aktiivisista yrityksistä, % | bd_hg, ENT_HGRWR_PC, B-S_X_O_S94 | suurempi | ka. 2021–2023 / 2012–2014 |
| | 5b Kasvuyritysten työllisten osuus, % | bd_hg, SAL_HGRWR_PC | suurempi | sama |
| **6. Tulos** – näkyykö uudistuminen tuottavuutena? | 6a Työn tuottavuuden kasvu tehtyä tuntia kohden, % | nama_10_lp_ulc, RLPR_HW, indeksi | suurempi | 2014 → 2024, ei suuntaa |

**Jos tasojakson vuodet puuttuvat:** käytetään viimeisimpiä kolmea saatavilla olevaa vuotta. Asia
kirjataan.

## Tulossäännöt

Säännöt ovat samat kuin velan ja kasvun kuntotesteissä:
- **Kunnossa (2):** taso on vähintään muiden Pohjoismaiden mediaanin tasolla, eikä suunta ole
  heikentynyt yli 0,5 yksikköä.
- **Heikko (0):** taso on EU-mediaania heikompi ja suunta on heikentynyt. Jos suuntaa ei ole
  määritelty: taso on EU:n heikoimmassa neljänneksessä.
- **Huomio (1):** muut tapaukset.
- **Kohdan tulos:** mittarien keskiarvo pyöristettynä alaspäin.
- **Puuttuva tieto:** mittari jätetään pois, ja asia kirjataan.

## Rajaukset

- **Osaamisen ajantasaisuutta ei voi mitata suoraan.** Mittarit kertovat, osallistutaanko
  koulutukseen ja otetaanko uutta käyttöön, mutta eivät sitä, onko osaaminen oikeanlaista. Kohta 6
  on mukana tarkistuksena.
- **Aikuiskoulutuksen mittarissa (2a) on menetelmämuutos vuonna 2021** useissa maissa. Suunta
  2012–2014 → 2022–2024 sisältää sen.
- **Digitaitojen ja tekoälyn mittarit (2b, 4b)** alkavat vasta 2021, joten niillä ei ole suuntaa.
- **EU-vertailu:** nopeasti kasvavat uudet jäsenmaat vaikuttavat EU-mediaaneihin.
- **Mittarit eivät ole syy-yhteyksiä.**

## 1.12.2026: ensimmäinen laskenta

Laskettu skriptillä scripts/kuntotesti/uudistuvuus.py; tulokset ovat tiedostossa
src/data/uudistuvuuden-kuntotesti.json.

**Poikkeamat:**
- **5a ja 5b:** kasvuyritysten taulusta (bd_hg) ei saatu perusjakson 2012–2014 arvoja, joten
  suuntaa ei voitu laskea. Tulos määräytyi tason perusteella samoin kuin mittareilla, joilla ei ole
  suuntaa.
- **2b ja 4b:** taso on viimeisimpien kahden saatavilla olevan vuoden keskiarvo (2b 2023 ja 2025,
  4b 2024–2025).

**Tulokset** (kohdat 1–6):

| | 1. Uusi osaaminen | 2. Päivitys | 3. Uusi tieto | 4. Käyttöönotto | 5. Uudet rakenteet | 6. Tulos |
|---|---|---|---|---|---|---|
| Suomi | huomio | huomio | huomio | kunnossa | huomio | huomio |
| Ruotsi | huomio | huomio | kunnossa | huomio | kunnossa | kunnossa |
| Tanska | huomio | huomio | huomio | huomio | huomio | kunnossa |
| Norja | huomio | huomio | huomio | huomio | huomio | huomio |

**Suomen mittarit:**
- **1a:** korkea-asteen tutkinto 25–34-vuotiailla 39,7 % (−0,3 vuodesta 2012–2014); Pohjoismaat
  53,6 ja EU 44,6 → huomio.
- **1b:** STEM-tutkinnot 29,4 ‰ (+6,7); Pohjoismaat 21,3 → kunnossa.
- **2a:** aikuiskoulutus 26,8 % (+2,0); Pohjoismaat 29,9 → huomio.
- **2b:** digitaidot 81,5 %; Pohjoismaat 75,5 → kunnossa.
- **3a:** T&K 3,03 % BKT:sta (−0,41); Pohjoismaat 2,90 → kunnossa.
- **3b:** tutkijat 1,66 % työvoimasta (+0,13); Pohjoismaat 1,67 → huomio.
- **4a:** ICT-asiantuntijat 7,7 % työllisistä (+1,4); Pohjoismaat 5,8 → kunnossa.
- **4b:** tekoälyä käyttävät yritykset 31,1 %; Pohjoismaat 30,1 → kunnossa.
- **5a:** kasvuyritysten osuus 12,9 %; Pohjoismaat 14,0 → huomio.
- **5b:** kasvuyritysten työllisten osuus 19,1 %; Pohjoismaat 18,5 → kunnossa.
- **6a:** tuottavuuden kasvu tuntia kohden 2014 → 2024 4,0 %; Pohjoismaat 8,9 ja EU 14,1 → huomio.

**Tulkinta:**
- Suomessa osaamisen ketju on vahva keskeltä: uutta tietoa tuotetaan, digitaidot ovat hyvät ja
  teknologia otetaan käyttöön (ICT-asiantuntijat, tekoäly).
- Ketju on heikko alusta ja lopusta:
  - nuorten aikuisten korkeakoulutus on jäänyt alle sekä Pohjoismaiden että EU:n mediaanin eikä
    ole kasvanut
  - tuottavuus kasvaa noin puolta hitaammin kuin naapureissa.
- Osaaminen ei näytä muuttuvan tuotokseksi: pöhinä ei näy luvuissa. Testi ei kerro, miksi.
