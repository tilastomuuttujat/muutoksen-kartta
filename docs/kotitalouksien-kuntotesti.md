# Kotitalouksien kuntotesti – säännöt

Kirjattu 1.12.2026 ennen ensimmäistä laskentaa. Tätä dokumenttia ei muokata: muutokset ja tulokset
lisätään loppuun päivättyinä merkintöinä.

## Tarkoitus

Väestö kertoo, onko tulevaisuudessa tekijöitä. Kotitaloudet kertovat, kestävätkö nykyiset
ihmiset taloudellisesti seuraavan iskun ja ylläpitävätkö ne kysyntää. Testi on velan
kuntotestin vastinpari: yksityinen talous julkisen rinnalla.

Testi kattaa Suomen, Ruotsin, Tanskan ja Norjan. Rakenne ja tulossäännöt ovat samat kuin muissa
kuntotesteissä. Kokonaispistettä ei lasketa.

## Kuusi kohtaa ja mittarit

Kaikki aineistot ovat Eurostatista. Taso on keskiarvo 2022–2024 ja suunta muutos keskiarvosta
2012–2014, ellei toisin mainita.

| Kohta | Mittari | Aineisto | Parempi | Taso / suunta |
|---|---|---|---|---|
| **1. Velka** – kuinka velkaisia kotitaloudet ovat? | 1a Velka, % käytettävissä olevista tuloista | nasa_10_ki DIR_S14_S15 | pienempi | ka. 2022–2024 / 2012–2014 |
| | 1b Maksetut korot, % käytettävissä olevista tuloista | nasa_10_nf_tr S14_S15: D41 PAID / B6G | pienempi | sama |
| **2. Puskurit** – onko pahan päivän varaa? | 2a Bruttosäästämisaste, % | nasa_10_ki SRG_S14_S15 | suurempi | sama |
| | 2b Nettorahoitusvarallisuus, % käytettävissä olevista tuloista | nasa_10_ki NFW_S14_S15 | suurempi | sama |
| **3. Asuminen** – kuinka raskasta asuminen on? | 3a Asumiskustannusrasite (asumiskulut yli 40 % tuloista), % väestöstä | ilc_lvho07a TOTAL, kaikki iät | pienempi | sama |
| | 3b Asumiskulujen osuus käytettävissä olevista tuloista, % | ilc_mded01 TOTAL | pienempi | sama |
| **4. Selviytyminen** – riittävätkö tulot arkeen? | 4a Kotitaloudet, joilla on vaikeuksia tai suuria vaikeuksia selviytyä menoista, % | ilc_mdes09 GRT + DIF, TOTAL | pienempi | sama |
| | 4b Ei pysty selviytymään yllättävästä menosta, % | ilc_mdes04 TOTAL | pienempi | sama |
| **5. Maksukyky** – pysyvätkö maksut hallinnassa? | 5a Maksuvaikeudet (asuntolaina, vuokra, laskut tai osamaksut), % | ilc_mdes05 TOTAL | pienempi | sama |
| | 5b Vakava aineellinen ja sosiaalinen puute, % väestöstä | ilc_mdsd11 TOTAL | pienempi | sama |
| **6. Kysyntä** – kantavatko kotitaloudet kysyntää? | 6a Käytettävissä olevien tulojen (oikaistu) reaalikasvu asukasta kohden, % | nasa_10_ki B7G_R_HAB_2010 | suurempi | 2014 → 2024, ei suuntaa |
| | 6b Kotitalouksien kulutuksen reaalikasvu asukasta kohden, % | nama_10_pc P31_S14_S15 CLV10_EUR_HAB | suurempi | 2014 → 2024, ei suuntaa |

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

- **Kohta 3a** on sama mittari kuin väestön kuntotestin 5b, mutta koko väestölle eikä vain
  25–29-vuotiaille.
- **Velka ja rahoitusvarallisuus (1a, 2b)** eivät sisällä asuntovarallisuutta. Velka voi olla
  suuri, vaikka asuntovarallisuutta on paljon.
- **Korkomenot (1b)** ovat kansantalouden tilinpidon korkoja, joihin sisältyy rahoituspalvelujen
  laskennallinen osuus.
- **Tulonjakotilaston mittarit (3–5)** perustuvat kyselyyn (EU-SILC). Vastaustavat ja
  maakohtaiset tulkinnat eroavat.
- **EU-vertailu:** nopeasti kasvavat uudet jäsenmaat vaikuttavat EU-mediaaneihin, erityisesti
  kohdissa 6a ja 6b.
- **Mittarit eivät ole syy-yhteyksiä.**

## 1.12.2026: ensimmäinen laskenta

Laskettu skriptillä scripts/kuntotesti/kotitalous.py; tulokset ovat tiedostossa
src/data/kotitalouksien-kuntotesti.json.

**Poikkeamat ja puuttuva tieto:**
- **Norjalta puuttuvat 1a, 1b, 2a, 2b ja 6a** (sektoritilinpidon kotitaloussarjat). Norjan kohdat 1
  ja 2 ovat siksi "ei tietoa", ja kohta 6 perustuu vain mittariin 6b.
- **Mittarille 5b** (ilc_mdsd11) ei ole perusjakson 2012–2014 arvoja yhdellekään maalle, koska
  sarja alkaa myöhemmin. Tulos määräytyi tason perusteella (EU:n heikoin neljännes).

**Havainto säännöstä (ei muutosta):**
- Suomen velka (1a) ja asumiskulujen osuus (3b) luokittuvat heikoiksi, vaikka Suomi on niissä
  parempi kuin muiden Pohjoismaiden mediaani. Syy on se, että taso on EU-mediaania heikompi ja
  suunta on heikentynyt. Sääntöä ei muuteta; tulkinnassa vertailu naapureihin kerrotaan erikseen.

**Tulokset** (kohdat 1–6):

| | 1. Velka | 2. Puskurit | 3. Asuminen | 4. Selviytyminen | 5. Maksukyky | 6. Kysyntä |
|---|---|---|---|---|---|---|
| Suomi | heikko | huomio | heikko | huomio | huomio | heikko |
| Ruotsi | heikko | kunnossa | huomio | huomio | kunnossa | heikko |
| Tanska | huomio | huomio | huomio | huomio | huomio | kunnossa |
| Norja | ei tietoa | ei tietoa | heikko | huomio | huomio | kunnossa |

**Suomen mittarit** (muiden Pohjoismaiden mediaani / EU-mediaani):
- **1a:** velka 113,2 % käytettävissä olevista tuloista (+8,6); 162,8 / 72,4 → heikko.
- **1b:** korkomenot 2,4 % tuloista (+1,5); 4,2 / 2,0 → heikko.
- **2a:** bruttosäästämisaste 11,2 % (+2,4); 15,4 / 11,3.
- **2b:** nettorahoitusvarallisuus 127,9 % tuloista (+15,9); 493,4 / 187,2.
- **3a:** asumiskustannusrasite 5,4 % (+0,6); 13,9 / 6,7.
- **3b:** asumiskulujen osuus tuloista 19,7 % (+1,7); 25,1 / 17,8 → heikko.
- **4a:** vaikeuksia selviytyä menoista 7,5 % (+0,4); 8,8 / 17,1 → kunnossa.
- **4b:** ei selviä yllättävästä menosta 25,5 % (−2,0); 21,8 / 30,1.
- **5a:** maksuvaikeuksia 9,5 % (−1,4); 7,1 / 7,4.
- **5b:** vakava aineellinen ja sosiaalinen puute 2,8 %; 2,6 / 4,6.
- **6a:** käytettävissä olevien tulojen reaalikasvu asukasta kohden 2014–2024 +10,3 %; 10,9 / 28,4 → heikko.
- **6b:** kulutuksen reaalikasvu asukasta kohden 2014–2024 +2,9 %; 9,0 / 19,5 → heikko.

**Tulkinta:**
- Suomen kotitaloudet ovat arjessa melko hyvässä kunnossa: menoista selviytyminen on Pohjoismaiden
  parasta tasoa, ja asumiskustannusrasite on pieni.
- Heikot kohdat ovat kysyntä ja velan suunta. Kulutus asukasta kohden kasvoi kymmenessä vuodessa
  vain noin 3 %, kun muissa Pohjoismaissa kasvu oli noin 9 % ja EU:ssa noin 20 %.
- Velka on naapureita pienempi, mutta se on kasvanut, ja korkomenot ovat nousseet.
- Rahoitusvarallisuuden ero naapureihin johtuu osin eläkejärjestelmästä: Suomen työeläkevarat
  kirjataan julkiselle sektorille.
- Tulot (6a) kasvoivat lähes muiden Pohjoismaiden mediaanin tahtiin, mutta kulutus (6b) ei, ja
  säästämisaste nousi. Tämä poikkeaa hypoteesin H29 havainnosta vuosilta 2007–2015, jolloin
  kulutuksen hitaus seurasi tulojen hitautta. Mittarit eivät ole täysin vertailukelpoisia: 6a
  sisältää julkiset palvelut (oikaistu tulo), 6b ei. Ero on ehdokas uudeksi Näyttöverkon
  hypoteesiksi, ei syy.
- Testi kuvaa tilaa, ei syitä.
