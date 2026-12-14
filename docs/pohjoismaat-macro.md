# Pohjoismaiden pitkät makrosarjat (Global Macro Database)

Kirjattu 14.12.2026. Tämä on aineistopoiminta, ei analyysi: tiedostossa ei ole yhtään laskettua tulosta.

## Lähde

- Global Macro Database, julkaisu 2026_09, tiedosto `GMD.csv` (paketista `GMD_2026_09_csv.zip`), sha256 `3b11e6d1ef0e74961d97eaf414a54e190805246ad6ee7750ebc91d8bca627dbf`.
- Viite: Müller, Xu, Lehbib & Chen (2025), The Global Macro Database: A New International Macroeconomic Dataset, NBER Working Paper 33714. https://www.globalmacrodata.com
- Alkuperäistä tiedostoa ei tallenneta repoon. Poiminta toistetaan komennolla `python3 scripts/pohjoismaat-macro/build.py <polku>`; skripti pysähtyy, jos tarkistussumma ei täsmää.

## Rajaukset

- **Maat:** Suomi, Ruotsi, Norja ja Tanska. Islanti jätettiin pois (käyttäjän päätös 14.12.2026).
- **Vuodet:** 1860–2024. Suomen BKT-sarjat alkavat vuodesta 1860. Julkaisussa vuodet 2026– on merkitty ennusteiksi; myös 2025 jätettiin pois, jotta mukana on vain toteutuneita vuosia. Skripti pysähtyy, jos yksikin poimittu arvo on merkitty ennusteeksi.
- **Arvot:** sellaisinaan, pyöristettynä kuuteen merkitsevään numeroon. Puuttuva havainto on `null`; mitään ei interpoloida.
- **Muuttujat:** 41 kappaletta kahdeksassa ryhmässä (tuotanto ja väestö, työ ja hinnat, kysyntäerät, ulkomaankauppa ja valuutta, asuminen, julkinen talous, korot, kriisimerkinnät). Nimellinen BKT, rahamäärät ja julkisen talouden rahasummat kansallisessa valuutassa jätettiin pois.

## Lukuohjeet

- Jokaisella muuttujalla on kenttä `vertailu`:
  - `taso`: tasoja voi verrata maiden välillä (osuudet BKT:sta, prosentit, väestö, dollarimääräinen BKT asukasta kohden).
  - `oma`: kansallinen valuutta tai maakohtainen indeksi. Vertaa vain muutosta maan omasta perusvuodesta (`indeksi`), älä tasoja.
  - `kriisi`: aineiston 0/1-merkintä.
- Kriisimerkinnät ovat aineiston omia ja merkitsevät kriisin alkuvuoden, eivät sen kestoa. Suomen pankkikriisit ovat aineistossa 1900, 1921, 1931 ja 1990; vuotta 2008 ei ole merkitty Suomelle. Valuutta- ja velkakriisimerkinnät päättyvät vuoteen 2017.
- "Pisin sarja" -muuttujat (`govexp_GDP`, `govrev_GDP`, `govtax_GDP`, `govdef_GDP`, `govdebt_GDP`) ovat aineiston omia yhdistelmäsarjoja, joiden käsite voi vaihtua ajassa (valtio → julkisyhteisöt). Käytä tarkkaa käsitettä (`gen_` tai `c`), kun vertailu sitä vaatii.
- Pitkät historialliset sarjat ovat aineiston tekijöiden yhdistämiä useista lähteistä. Varhaisten vuosien luvut ovat rekonstruktioita, ja sodan ajan arvot ovat epävarmoja.
- Aineisto on samaa julkaisua kuin Kriisilinssin, Erkaantumiskartan ja Selittämättömän käyttämä GMD. Nämä näkymät lukevat edelleen omat poimintansa; tämä tiedosto ei muuta niiden tuloksia.

## Kattavuus (Suomi)

| Muuttuja | Alkaa |
|---|---|
| Reaalinen BKT, BKT asukasta kohden, vienti, tuonti, investoinnit, vaihtotase | 1860 |
| Inflaatio, kuluttajahinnat | 1861 |
| Korot (lyhyt ja pitkä), reaalinen valuuttakurssi | 1870 |
| Julkiset menot ja tulot | 1882 |
| Verotulot | 1883 |
| Asuntojen hinnat | 1905 |
| Julkinen velka | 1914 |
| Työttömyysaste | 1920 |
| Kulutuserät (yksityinen, julkinen), keskuspankkikorko | 1950 |

## Tarkistus 14.12.2026

- **Arvot:** poiminnan kaikki 24 327 arvoa täsmäsivät saman julkaisun Stata-tiedostoon
  `GMD_2026_09.dta` (sha256 `7da344e1…b20470`) ja Turson sarjoihin `gmd.2026_09.nordic.*`.
- **Ennustemerkinnät:** näissä maissa ennusteeksi on merkitty vuodet 2026–. Vuodelta 2025 on
  merkitty vain Norjan velkasarjat (`gen_govdebt`, `govdebt`), joten vuoden 2025 rajaus on
  perusteltu.
- **Dollarimääräinen BKT asukasta kohden** (`rGDP_pc_USD`, "taso") on muunnettu vuoden 2015
  markkinavaluuttakursseilla, ei ostovoimakorjattu. Maiden välinen tasoero riippuu siksi vuoden
  2015 kursseista. Kasvuvertailuun se ei vaikuta.
- **Norja:** öljytulot nostavat vuodesta 1975 alkaen Norjan rahoitusjäämää, vaihtotasetta ja
  vientiä. `eroVerrokkeihin` laskee keskiarvon kolmesta verrokista, joten näillä muuttujilla ero
  kannattaa näyttää myös ilman Norjaa.
- **Työttömyysaste:** historialliset sarjat on koottu eri lähteistä, ja määritelmät vaihtelevat
  ajassa ja maiden välillä. Pitkän ajan tasovertailu maiden välillä on siksi suuntaa antava.
