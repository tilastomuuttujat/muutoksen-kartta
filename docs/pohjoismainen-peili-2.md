# Pohjoismainen peili 2 – säännöt

Kirjattu 15.12.2026 ennen kuin yhtään tämän näkymän lukua (ulkona-osuudet, jaksot, ryhmät) on laskettu tai
katsottu. Näkymä on **tutkiva ja kuvaileva**: se ei anna tukee- tai kumoaa-luokkia, ei arvota suuntaa eikä
esitä syitä. Myöhemmät muutokset ja tulokset lisätään loppuun päivättyinä; vanhaa tekstiä ei muokata.

Sivu `/pohjoismainen-peili-2` on oma kokeilusivunsa. `/pohjoismainen-peili` ja sen aineistot säilyvät ennallaan.

## Aineisto

- Käyttäjän työkirja `pohjoismaiden-sarjat-1850-2024-laajennettu-karsittu.xlsx` (sha256 lukittu
  skriptissä): 153 sarjaa, Suomi, Ruotsi, Tanska ja Norja, 1850–2024. Työkirjaa ei tallenneta repoon.
- `scripts/peili2/build.py` → `src/data/peili2.json`. Arvot kuuteen merkitsevään numeroon; tyhjä solu on
  puuttuva havainto. Mitään ei interpoloida eikä ennusteta.
- Teema tulee työkirjan Täydennykset-välilehdeltä; ensimmäisille 55 sarjalle se on kirjattu skriptiin.

## Muunnos (kiinteä sarjakohtaisesti, lista skriptissä)

- **taso**: osuudet, asteet, prosentit, vuodet ja väkilukuun suhteutetut luvut verrataan sellaisinaan.
- **log**: maiden välillä vertailukelpoiset positiiviset tasot (dollarit, kWh, tonnit, tunnit) verrataan
  suhteena: 100 · ln(arvo).
- **kasvu10**: sarjat, joiden tasoa ei voi verrata maiden välillä (kansallinen valuutta, indeksit,
  lukumäärät): 100 · [ln x(t) − ln x(t−10)] / 10, % vuodessa.

## Vertailu

- Verrokit: Ruotsi ja Tanska (oletus) tai Ruotsi, Tanska ja Norja. Vain vuodet, joilta Suomella ja
  kaikilla valituilla verrokeilla on havainto.
- **Vaihteluväli** = verrokkien pienin ja suurin muunnettu arvo. Suomi on **ulkona**, kun se on välin ylä- tai
  alapuolella. **Ero** = Suomi − verrokkien keskiarvo.
- Värin voimakkuus: ero jaettuna rivin omien itseisarvoisten erojen 90. persentiilillä, rajattuna välille −1…1.
  Värit ovat arvottamattomat: sininen = Suomi ylempänä, oranssi = alempana.
- **Pitkä jakso** = vähintään 10 peräkkäistä kalenterivuotta ulkona samalla puolella. **Ero juuri nyt** =
  pitkä jakso, joka ulottuu sarjan viimeiseen yhteiseen vuoteen, ja tuo vuosi on 2020 tai myöhempi.
  Harvoin havaituille sarjoille (ei peräkkäisiä vuosia) jaksoja ei muodostu.

## Perustaso (aina näkyvissä ulkona-osuuden rinnalla)

- Jos maat olisivat keskenään vaihdettavissa, yksi kolmesta olisi kahden muun välin ulkopuolella 2/3
  ajasta ja yksi neljästä kolmen muun välin ulkopuolella 1/2 ajasta. Ulkona oleminen ei siis yksin ole poikkeama.
- Sama laskenta tehdään Ruotsille ja Tanskalle (ja Norjalle, kun se on mukana) niin, että kukin on vuorollaan
  tarkasteltava maa ja muut verrokkeja. Suomen osuus ja pitkien jaksojen määrä näytetään näiden rinnalla.

## Laskennasta pois jäävät

- **Rinnakkaiset sarjat** (toisen sarjan osa tai lähes kopio työkirjan Päällekkäisyys-sarakkeen mukaan):
  CPI, deflator, HPI, cgovexp_GDP, cgovrev_GDP, cgovtax_GDP, cgovdef_GDP, cgovdebt_GDP, jst_asuntol. Ne
  näkyvät kartassa merkittyinä, mutta eivät ole mukana osuuksissa, jaksolaskuissa eivätkä ryhmissä.
- Sarja, jolla on alle 15 yhteistä vuotta (Suomi, Ruotsi, Tanska), jää pois ja lasketaan sivulla.

## Ryhmittely (klusterointi)

- Jokaiselle sarjalle lasketaan skaalattu ero (−1…1) vuosittain. Kahden sarjan samankaltaisuus on näiden
  käyrien Pearsonin korrelaatio yhteisiltä vuosilta (vähintään 15 vuotta, muuten ei samankaltaisuutta).
- Etäisyys = 1 − |r|: peilikuvana liikkuvat sarjat (esim. työttömyys ja työllisyys) kuuluvat samaan ryhmään,
  ja käänteinen jäsen merkitään.
- Keskiarvolinkitys (UPGMA); yhdistäminen lopetetaan, kun pienin etäisyys ylittää 0,5. Ryhmä = vähintään
  kolme sarjaa; muut ovat "omia polkujaan".
- Ryhmän käyrä = jäsenten skaalattujen erojen keskiarvo, kun käänteiset jäsenet on käännetty ryhmän
  keskeisimmän sarjan suuntaan; vuosi näytetään, kun vähintään puolet jäsenistä on havaittu.
- Ryhmä kertoo, että erot **liikkuivat samaan aikaan**. Pitkillä sarjoilla yhteinen trendi riittää tuottamaan
  korkean korrelaation, joten ryhmä on lukuapu ja ehdokas /naytto-rekisteriin, ei koskaan syy tai yhteinen selitys.

## Mitä sivu ei tee

- Ei summaa eikä järjestä maita paremmuuteen, ei nimeä päätöksiä erojen syiksi.
- Mallinnetut ja arvioidut sarjat (V-Dem, ILO-estimaatit, historialliset arviot) näytetään lajimerkinnällä.
- JST-sarjat (jst_*) ovat CC BY-NC-SA 4.0 ja V-Dem CC BY-SA 4.0: lähde näkyy sivulla.

## Tulokset 15.12.2026 (ensimmäinen ajo, säännöt yllä muuttamatta)

Verrokit Ruotsi ja Tanska. Luvut tarkistaa `src/lib/peili2.test.ts`.

- Kaikilla 153 sarjalla on vähintään 15 yhteistä vuotta; laskennassa 144 (9 rinnakkaista pois).
- Vertailuvuosi 2022 (viimeisin, jolta on vähintään 90 % sarjoista): Suomi välin ulkopuolella 93 sarjassa
  135:stä (69 %). Samalla laskennalla Ruotsi 77 ja Tanska 95; vaihdettavien maiden odotus 67 %.
  Suomen ulkona-osuus ei siis erotu perustasosta.
- Pitkä ero juuri nyt: Suomi 65 sarjaa, Tanska 54, Ruotsi 38. Pisin on reaalinen BKT asukasta kohden (USD),
  alapuolella vuodesta 1860.
- Ryhmittely: 10 ryhmää ja 23 omaa polkuaan kulkevaa sarjaa. Suurin ryhmä kattaa 62 sarjaa (mm. vanhuus- ja
  sosiaaliturvamenot, julkinen velka, ikärakenne, sekä peilikuvana BKT:n ja kokonaistuottavuuden kasvu ja
  teollisuuden arvonlisäosuus). Varaus: näin suuri ryhmä syntyy osin siitä, että monen sarjan ero on kulkenut
  pitkään yhteen suuntaan; ryhmä kuvaa samanaikaisuutta, ei yhteistä syytä.

## Lisäys 15.12.2026: erokäyrät (kirjattu ennen käyrien ensimmäistä laskentaa)

Sivun alkuun tulee käyränäkymä; aiemmat säännöt, osuudet, jaksot ja ryhmittely pysyvät muuttamatta.

- **Teeman käyrä** = teeman laskettavien sarjojen skaalatun eron (−1…1) keskiarvo vuosittain. Vuosi näytetään,
  kun vähintään puolet teeman sarjoista ja vähintään kaksi on havaittu. Teema, jossa on alle kaksi
  laskettavaa sarjaa, jää pois.
- Etumerkkiä ei käännetä eikä sarjoja arvoteta: nollan yläpuolella = Suomen luvut ovat teemassa keskimäärin
  verrokkeja suurempia, ei parempia. Teeman sisällä vastakkaisiin suuntiin poikkeavat sarjat kumoavat
  toisiaan, joten käyrä lähellä nollaa ei tarkoita, ettei teemassa ole eroja. Tämä sanotaan sivulla.
- **Ryhmän käyrä** on sama kuin ryhmittelyssä (käänteiset jäsenet käännetty keskeisimmän sarjan suuntaan).
- **Tasoitus**: keskitetty viiden vuoden liukuva keskiarvo (vuodet t−2…t+2); arvo näytetään, kun vuodelta t on
  havainto ja ikkunassa on vähintään kolme havaintoa. Tasoitus on oletuksena päällä ja vaihdettavissa
  vuosittaisiin arvoihin. Se koskee vain tämän näkymän piirtoa ja lukemia, ei osuuksia, jaksoja eikä ryhmittelyä.
- **Kaartuva viiva**: pisteet yhdistetään monotonisella kuutiointerpoloinnilla (src/lib/curve.ts), joka ei
  nouse eikä laske havaintojen ohi. Puuttuva vuosi katkaisee viivan. Sama piirtotapa otetaan käyttöön sivun
  muissa viivakuvissa; niiden arvoja ei tasoiteta.
- Oletuksena näytetään neljä käyrää, joiden viimeisin arvo on itseisarvoltaan suurin; lukija voi valita muut.
- Käyrä kuvaa eron suuntaa ja kestoa, ei syytä, eikä käyriä lasketa yhteen kokonaisluvuksi.

## Lisäys 15.12.2026: tapahtumat käyrien alla (kirjattu ennen ensimmäistä laskentaa)

Käyränäkymän alle tulee samalle aika-akselille tapahtumakaista ja tulkintapaneeli. Käyrien laskenta ei muutu.
Tarkoitus on antaa lukijalle historiallinen yhteys käyrän muutoksen tulkintaan, ei nimetä syitä.

**Aineisto (ei uutta hakua, vain projektin omat tiedostot)**

| Kaista | Lähde | Valinta |
| --- | --- | --- |
| Kriisit ja sokit | kartan ilmiöt (`src/data/murros-data.json`), laji `kriisi`, kesto enintään 10 v; `tapahtumat.json` ulkoiset sokit | palkki alkuvuodesta loppuvuoteen |
| Uudistukset ja päätökset | kartan ilmiöt, lajit `uudistus`, `instituutio`, `tapahtuma`, `onnistuminen`; `tapahtumat.json` päätökset | merkki alkuvuodella |
| Pitkät muutokset | kartan ilmiöt, lajit `rakennemuutos`, `pitkä kaari`, `teknologinen murros`, `väestömuutos` sekä yli 10 v kestävät `kriisi`-ilmiöt | merkki alkuvuodella |
| Lait | `tapahtumat.json` lait (yksi merkki säädöstä kohden, docs/tapahtumakaista.md) | merkki vuodella |
| Hallitukset | `tapahtumat.json` hallitukset | palkit, ei valittavia |

- Pois jäävät kartan `tulevaisuusskenaario`- ja `analyyttinen kehys` -ilmiöt sekä ilmiöt, joiden alkuvuosi on
  ennen 1850 tai vuoden 2024 jälkeen.
- `tapahtumat.json`-päätöksistä D01 (kansanterveyslaki), D03 (peruskoulu), D04 (EU-jäsenyys) ja X02
  (finanssikriisi) jätetään pois, koska sama tapahtuma on jo kartan ilmiönä. Mukaan jäävät D02 ja X01.
- Ilmiön vuosi, nimi ja kuvaus ovat kartan toimituksellista sisältöä (lähteen varassa), eivät mittauksia.

**Lähellä-sääntö.** Tapahtuma on tarkasteluvuoden t lähellä, jos sen alkuvuosi on välillä t−3…t+3. Kriisit ja
sokit -kaistan palkki on lähellä myös, kun t osuu sen alku- ja loppuvuoden väliin ("käynnissä").

**Perustaso.** Sivu näyttää, montako tapahtumaa osuu seitsemän vuoden ikkunaan keskimäärin valitulla
aikajaksolla, ja kuinka suuressa osassa vuosista ikkunassa on vähintään yksi kriisi, sokki, uudistus tai
päätös. Näin lukija näkee, että jokin tapahtuma löytyy lähes aina, eikä samanaikaisuus yksin kerro yhteydestä.

**Käyrän muutos tarkasteluvuoden ympärillä.** Sama ikkuna kuin docs/tapahtumakaista.md:ssä: ennen = keskiarvo
vuosilta t−5…t−1, jälkeen = keskiarvo vuosilta t+1…t+5, kummassakin vähintään 3 havaintoa, Δ = jälkeen − ennen.
Lasketaan aina vuosittaisista arvoista, ei tasoitetusta viivasta. Tavallisuus = niiden vuosien osuus saman
käyrän kaikista vuosista (koko 1850–2024), joilla |Δ| on pienempi. Alle 80 % sanotaan tavalliseksi vaihteluksi.

**Suurimmat muutokset.** Näkyvien käyrien kaikista (käyrä, vuosi) -pareista valitulta aikajaksolta poimitaan
suurimman |Δ|:n mukaan enintään kuusi vuotta niin, että poimittujen vuosien väli on vähintään 8 vuotta. Ne
näytetään pikavalintoina ja renkaina käyrällä. Pikavalinnat lasketaan käyristä, eikä niitä valita tapahtumien
perusteella.

**Sarjat muutoksen takana.** Teeman tai ryhmän käyrälle näytetään enintään kolme sarjaa, joiden oman skaalatun
eron Δ on itseisarvoltaan suurin samalla ikkunalla. Luettelo on kirjanpitoa (mistä sarjoista keskiarvon muutos
koostuu), ei selitys.

**Aihepiiri (tulkinta).** Teemanäkymässä tapahtuma saa merkinnän "sama aihepiiri", kun kartan ilmiön
aluesanoista jokin kuuluu näkyvän teeman sanalistaan (taulukko `AIHEET` tiedostossa
src/lib/peili2-tapahtumat.ts); laeilla haetaan sanoja nimestä (`LAKISANAT`). Merkintä vain järjestää listaa.
Se ei väitä, että tapahtuma vaikutti käyrään. Ryhmänäkymässä merkintää ei käytetä.

**Mitä ei tehdä.** Tapahtumia ei yhdistetä käyrän muutokseen viivalla, nuolella eikä sanalla "siksi".
Paneelissa lukee aina: "Samanaikaisuus, ei vaikutusarvio." Tarkasteluvuosi valitaan napauttamalla tai
vetämällä kuvaa, liukusäätimellä, nuolinäppäimillä tai pikavalinnoilla.

### Tarkennus 15.12.2026 (ensimmäisen laskennan jälkeen, ennen julkaisua)

- **Suurimmat muutokset:** ensimmäinen ajo poimi kuudenneksi vuodeksi muutoksen, joka oli lähes nolla
  (Työ 1979, Δ = 0,01), koska suurempia ei ollut jäljellä 8 vuoden välin päässä. Pikavalintoihin otetaan siksi
  vain muutokset, jotka ovat suurempia kuin 80 % saman käyrän kaikista muutoksista. Vuosia voi tulla alle kuusi.
- **Perustaso (verrokit Ruotsi ja Tanska ei vaikuta):** aineistossa on 319 tapahtumaa (14 kriisiä tai sokkia,
  106 uudistusta tai päätöstä, 133 pitkää muutosta, 66 lakia). Seitsemän vuoden ikkunaan osuu aikajaksolla
  1950–2024 keskimäärin 17 tapahtumaa (vähintään 8), ja jokaisen vuoden lähellä on kriisi, sokki, uudistus tai
  päätös. Tapahtuman löytyminen muutoksen läheltä ei siis yksin kerro mitään. Siksi paneeli näyttää kaistaa
  kohden ensin kolme tapahtumaa (sama aihepiiri, sitten kartan tärkeysluokka) ja loput pyydettäessä.

## Lisäys 15.12.2026: Vapaa-aika-teema (täydennys, kirjattu ennen ensimmäistä laskentaa)

Käyttäjän pyynnöstä peiliin tulee uusi teema **Vapaa-aika**. Työkirjaa (tarkistussumma 0f4f5b7a…) ei
muuteta. Uudet sarjat haetaan erillisellä skriptillä `scripts/peili2/vapaa-aika.py` tiedostoon
`src/data/peili2-vapaa-aika.json`. Raakatiedostot tallennetaan hakemistoon `scan-data/peili2-vapaa-aika/`
(ei versionhallintaan), ja niiden sha256-summat kirjataan JSON-tiedostoon.

Teeman sarjat:

| Tunnus | Sarja | Lähde | Muunnos | Huom. |
|---|---|---|---|---|
| `pwt_avh` | Vuosityötunnit työllistä kohden | PWT 11.0 (työkirjasta) | log | Siirretään Työ-teemasta. Työaika työllistä kohden kuvaa työssä olevien vapaa-aikaa; `ltp_h_pc` (tunnit asukasta kohden) jää Työ-teemaan, koska se kuvaa myös työllisyyttä. |
| `oecd_eylme` | Odotettavissa olevat vuodet työelämästä poistumisen jälkeen | OECD Pensions at a Glance (DSD_PAG@DF_PAG, EYLME) | taso | Miesten ja naisten arvojen keskiarvo, vain kun molemmat ovat olemassa. |
| `oecd_cp09` | Vapaa-aika, urheilu ja kulttuuri, % kotitalouksien kulutusmenoista | OECD (DSD_NAMAIN10@DF_TABLE5A_T501, COICOP 2018, CP09 / _T, käyvin hinnoin) | taso | Vain COICOP 2018 -taulu; vanhaa COICOP-luokitusta ei ketjuteta. |
| `estat_autot` | Henkilöautot / 1000 asukasta | Eurostat road_eqs_carhab | taso | Vapaa-ajan liikkumisen mahdollisuus; mittaa myös työmatkoja. |

Lisenssit: OECD CC BY 4.0, Eurostat CC BY 4.0 (lähde mainiten).

Rajaus, jotta 15.12. kirjatut tulokset pysyvät:

- Täydennyssarjat ovat mukana kartassa, teemakäyrissä, poikkeamissa ja tulkintapaneelissa.
- Ne eivät ole mukana ulkona-osuuksissa, pitkissä jaksoissa eivätkä ryhmittelyssä
  ("Yhdessä liikkuvat").
- `pwt_avh` pysyy kaikissa laskelmissa kuten ennen; vain sen teema vaihtuu. Siksi Työ-teeman käyrä
  muuttuu, ja muutos kirjataan tuloksiin.
- Teemakäyrän sääntö on sama kuin muilla teemoilla (vähintään puolet teeman sarjoista, vähintään 2).

Mitä ei tehdä nyt:

- Lakisääteisen vuosiloman ja viikkotyöajan porrassarjat jäävät pois, kunnes Ruotsin, Tanskan ja
  Norjan lakivuodet on tarkistettu ensisijaisista lähteistä. Muistinvaraisia vuosia ei käytetä.
- Ajankäyttötutkimukset (3–5 mittauskertaa) ovat liian harvoja käyräksi.
- Lähteitä ei ketjuteta eri luokitusten tai tilastojen välillä.

### Tarkennus 15.12.2026 (sarjojen haun jälkeen, ennen käyrien laskentaa)

`estat_autot` jätetään pois. Eurostatin Suomen luku (664 / 1000 asukasta vuonna 2023) vastaa koko
ajoneuvorekisteriä, johon kuuluvat myös liikennekäytöstä tilapäisesti poistetut autot, kun taas
Ruotsin, Tanskan ja Norjan luvut (470–520) ovat lähempänä liikennekäytössä olevia autoja. Ero johtuisi
määritelmästä, ei autoistumisesta. Teemaan jäävät `pwt_avh`, `oecd_eylme` ja `oecd_cp09`.

### Tarkennus 2, 15.12.2026 (ennen julkaisua)

`pwt_avh`-sarjaa ei siirretä. Siirto katkaisisi Työ-teeman käyrän ennen vuotta 1990: ilman sitä
teemassa on ennen 1990 vain viisi havaittua sarjaa, kun käyrä vaatii puolet teeman sarjoista (6).
`pwt_avh` pysyy Työ-teemassa (kartta, osuudet, ryhmät ennallaan) ja lasketaan *lisäksi*
Vapaa-aika-teeman käyrään. Työ-teeman käyrä ei siis muutu. Vapaa-aika-käyrä on kolmen sarjan
(`pwt_avh`, `oecd_eylme`, `oecd_cp09`) keskiarvo, kun vähintään kaksi on havaittu.

### Tulos 15.12.2026: Vapaa-aika-teema (säännöt yllä muuttamatta)

- Käyrä alkaa 1970 (eläkevuodet ja työtunnit). Ruotsi + Tanska: 1980 +0,45, 1995 +0,69,
  2010 +0,78, 2024 +0,06. Norja mukana: 1980 +0,56, 1995 +0,62, 2010 +0,79, 2023 +0,01.
- Sarjat vetävät eri suuntiin: suurempi työtuntimäärä tarkoittaa vähemmän vapaa-aikaa, pidempi
  eläkeaika enemmän. Teemakäyrä on muiden teemojen tapaan arvottamaton keskiarvo, joten se voi jäädä
  lähelle nollaa, vaikka sarjoissa on suuria eroja. Sarjat on luettava paneelista erikseen.
- Työ-teeman käyrä, ulkona-osuudet ja ryhmät eivät muuttuneet (testit).

## Lisäys 17.12.2026: TTT:n visuaalisen version data peileihin 2 ja 3 (kirjattu ennen laskentaa)

Käyttäjän pyynnöstä muutoksen-kartta päivitetään vastaamaan TTT-repon sivun
`pohjoismainen-peili-3-visuaalinen.html` (commit 5eab10e) dataa. Työkirjaa (0f4f5b7a…) ja
`src/data/peili2.json`-tiedostoa ei muuteta. Sivun sisäinen täydennysdata (`window.__KULT`,
`window.__VAPAA`) poimitaan skriptillä `scripts/peili2/ttt-taydennys.py` tiedostoon
`src/data/peili2-ttt.json`; lähdesivun sha256 kirjataan tiedostoon. Lukuja ei muokata.

**A. Julkinen talous** toteutetaan ohjeen `docs/ohjeet/julkinen-talous-merkki-ja-teemajako.md` kohtien 3–6
mukaan (TTT-sivu tekee saman): `govdef_GDP` ja `cgovdef_GDP` käännetään (−1, positiivinen = alijäämä)
heti latauksen jälkeen; Julkinen talous korvataan teemoilla Julkisen sektorin koko, Julkisen talouden
tasapaino ja Julkiset menot tehtävittäin (COFOG 01–10). Hyväksymisarvot ohjeen kohdasta 8.

**B. Uudet teemat** (TTT-sivun 73 sarjaa, teemat sivun järjestyksessä Turvallisuuden jälkeen ja ennen
Vapaa-aikaa): Kulttuuri (24), Kansalaisyhteiskunta (V-Dem) (9), Väestönkehitys (6), Muuttoliike (1),
Kaupungistuminen (2), Vientisuunnat (2), Palvelukauppa (2), Viennin volyymi ja vaihtosuhde (3),
Tuottavuuden kasvu toimialoittain (12), Työtuntien kasvu toimialoittain (12). Sarjojen lähteet,
lisenssit ja huomautukset siirretään sellaisinaan; "tarkistamatta"-lisenssit näkyvät sellaisinaan.

Säännöt TTT-sivun mukaisesti:

- Näkyvyys (≥ 15 yhteistä vuotta Suomi–Ruotsi–Tanska) ja rinnakkaiset kuten ennen.
- Teemakäyrä: kuten ennen (vähintään puolet ja vähintään 2 sarjaa). Teemoissa Muuttoliike,
  Kaupungistuminen ja Vientisuunnat riittää 1 sarja (vähintään puolet ja vähintään 1).
- Ryhmittely ("Yhdessä liikkuvat"): mukana TTT-sarjat, joilla `erillis` = false. Sarjat, joilla
  `erillis` = true (saman ilmiön toinen mittari tai osa jo mukana olevaa sarjaa), eivät ole ryhmittelyssä.
  Vapaa-aika-täydennykset pysyvät ryhmittelyn ulkopuolella kuten 15.12. kirjattiin.
- Ulkona-osuudet ja pitkät jaksot (peili 2) lasketaan edelleen vain työkirjan sarjoista. TTT-sarjat ovat
  täydennyksiä: kartassa, teemakäyrissä, poikkeamissa ja paneelissa.

**C. Kulttuurin ja urheilun merkkipaalut** (55, Suomi, TTT-sivun `__VAPAA.tap`) näytetään peili 3:n omalla
kaistalla ja tapahtumalistassa omana ryhmänään lähdelinkkeineen. Ne ovat aikajanan taustamerkintöjä:
eivät mukana perustasossa ("ikkunaan osuu keskimäärin …") eivätkä muussa laskennassa. Aikajanan
(1850–2024) ulkopuoliset merkinnät jäävät pois (1849 ja 2025), joten näkyviin tulee 53.

Mitä tämä muuttaa: ryhmittely (uusia jäseniä ja mahdollisesti uusia ryhmiä) sekä teemaluettelo.
15.12. kirjatut teemakäyrät (paitsi Julkinen talous) ja ulkona-osuudet eivät muutu; testit tarkistavat.

### Tulos 17.12.2026: TTT:n visuaalisen version data (säännöt yllä muuttamatta)

- Julkinen talous: ohjeen kohdan 8 kaikki tarkistusarvot täsmäävät (testi). Julkiset menot tehtävittäin
  alkaa 1995; Ruotsi + Tanska 2010 −0,02, 2024 +0,12 (Norja mukana: +0,13 ja +0,17).
- Muiden 15.12. kirjattujen teemojen käyrät eivät muuttuneet (vertailu päähaaraan, kaikki vuodet).
- Ulkona-osuudet 2022 (Ruotsi + Tanska): Suomi 93 / 135 kuten ennen; ylä/ala 46/47 (ennen 45/48), koska
  alijäämäsarjan kääntö vaihtaa sen puolta. Pitkät jaksot eivät muuttuneet.
- Ryhmittely, Ruotsi + Tanska: 12 ryhmää (ennen 10), suurin 73 sarjaa (ennen 62), omat polut 20 (ennen 23);
  ryhmittelyssä 171 sarjaa (144 työkirjasta, 27 TTT-täydennystä). Norja mukana: 11 ryhmää, suurin 82,
  omat polut 16.
- Uudet teemat, viimeisin arvo (Ruotsi + Tanska): Kulttuuri 2024 −0,16 (alkaa 1995), Kansalaisyhteiskunta
  (V-Dem) 2024 −0,22 (1850), Väestönkehitys 2024 +0,09 (1901), Muuttoliike 2024 +1,00 (1901, yksi sarja),
  Kaupungistuminen 2024 +0,45 (1950), Vientisuunnat 2014 +0,16 (1860), Palvelukauppa 2024 −0,96 (1970),
  Viennin volyymi ja vaihtosuhde 2024 −0,55 (1980), Tuottavuuden kasvu toimialoittain 2024 −0,14 (2005),
  Työtuntien kasvu toimialoittain 2024 −0,20 (2005). Kuten muissakin teemoissa, ylempänä tarkoittaa
  suurempaa lukua, ei parempaa, ja samanaikaisuus ei ole vaikutusarvio.
- Merkkipaaluja näkyy 53 (1849 ja 2025 aikajanan ulkopuolella).
