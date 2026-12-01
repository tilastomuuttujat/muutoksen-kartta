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
