# Pohjoismainen raitakartta – näkymän säännöt

Kirjattu 14.12.2026. Näkymä on **kuvaileva**: se ei ole ennalta rekisteröity testi, eikä sen perusteella
anneta tukee- tai kumoaa-luokkia. **Ajoitus:** rivit, suunnat ja asteikko valittiin demoa piirrettäessä, ja
kuva oli jo nähty ennen tätä kirjausta. Säännöt kirjataan nyt, jotta niitä ei enää muuteta kuvan mukaan.
Myöhemmät muutokset lisätään loppuun päivättyinä merkintöinä.

## Tarkoitus

Yleiskuva `/pohjoismainen-peili`-sivun alkuun: millä mittareilla ja milloin Suomi on ollut verrokkejaan
paremmin tai huonommin vuosina 1870–2024. Yksityiskohdat jäävät peilin aikasarjakuvaan.

## Aineisto

`src/data/pohjoismaat-macro.json` (GMD 2026_09, docs/pohjoismaat-macro.md). Vuodet 1870–2024.

## Rivit

Arvotetut rivit (suunta sovittu, mukana osuusluvussa):

| Rivi | Sarja | Arvo | Parempi |
|---|---|---|---|
| Kasvu | `rGDP_pc` | 100 · [ln y(t) − ln y(t−10)] / 10, % vuodessa | suurempi |
| Tulotaso | `rGDP_pc_USD` | taso; ero 100 · ln(Suomi / verrokki) | suurempi |
| Työttömyys | `unemp` | % | pienempi |
| Julkinen velka | `govdebt_GDP` (pisin sarja) | % BKT:sta | pienempi |
| Julkinen rahoitusasema | `govdef_GDP` (pisin sarja, + = ylijäämä) | % BKT:sta | suurempi |
| Pitkä korko | `ltrate` | % | pienempi |

Arvottamattomat rivit (näytetään omalla väriasteikollaan: Suomi korkeampi tai matalampi; eivät ole mukana
osuusluvussa): inflaatio `infl`, investoinnit `inv_GDP`, vienti `exports_GDP`, vaihtotase `CA_GDP`,
julkiset menot `govexp_GDP` (pisin sarja). Perusteet: matala inflaatio ei ole aina parempi (deflaatio),
eivätkä korkeat investoinnit, suuri vienti tai ylijäämäinen vaihtotase ole yksiselitteisesti hyviä.

Pisimmät julkisen talouden sarjat valitaan, koska kartta kattaa 1870–2024. Peilin aikasarjakuva käyttää
julkisyhteisöjen sarjoja (`gen_*`); arvot voivat siksi poiketa hieman.

## Verrokit ja ero

- Verrokit: mikä tahansa ei-tyhjä yhdistelmä Ruotsista, Tanskasta ja Norjasta. Oletus Ruotsi ja Tanska.
- **Keskiarvotila:** ero lasketaan valittujen maiden yksinkertaiseen keskiarvoon samana vuonna. Jos yhdenkin
  valitun maan tai Suomen arvo puuttuu, ruutu jää tyhjäksi.
- **Erillistila:** jokaiselle valitulle maalle oma raita.
- Ero: Suomi − verrokki (%-yks.), tulotasolle 100 · ln(Suomi / verrokki). Arvotetuilla riveillä ero
  kerrotaan suunnalla, jolloin positiivinen = Suomi paremmin.

## Väri

- Tummuus = min(1, |ero| / q)^0,8, jossa q on rivin |ero|-arvojen 90. persentiili kaikista näytetyistä
  vertailuista (erillistilassa yhteinen asteikko kaikille valituille maille). Asteikko on rivikohtainen:
  tummuudet eivät ole vertailukelpoisia rivien välillä.
- Arvotetut rivit: sininen = parempi, oranssi = huonompi. Arvottamattomat: turkoosi = Suomi korkeampi,
  violetti = matalampi. Puuttuva = vaalea harmaa.

## Osuusluku ja otsikko

- Osuus vuonna t = niiden arvotettujen rivien osuus, joilla Suomi on paremmin, kun arvoja on vähintään
  neljällä rivillä; muuten osuutta ei lasketa.
- Jaksoluku = vuosiosuuksien keskiarvo × 6 jaksoilla 1970–1989 ja 2015–2024. Jaksot on valittu kuvan
  perusteella (ks. Ajoitus); ne kuvaavat, eivät testaa.
- Otsikko muodostetaan säännöllä: 1970–1989 osuus ≥ 0,5 → "kulki edellä", muuten "oli jäljessä";
  2015–2024 suurin osuus < 0,2 → "jäljessä lähes kaikessa", < 0,5 → "jäljessä useimmissa", muuten
  "edellä ainakin yhtä verrokkia useimmissa". Erillistilassa maat ryhmitellään ensimmäisen jakson mukaan.

## Mitä näkymä ei kerro

Syitä. Samanaikaisuutta ei esitetä syynä. Tulotason dollarimuunnokseen liittyy valuutta- ja
hintatasoepävarmuutta (docs/pohjoismaat-macro.md, Tarkistus 14.12.2026).

## Merkintä 14.12.2026: korvattu klusterinäkymällä

Peilisivun alun raitakartta korvattiin klusterinäkymällä (docs/klusterinakyma.md). Tämän dokumentin
säännöt (verrokit, keskiarvo- ja erillistila, rivikohtainen asteikko, värit, otsikon kynnykset) pätevät
klusterinäkymän yksittäisiin mittareihin. Arvotettuja mittareita on nyt 12 kuuden sijaan, ja osuudet
lasketaan niistä kaikista. Tällä säännöllä 1970–1989 osuus Ruotsia ja Tanskaa vastaan on 48 % eli alle
otsikon kynnyksen 0,5, joten otsikko on "Suomi oli Ruotsia ja Tanskaa jäljessä jo 1970–1990". Kuuden rivin
raitakartan "kulki edellä" -otsikko riippui siis rivivalinnasta.
