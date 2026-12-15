# Poikkeamakäyrät: Suomen ero verrokkeihin samalla asteikolla

Kirjattu 14.12.2026, ennen kuin sivun näkymä rakennettiin. Säännöt ovat samat kuin demossa (artefakti "Poikkeamakartta", versio 2), jonka käyttäjä näki ennen tätä kirjausta. Muutokset lisätään loppuun päivättyinä merkintöinä.

Näkymä korvaa klusterikartan tapahtumakaistan kortin ja sanasääntöihin perustuvan kytkennän (docs/tapahtumakaista.md, merkintä 14.12.2026). Lukijalle näytetään havainnot rinnakkain, ja tulkinta jää lukijalle:

- käyrät
- poikkeamat
- lähellä olevat tapahtumat
- kuinka tavallista tapahtumien läheisyys on

## Asteikko

- **Mittarin ero.** Mittarin ero verrokkiin lasketaan kuten klusterikartassa (docs/klusterinakyma.md). Muunnos on taso, log tai kasvu10. Suunta käännetään, jos pienempi on parempi.
- **Yhteinen jakaja.** Ero jaetaan mittarin yhteisellä asteikolla q. Se on suunnattujen erojen 90. persentiili, joka lasketaan erikseen Ruotsiin, Tanskaan ja Norjaan verrattuna, kaikilta vuosilta yhdessä. Tulos rajataan välille −1…1. Sama q on käytössä kaikissa verrokkivalinnoissa, joten käyrät pysyvät samalla asteikolla verrokkia vaihdettaessa.
- **Kokonaiskäyrä.** Kaikkien 12 arvotetun mittarin keskiarvo. Vuosi lasketaan, jos vähintään puolet (6) on havaittu.
- **Klusterikäyrä.** Klusterin arvotettujen mittarien keskiarvo. Jos klusterissa ei ole arvotettuja mittareita (kysyntä, ulkoinen tasapaino, tulonjako), käytetään kaikkia mittareita, ja ylöspäin tarkoittaa silloin vain "Suomessa korkeampi". Vuosi lasketaan, jos vähintään puolet mittareista (pyöristettynä ylöspäin) on havaittu.
- **Verrokit.** Ruotsi + Tanska tai kaikki kolme keskiarvona, tai jokainen erikseen omana viivanaan.

## Poikkeama

- **Muutos.** Jokaiselle vuodelle t lasketaan Δ = ka(t+1…t+5) − ka(t−5…t−1). Kumpaankin ikkunaan tarvitaan vähintään 3 havaittua vuotta.
- **Kynnys.** Vuosi on poikkeava, jos |Δ| on suurempi kuin saman käyrän (sama klusteri ja sama verrokki) kaikkien |Δ|:iden 90. persentiili (lajitellusta listasta indeksi ⌊0,9·n⌋).
- **Jakso.** Peräkkäiset samansuuntaiset poikkeavat vuodet yhdistetään jaksoksi. Jakson huippu on vuosi, jonka |Δ| on suurin. Harvinaisuus on niiden vuosien osuus, joiden |Δ| on huipun |Δ|:tä pienempi.
- **Kuvassa** jakso merkitään palloksi huippuvuoden kohdalle käyrälle. Pallon koko kasvaa harvinaisuuden mukana.

## Tapahtumat ja vertailukohta

- **Aineisto.** Tapahtumat ovat samat kuin tapahtumakaistassa: 66 lakia, 6 päätöstä tai sokkia ja 77 hallitusta (docs/tapahtumakaista.md, valintasäännöt pysyvät). Niitä ei kytketä käyriin.
- **Valittu vuosi y.** Näytetään kaikki tapahtumat väliltä y ± 5 etäisyyksineen sekä poikkeamajaksot, joiden huippu osuu samalle välille.
- **Vertailukohta.** Keskimääräinen tapahtumien määrä ±5 vuoden sisällä kaikille vuosille väliltä y ± 20 (rajattuna 1870–2024). Se näytetään aina tapahtumalistan vieressä.

## Otsikko

- **Jos kokonaiskäyrä on viimeisenä vuonna (2024) negatiivinen:** "Suomi on nyt kauempana {verrokit} kuin kertaakaan sitten vuoden X". Tässä X on viimeisin aiempi vuosi, jolloin kokonaiskäyrä oli yhtä alhaalla tai alempana.
- **Muuten:** "Suomi on nyt {verrokit} edellä".
- **Kuhunkin erikseen -tila:** otsikko lasketaan Ruotsi + Tanska -keskiarvosta.

## Merkintä 15.12.2026: täydennys 2

- **Kokonaiskäyrä:** siihen kuuluu nyt 13 arvotettua mittaria, kun lapsikuolleisuus tuli mukaan (docs/klusterinakyma.md, muutos 15.12.2026). Lisäksi on uusi klusterikäyrä "Ympäristö ja energia", jota ei arvoteta.
- **Otsikko** (säännöt ennallaan) muuttui näin:

| Verrokki | Ennen | Nyt |
| --- | --- | --- |
| Ruotsi + Tanska | "sitten vuoden 1923" | "sitten vuoden 1948" |
| Ruotsi | 1948 | 2018 |
| Kaikki kolme | 1920 | 1948 |

Tanska (1923) ja Norja (2023) pysyivät ennallaan.

## Merkintä 15.12.2026: täydennys 3 (kirjattu ennen koontia)

- **Pankkikriisit tapahtumakaistaksi.** JST:n `crisisJST`-alkuvuodet tulevat neljänneksi kaistaksi "Pankkikriisit". Kaistalla on oma rivi kullekin maalle (Suomi, Ruotsi, Tanska, Norja).
  - Kriisit näkyvät valitun vuoden ±5 v tapahtumaluettelossa samoin kuin lait ja päätökset, ja maa mainitaan.
  - Niitä ei kytketä käyriin.
  - Vertailukohta (tavallisesti) lasketaan kaikista tapahtumista, kriisit mukaan lukien. Näin se on sama joukko kuin luettelossa.
  - Muiden maiden kriisit ovat mukana, koska käyrät kuvaavat eroa juuri näihin maihin. Esimerkiksi Ruotsin kriisi voi siirtää käyrää yhtä hyvin kuin Suomen oma.
- **Pitkä hedelmällisyyssarja** muuttaa väestö-klusterin käyrää ennen vuotta 1950. Kokonaiskäyrä ei muutu, koska `tfr` ei ole arvotettu.

### Tulos 15.12.2026: täydennys 3

Tarkistettu datasta:

- **Kokonaiskäyrä ja otsikko ovat ennallaan.** Ruotsi+Tanska ja kaikki verrokit: 1948.
- **Väestö-klusterin käyrä ei muuttunut.** Ennakkokirjaus oletti, että pitkä hedelmällisyyssarja muuttaisi sitä, mutta se oli virhe. Klusterissa on arvotettuja mittareita (elinaika, lapsikuolleisuus), joten käyrä lasketaan vain niistä, eikä `tfr` vaikuta siihen.
- **Pankkikriisejä on 21.** Vertailukohta kasvaa niiden myötä, esimerkiksi:

| Vuosi | Ennen | Nyt |
| --- | --- | --- |
| 1931 | 4,1 | 6,1 |
| 1991 | 6,0 | 7,6 |
| 2008 | 6,3 | 7,7 |
