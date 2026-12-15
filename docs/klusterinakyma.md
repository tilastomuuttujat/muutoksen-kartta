# Klusterinäkymä – säännöt

Kirjattu 14.12.2026 ennen kuin klustereiden yhdistelmälukuja on laskettu tai katsottu. Yksittäisiä mittareita
on nähty aiemmin (raitakartta, docs/raitakartta.md; täydennysaineiston tarkistukset,
docs/pohjoismaat-taydennys.md). Näkymä on **kuvaileva**: se ei anna tukee- tai kumoaa-luokkia eikä esitä
syitä. Myöhemmät muutokset lisätään loppuun päivättyinä merkintöinä.

Klusterinäkymä korvaa `/pohjoismainen-peili`-sivun alun raitakartan. Raitakartan säännöt (verrokit,
keskiarvo- ja erillistila, rivikohtainen 90. persentiilin asteikko, värit) pätevät yksittäisiin mittareihin
sellaisinaan; tämä dokumentti lisää klusterit, uudet mittarit ja yhdistämissäännön.

## Aineisto

- `src/data/pohjoismaat-macro.json` (GMD 2026_09) ja `src/data/pohjoismaat-taydennys.json`. Vuodet 1870–2024.
- Verrokit: mikä tahansa ei-tyhjä yhdistelmä Ruotsista, Tanskasta ja Norjasta, oletuksena Ruotsi ja Tanska.

## Muunnokset

- **taso:** Suomi − verrokki (%-yks. tai yksikköä).
- **log:** 100 · ln(Suomi / verrokki). Käytetään dollari- ja PPP-tasoille.
- **kasvu10:** 100 · [ln x(t) − ln x(t−10)] / 10, % vuodessa; sitten Suomi − verrokki. Käytetään sarjoille,
  joiden tasoja ei voi verrata maiden välillä (`vertailu: oma`).

## Klusterit ja mittarit

Suunta: + = suurempi on parempi, − = pienempi on parempi, 0 = ei arvoteta.

| Klusteri | Mittari | Sarja | Muunnos | Suunta |
|---|---|---|---|---|
| Kasvu ja elintaso | Kasvu | GMD `rGDP_pc` | kasvu10 | + |
| | Tulotaso | GMD `rGDP_pc_USD` | log | + |
| | Väestönkasvu | GMD `pop` | kasvu10 | 0 |
| Tuottavuus ja osaaminen | Tuntituottavuus | `ltp_lp` | log | + |
| | Kokonaistuottavuuden kasvu | `ltp_tfp` | kasvu10 | + |
| | Inhimillinen pääoma | `pwt_hc` | taso | + |
| Työ | Työttömyys | GMD `unemp` | taso | − |
| | Työllisten osuus väestöstä | `pwt_emp_pop` | taso | + |
| | Reaalipalkkojen kasvu | `jst_rpalkka` | kasvu10 | + |
| | Vuosityötunnit per työllinen | `pwt_avh` | taso | 0 |
| | Työtunnit asukasta kohden | `ltp_h_pc` | taso | 0 |
| Investoinnit ja kysyntä | Investoinnit | GMD `inv_GDP` | taso | 0 |
| | Yksityinen kulutus | GMD `hcons_GDP` | taso | 0 |
| | Julkinen kulutus | GMD `gcons_GDP` | taso | 0 |
| Ulkoinen tasapaino | Vienti | GMD `exports_GDP` | taso | 0 |
| | Tuonti | GMD `imports_GDP` | taso | 0 |
| | Vaihtotase | GMD `CA_GDP` | taso | 0 |
| | Reaalinen valuuttakurssi, muutos | GMD `REER` | kasvu10 | 0 |
| Julkinen talous | Julkinen velka | GMD `govdebt_GDP` | taso | − |
| | Julkinen rahoitusasema | GMD `govdef_GDP` | taso | + |
| | Julkiset menot | GMD `govexp_GDP` | taso | 0 |
| | Julkiset tulot | GMD `govrev_GDP` | taso | 0 |
| | Verotulot | GMD `govtax_GDP` | taso | 0 |
| Rahoitus, korot ja hinnat | Pitkä korko | GMD `ltrate` | taso | − |
| | Lyhyt korko | GMD `strate` | taso | 0 |
| | Inflaatio | GMD `infl` | taso | 0 |
| | Asuntojen reaalihintojen kasvu | GMD `rHPI` | kasvu10 | 0 |
| | Yksityinen luotto | `jst_luotto` | taso | 0 |
| | Kotitalouksien luotto | `jst_kotit` | taso | 0 |
| | Lainat / talletukset | `jst_ltd` | taso | 0 |
| Tulonjako | Ylimmän 10 %:n tulo-osuus | `wid_top10` | taso | 0 |
| | Ylimmän 1 %:n tulo-osuus | `wid_top1` | taso | 0 |
| | Alimman 50 %:n tulo-osuus | `wid_bot50` | taso | 0 |
| | Ylimmän 10 %:n varallisuusosuus | `wid_w10` | taso | 0 |
| | Työn tulo-osuus | `pwt_labsh` | taso | 0 |
| Väestö ja terveys | Elinajanodote | `elinaika` | taso | + |
| | Kokonaishedelmällisyys | `tfr` | taso | 0 |
| | 65 vuotta täyttäneiden osuus | `ika65` | taso | 0 |
| | Nettomuutto | `nettomuutto` | taso | 0 |

Perusteet arvottamattomille: kulutus-, vienti-, investointi-, luotto- ja julkisen talouden osuudet sekä
inflaatio, lyhyt korko ja asuntohinnat eivät ole yksiselitteisesti hyviä tai huonoja. Tulonjakoa ei arvoteta,
koska toivottava tulonjako on arvokysymys. Työtunnit eivät ole hyvinvoinnin mitta. Syntyvyys, ikärakenne ja
muutto kuvaavat rakennetta, eivät suoritusta. Raitakartan kuudesta arvotetusta rivistä kaikki säilyvät
arvotettuina; tuntituottavuus, kokonaistuottavuuden kasvu, inhimillinen pääoma, työllisten osuus,
reaalipalkkojen kasvu ja elinajanodote lisätään arvotettuina (yhteensä 12).

## Klusteririvi

Käyttäjä voi valita klusterin mittarit valintaruuduilla; oletuksena kaikki ovat valittuina.

- **Arvotettuja valittuna ≥ 1:** klusterin arvo vuonna t on niiden valittujen arvotettujen mittarien osuus,
  joilla Suomi on paremmin, kun havainto on vähintään puolella valituista arvotetuista mittareista (pyöristys
  ylöspäin). Väri: osuus 1 = täysi sininen, 0 = täysi oranssi, 0,5 = taustaväri; tummuus |2 · osuus − 1|^0,8.
- **Ei arvotettuja valittuna:** klusterin arvo on valittujen mittarien suunnattujen erojen keskiarvo, kun
  kukin ero on ensin jaettu rivin asteikolla q ja rajattu välille [−1, 1]; havainto vaaditaan vähintään
  puolelta valituista. Väri: arvottamaton paletti (Suomi korkeampi / matalampi).
- **Muokattu:** jos valinta poikkeaa oletuksesta, rivissä lukee "muokattu" ja sen alla näkyy ohut raita
  oletuskoostumuksella. Palautus yhdellä painalluksella.

## Osuusviiva ja otsikko

- Vuoden osuus = kaikkien valittujen arvotettujen mittarien osuus, joilla Suomi on paremmin, kun havainto on
  vähintään neljällä mittarilla.
- Jaksoluvut ja otsikko lasketaan kuten raitakartassa (jaksot 1970–1989 ja 2015–2024, samat kynnykset 0,5 ja
  0,2), mutta kaikista valituista arvotetuista mittareista. Jaksoluku esitetään osuutena (%), koska
  mittarien määrä vaihtelee vuosittain.

## Mitä näkymä ei kerro

Syitä. Klusterin väri on kuvaileva yhteenveto valituista mittareista; kun valintaa muutetaan, se näytetään.
Lähteiden rajoitukset ovat docs/pohjoismaat-macro.md:ssä ja docs/pohjoismaat-taydennys.md:ssä (JST-luotot
CC BY-NC-SA 4.0, WID vasta 1980, PWT 2023 asti).

## Muutos 14.12.2026 (kuvan nähtyä, ennen julkaisua)

- **Tummuus painotetaan arvotettujen havaintojen määrällä.** Klusteririvin tummuus on nyt
  |2 · osuus − 1|^0,8 · min(1, n / 3), jossa n on niiden arvotettujen mittarien määrä, joilla on havainto.
  Peruste: kuvassa klusterit, joissa on vain yksi arvotettu mittari (rahoitus, korot ja hinnat: pitkä korko;
  väestö ja terveys: elinajanodote), näkyivät aina täysin värein, koska osuus voi olla vain 0 tai 1. Ne
  näyttivät vahvemmilta kuin usean mittarin klusterit, vaikka niiden takana on vähemmän tietoa. Osuus,
  osuusviiva, jaksoluvut ja otsikko eivät muutu.
- **Puuttuva havainto viivoitetaan,** jotta se erottuu osuudesta 0,5 (taustaväri).

## Muutos 15.12.2026: täydennys 2 (kirjattu ennen aineiston koontia)

Uudet sarjat on kuvattu tiedostossa docs/pohjoismaat-taydennys.md (täydennys 15.12.2026). Klusterit muuttuvat näin:

- **Väestö ja terveys:**
  - Elinajanodote (`elinaika`) luetaan pitkästä sarjasta `gm_elinaika` (1870–). Eurostatin sarja jää vain ristiintarkistukseen. Suunta ja muunnos pysyvät ennallaan (+1, taso).
  - Lisätään alle 5-vuotiaiden kuolleisuus (`lapsikuol`, `gm_lapsikuol`): suunta −1, muunnos log, koska tasot vaihtelevat yli kaksi kertaluokkaa. Arvotettuja mittareita on nyt 13.
- **Rahoitus, korot ja hinnat:** lisätään asuntojen reaalihinnan kasvu (`asuntohinta`, `jst_asuntohinta`): kasvu10, ei arvoteta. Indeksin tasoa ei voi verrata maiden välillä, koska perusvuosi on mielivaltainen.
- **Työ:** lisätään järjestäytymisaste (`tud`, `oecd_tud`): taso, ei arvoteta.
- **Uusi klusteri "Ympäristö ja energia" (`ymparisto`):** hiilidioksidipäästöt asukasta kohden (`co2`) ja primäärienergian kulutus asukasta kohden (`energia`), molemmat taso. Kumpaakaan ei arvoteta, koska pienempi ei ole yksiselitteisesti parempi koko jaksolla (teollistuminen ja lämmitys).

Säännöt (osuus, otsikko ja kynnykset) eivät muutu. Lisätty arvotettu mittari voi muuttaa otsikkoa ja jaksolukuja. Jos ne muuttuvat, uusi otsikko kirjataan tähän ennen julkaisua eikä sääntöjä säädetä.

**Korjaus 15.12.2026 (ennen klusterikartan laskentaa):** asuntojen reaalihinnan kasvua ei lisätä. Rahoitusklusterissa on jo GMD:n vastaava sarja (`asunto`, korrelaatio JST:n kanssa 0,984), ks. docs/pohjoismaat-taydennys.md.

**Tulos 15.12.2026 (täydennys 2 laskettu, säännöt ennallaan):**

- Mittareita on 43, niistä arvotettuja 13. Klustereita on 10.
- Osuus "Suomi paremmin" (oletusvalinta) 1970–1989 → 2015–2024, ennen täydennystä → nyt:

| Verrokki | Ennen täydennystä | Nyt |
| --- | --- | --- |
| Ruotsi + Tanska | 48 % → 5 % | 47 % → 13 % |
| Ruotsi | 41 % → 16 % | 39 % → 22 % |
| Tanska | 55 % → 8 % | 55 % → 16 % |
| Norja | 40 % → 11 % | 43 % → 16 % |

- Otsikko pysyy ennallaan, paitsi Ruotsi-verrokilla: "Nyt se on jäljessä useimmissa" (aiemmin "lähes kaikessa"), koska 2015–2024 ylittää nyt kynnyksen 0,2. Syy on lapsikuolleisuus, joka on Suomessa verrokkeja pienempi.

## Muutos 15.12.2026: täydennys 3 (kirjattu ennen aineiston koontia)

- Väestö ja terveys -klusterin `tfr` vaihtaa lähteekseen `gm_tfr` (1870–), jos ristiintarkistus menee läpi (docs/pohjoismaat-taydennys.md, Täydennys 3).
  - Arvotus säilyy ennallaan (0): hedelmällisyys ei ole parempi korkeampana eikä matalampana.
  - Arvotettujen mittarien määrä ei siis muutu, eikä otsikon pitäisi muuttua. Tämä tarkistetaan.
- Koulutusindeksiä ja patentteja ei lisätä. Perusteet ovat täydennyksen merkinnässä.

### Tulos 15.12.2026: täydennys 3

- `tfr` kattaa nyt vuodet 1870–2024 (aiemmin 1950–, osa vuosista puuttui).
- Arvotettuja mittareita on edelleen 13, ja otsikko on ennallaan. Tarkistettu datasta.
