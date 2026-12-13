# Kriisilinssi: kriisien arkkityypit – ennakkorekisteröinti

Kirjattu 13.12.2026 ennen ensimmäistä ajoa. Säännöt ovat kiinteät. Jos niitä muutetaan, muutos kirjataan loppuun uutena merkintänä, eikä vanhoja tuloksia poisteta.

## Kysymys

Ovatko kriisit eri tyyppisiä niin, että tyyppi ennustaa iskun syvyyden, laajuuden, keston ja jäljen? Testattavat arkkityypit tulevat keskustelussa esitetystä jaottelusta. Ne ovat hypoteeseja, eivät tuloksia.

| Arkkityyppi | Kuvaus | Esimerkit Suomesta |
|---|---|---|
| **1. Fyysinen katastrofi** | Isku tulee reaalimaailmasta. Profiili on V-muotoinen, ja paluu uralle nopea. | nälkävuodet, sodat, pandemia |
| **2. Luotto- ja pankkikriisi** ("hissillä kellariin") | Syvä ja laaja isku, hidas toipuminen ja pysyvä jälki: työttömyys ja velka kasvavat. | 1930-luku, 1990-luku |
| **3. Ulkoinen kysyntä- tai rakennesokki** ("hiipuva tasanko") | Isku osuu vientiin ja tuotantoon. Kotitalouksia puskuroidaan, työttömyys kasvaa vähemmän, ja kasvu-ura katkeaa L-muotoisesti. | 2008–2010 |

## Mitä on jo nähty (rehellisyysvaraus)

Suomen kriiseistä on tässä projektissa jo laskettu ja luettu useita tuloksia:
- trendiin paluu ja jälkiluokat seitsemälle kriisille (docs/kriisin-jalki.md, docs/tilastomaasto-tutkivat-korjaukset.md)
- kriisien jälkeinen toipuminen kerroksittain pitkässä ikkunassa (keskustelun tutkiva analyysi 1850–2025)
- v0.6–v0.9:n seismogrammit julkaistuilla sivuilla.

Suomen omat aineistot eivät siksi ole sokkoja, ja arkkityypit on osin muotoiltu juuri niiden pohjalta. Lisäksi taloushistorian kirjallisuus (esim. Reinhart & Rogoff, Jordà, Schularick & Taylor) on jo osoittanut pankkikriisien olevan keskimäärin syvempiä ja hitaampia kuin tavalliset taantumat. Osan A ennusteet A1–A5 ovat siksi tämän aineiston toistoja tunnetusta tuloksesta, eivät uusia löytöjä.

Uutta tietoa tuovat:
1. **Arkkityypin 3 ennusteet** (A6–A8), joita ei ole laskettu missään aineistossa tässä projektissa.
2. **Pandemiavertailu** (A9–A10).
3. **Se, että sivuston oma typologia joutuu testiin**, jossa se voi kaatua.

GMD-aineistosta on ennen tätä kirjausta luettu vain:
- sarakkeiden nimet
- kriisimuuttujien vuosirivit Suomelle, Ruotsille, Norjalle, Tanskalle, Yhdysvalloille ja Espanjalle
- muuttujien maakohtainen kattavuus.

Yhtään tulosmuuttujaa ei ole laskettu.

## Osa A: maavertailu (ensisijainen, vahvistava)

### Aineisto

- Global Macro Database, julkaisu 2026_09 (`GMD_2026_09.dta`, sha256 `7da344e1b8eb55bf6ab4369bc391d26093203a131117b09648a74e7d21b20470`). Haetaan osoitteesta gmd-releases.s3.ap-southeast-2.amazonaws.com, eikä tiedostoa tallenneta repoon.
- **Maat:** GMD:n luokassa `income_group` "High income".
- **Vuodet:** 1870–2024. `forecast_`-sarakkeita ei käytetä, eikä vuotta 2025 tai sen jälkeisiä.
- **Sotavuodet** 1914–1919 ja 1939–1947 eivät saa osua yhdenkään jakson huippuun eikä seurantaan t…t+5. Sotajaksot jätetään pois kaikista osan A vertailuista.

### Taantumajaksot

- **Huippuvuosi t:** reaalinen BKT asukasta kohti (`rGDP_pc`) laskee vuodesta t vuoteen t+1, ja vuonna t se ei laskenut edellisestä vuodesta (tai edellistä vuotta ei ole).
- **Saman maan jaksot:** kahden huipun välillä on oltava vähintään 3 vuotta. Lähempänä olevista otetaan ensimmäinen.
- **Vaadittu data:** `rGDP_pc` vuosille t−10…t+5. Muiden tulosmuuttujien puuttuminen poistaa jakson vain kyseisestä vertailusta. Jokaisen vertailun n raportoidaan.
- **Rahoituskriisitaantuma (F):** `BankingCrisis` = 1 jonakin vuonna t−2…t+2. Tämä on JST:n käytäntö.
- **Pandemiataantuma (P):** huippuvuosi 2019, eli BKT asukasta kohti laskee vuonna 2020. P-jaksot eivät kuulu ryhmiin F, N, U tai K.
- **Tavallinen taantuma (N):** muut.
- **Tavallisen taantuman jako:** ulkoinen (U) tai kotimainen (K). Reaaliset suureet ovat nimellisarvo jaettuna `deflator`-muuttujalla. Taantuma on **ulkoinen**, jos molemmat ehdot täyttyvät:
  - reaalinen vienti (`exports`/`deflator`) laskee vuodesta t vuoteen t+1 vähintään 5 %
  - viennin lasku on suurempi kuin kotitalouksien reaalisen kulutuksen (`hcons`/`deflator`) lasku samalla välillä.

  Muuten taantuma on kotimainen. Jos vientiä tai kulutusta ei ole vuosilta t ja t+1, jakso ei kuulu kumpaankaan.

### Tulosmuuttujat

| Tunnus | Mittari | Määritelmä |
|---|---|---|
| **S** | Syvyys | Suurin kumulatiivinen lasku huipusta, 100 × (1 − min(rGDP_pc(t…t+5)) / rGDP_pc(t)) |
| **K** | Toipumisaika | Vuodet t:stä ensimmäiseen vuoteen, jolloin rGDP_pc ≥ rGDP_pc(t). Raja 10 vuotta; jos tasoa ei saavuteta, arvo on 11. |
| **J** | Jälki | ln rGDP_pc(t+5) − [ln rGDP_pc(t) + 5 × keskimääräinen vuosikasvu t−10…t]. Negatiivinen = jäi alle aiemman uran. |
| **T** | Työttömyys | max `unemp`(t…t+5) − `unemp`(t), prosenttiyksikköä |
| **V** | Velka | `gen_govdebt_GDP`(t+5) − `gen_govdebt_GDP`(t); jos yleisen julkisyhteisön sarjaa ei ole, `cgovdebt_GDP`. Käytetty sarja kirjataan jaksolle. |
| **C** | Kulutuksen puskuri | (kotitalouksien reaalikulutuksen suurin lasku t…t+3) / (BKT asukasta kohti -sarjan suurin lasku t…t+3), molemmat prosentteina huipusta. Lasketaan vain, kun BKT:n lasku on > 0. |
| **Tt** | Työttömyysjousto | T / S |

### Ennusteet

| Nro | Arkkityyppi | Vertailu | Ennuste |
|---|---|---|---|
| A1 | 2 | F vs N | S suurempi F:ssä |
| A2 | 2 | F vs N | K pidempi F:ssä |
| A3 | 2 | F vs N | J negatiivisempi F:ssä |
| A4 | 2 | F vs N | T suurempi F:ssä |
| A5 | 2 | F vs N | V suurempi F:ssä |
| A6 | 3 | U vs K | C pienempi U:ssa (kulutus puskuroitu) |
| A7 | 3 | U vs K | Tt pienempi U:ssa |
| A8 | 3 | U vs K | J negatiivisempi U:ssa (L-muoto) |
| A9 | 1 | P vs F | K lyhyempi P:ssä |
| A10 | 1 | P vs F | J lähempänä nollaa P:ssä, eli |J| pienempi. P:n t+5 on 2024, viimeinen käytettävä vuosi. |

Suomi 2008–2009 kuuluu ryhmään U tai K sääntöjen mukaan, ei käsin. Sen ryhmä raportoidaan.

### Testi ja tulkintasäännöt

- **Tunnusluku:** mediaanien erotus ennusteen suuntaan.
- **Merkitsevyys:** permutaatiotesti, jossa ryhmämerkinnät sekoitetaan 10 000 kertaa kahden aikakausiositteen sisällä (huippu ennen vuotta 1946 / vuonna 1946 tai myöhemmin; A9–A10:ssä ositus ei ole tarpeen). Testi on yksisuuntainen, ja siemen on 20261213.
- **Monivertailu:** Benjamini–Hochberg koko perheelle A1–A10.
- **Luokat:**
  - **tukee:** oikea suunta ja q < 0,05
  - **suuntaa antava:** oikea suunta ja p < 0,10, mutta q ≥ 0,05
  - **ei tue:** muut
  - **vastainen:** väärä suunta ja kaksisuuntaisesti q < 0,05
  - **ei testattavissa:** jommassakummassa ryhmässä alle 10 jaksoa (A1–A8) tai P-ryhmässä alle 10 maata (A9–A10).
- **Arkkityypin arvio:**
  - **Arkkityyppi 2** saa tukea, jos vähintään 3 viidestä ennusteesta A1–A5 on "tukee" eikä yksikään ole "vastainen".
  - **Arkkityyppi 3** saa tukea, jos vähintään 2 kolmesta ennusteesta A6–A8 on "tukee" eikä yksikään ole "vastainen".
  - **Arkkityyppi 1** saa tukea, jos molemmat ennusteet A9–A10 ovat "tukee".
  - **Kaatuminen:** arkkityyppi kaatuu, jos sen ennusteista vähintään puolet on "ei tue" tai "vastainen".
  - Välitapaukset ovat "kesken".

### Herkkyystarkastelut

Herkkyystarkastelut raportoidaan, mutta ne eivät muuta luokkia.
1. Vain huiput vuodesta 1950 alkaen.
2. Kokonais-BKT (`rGDP`) BKT asukasta kohti -sarjan sijaan.
3. Jaksot, joissa on lisäksi `CurrencyCrisis` tai `SovDebtCrisis` välillä t−2…t+2, pois.
4. Ulkoisen taantuman raja 10 % viennin laskua 5 %:n sijaan.
5. Pohjoismaiden jaksot (Suomi, Ruotsi, Norja, Tanska) listataan erikseen kuvailevasti.

## Osa B: Suomen kerroslinssi (toissijainen, osittain nähty)

### Aineisto ja asetelma

- **Aineisto:** Tilastomaasto v0.5 (public/maasto-v05/dataset.bin) ja v0.6:n laskentaydin (public/maasto-v06/core.js) sellaisenaan.
- **Laatu:** ensisijaisesti skannerikelpoiset sarjat, ja kaikki valitut sarjat herkkyystarkasteluna.
- **Kokoonpano:** kriisikohtainen vakiojoukko.
- **Kriisit:** 1990-luvun lama (1990–1993, arkkityyppi 2) ja finanssikriisi (2008–2010, arkkityyppi 3).
- **Isku sarjalle:** |d| ≥ 2 jonakin iskujakson vuonna (`prepare`).
- **Kerroksen iskuosuus:** iskun saaneiden osuus kerroksen vakiojoukosta. Kerros testataan vain, jos siinä on vähintään 5 sarjaa.
- **Vertailutaso:** sama osuus samanpituisilla tavallisilla jaksoilla (`ordinary`-säännön ikkunat, seuranta 5 v). Iskuosuus on poikkeuksellinen, jos se ylittää tavallisten jaksojen 95. persentiilin.

### Ennusteet

| Nro | Ennuste |
|---|---|
| B1 Laajuus | 1990-luvulla poikkeuksellinen iskuosuus on useammassa testattavassa kerroksessa kuin vuonna 2008 |
| B2 Epäsymmetria | Erotus "Työ ja tuotanto" − keskiarvo("Toimeentulo ja asuminen", "Väestö ja perhe") on suurempi vuonna 2008 kuin 1990-luvulla |
| B3 Etenemisjärjestys 1990 | v0.7:n `firstSignal`-vuosi (raja 25 %) on kerroksessa "Julkinen talous ja rahoitus" aikaisintaan yhtä aikaisin kuin kerroksessa "Työ ja tuotanto", ja "Työ ja tuotanto" aikaisintaan yhtä aikaisin kuin "Toimeentulo ja asuminen" |
| B4 Etenemisjärjestys 2008 | "Työ ja tuotanto" saa ensimmäisen signaalin aikaisintaan yhtä aikaisin kuin mikään muu testattava kerros |

**Luokat:** "sopii", "ei sovi" tai "ei testattavissa" (kerroksia puuttuu tai signaalia ei synny). Merkitsevyystestiä ei tehdä, koska kriisejä on kaksi. Osa B on kuvaileva tarkistus, joka saa painoa vain, jos se on samansuuntainen osan A kanssa.

## Toteutus ja tulosten käyttö

- **Ajo:** `scripts/kriisilinssi/build.py` (osa A) ja Node-ajo osalle B → `src/data/kriisilinssi.json`.
- **Testit:** `src/lib/kriisilinssi.test.ts` tarkistaa dokumenttiin kirjattavat luvut.
- **Kirjaus:** tulokset lisätään tämän dokumentin loppuun.
- **Tulkinta:** tulokset ovat typologian testejä, eivät syy-yhteyksiä. Tyyppi kuvaa, miten kriisit eroavat keskimäärin, ei sitä, mikä yksittäisen kriisin aiheutti.
- **Kaatuneet arkkityypit:** ne merkitään kaatuneiksi sivuston teksteissä. Niitä ei muotoilla uudelleen niin, että ne sopisivat tulokseen.
- **Mitä testi ei kata:** arkkityypin 1 sota- ja nälkäkriisejä ei testata maavertailussa, koska GMD:ssä ei ole yhtenäistä sota- tai katastrofiluokitusta ja sotavuodet on rajattu pois. Niiden tuki nojaa edelleen Suomen jo nähtyyn aineistoon.

## Täsmennykset ennen ajoa (13.12.2026)

Kirjattu rekisteröinnin yhdistämisen jälkeen ja ennen yhdenkään tulosmuuttujan laskemista. Nämä täsmennykset ratkaisevat kohdat, joita yllä oleva teksti ei määrää yksiselitteisesti. Ne eivät muuta ennusteita tai luokkarajoja.

1. **Huippujen väli:** 3 vuoden välisääntö sovelletaan kaikkiin huippuehdokkaisiin ennen data- ja sotarajauksia.
2. **Tulotasoluokka:** `income_group` on GMD:ssä maakohtaisesti vakio. Mukana ovat maat, joiden luokka on "High income" (85 maata).
3. **K ja sensurointi:** K lasketaan, jos `rGDP_pc` on havaittu toipumisvuoteen asti tai, jos toipumista ei tapahdu, vuoteen t+10 asti. Muuten K puuttuu.
   - Vertailussa A9 P-ryhmän seuranta päättyy vuoteen 2024 (t+5). Siksi A9:ssä K lasketaan molemmille ryhmille ikkunassa t…t+5: raja on 5 vuotta, ja arvo on 6, jos tasoa ei saavuteta. Tämä vastaa A10:n jo kirjattua ratkaisua.
4. **T:n aineistovaatimus:** `unemp` on oltava vuodelle t ja kaikille vuosille t+1…t+5.
5. **V:n sarja:** `gen_govdebt_GDP`, jos se on sekä vuodelle t että t+5, muuten `cgovdebt_GDP` samoin ehdoin.
6. **C:n aineistovaatimus:** `hcons`, `deflator` ja `rGDP_pc` kaikille vuosille t…t+3.
7. **p-arvot:**
   - Yksisuuntainen p = (1 + permutaatioiden määrä, joissa tunnusluku ≥ havaittu) / 10 001.
   - Kaksisuuntainen p lasketaan samoin itseisarvoista.
   - BH tehdään erikseen yksisuuntaisille p-arvoille (luokat "tukee" ja "suuntaa antava") ja kaksisuuntaisille p-arvoille (luokka "vastainen").
   - Satunnaislukugeneraattori on numpy `default_rng(20261213)`, ja sitä käytetään järjestyksessä A1…A10.
8. **A10:n tunnusluku:** median |J| F:ssä − median |J| P:ssä.
9. **Osan B kerros** on aineiston kenttä `domain`. Kerros on testattava, jos sen vakiojoukossa on vähintään 5 sarjaa.
10. **Osan B tavalliset ikkunat:**
    - Ikkunat luetellaan v0.6:n `ordinary`-säännöllä (h = 5).
    - Kunkin ikkunan kerroskohtainen iskuosuus lasketaan samalla `cohort`-säännöllä kuin kriisille, ja vain jos vakiojoukossa on vähintään 5 sarjaa.
    - 95. persentiili lasketaan, jos ikkunoita on vähintään 5. Muuten kerros on "ei testattavissa" kyseiselle kriisille.
11. **Osan B `firstSignal`:**
    - v0.7:n `profile` lasketaan kerroksittain vuosille e.from−3…e.to, `fixed`-tilassa ja v0.7:n laatusäännöllä.
    - `firstSignal(p, e.from, e.to)` lasketaan profiilille. Profiilin on sisällettävä vähintään 5 sarjaa.
    - B3:ssa puuttuva signaali missä tahansa kolmesta kerroksesta tarkoittaa luokkaa "ei testattavissa".
    - B4:ssä puuttuva signaali "Työ ja tuotanto" -kerroksessa tarkoittaa luokkaa "ei testattavissa". Muiden kerrosten puuttuva signaali lasketaan myöhemmäksi.

## Tulokset (ajo 13.12.2026)

Ajettu rekisteröinnin (7d68e26) ja täsmennysten (d48669a) jälkeen. Tulokset ovat tiedostossa `src/data/kriisilinssi.json`, ja testi `src/lib/kriisilinssi.test.ts` tarkistaa alla mainitut luvut.
- Osa A: `python3 -I scripts/kriisilinssi/build.py <GMD_2026_09.dta>`. Tarkistussumma täsmäsi.
- Osa B: `node scripts/kriisilinssi/osa-b.mjs`.

### Osa A (tarkistettu datasta)

**Aineisto ja ryhmät:**
- 85 korkean tulotason maata, joista 83:lta löytyi vähintään yksi kelvollinen jakso.
- 750 taantumajaksoa: F 120, N 573 ja P 57 (57 maata).
- N jakautuu ryhmiin U 141 ja K 276. 156 N-jaksolta puuttui vienti- tai kulutustieto.

| Nro | Ryhmät | n | Mediaanit | p | q | Luokka |
|---|---|---|---|---|---|---|
| A1 S | F / N | 120 / 573 | 5,18 / 3,51 % | 0,038 | 0,047 | tukee |
| A2 K | F / N | 120 / 566 | 4 / 3 v | 0,038 | 0,047 | tukee |
| A3 J | F / N | 120 / 573 | −0,104 / −0,063 | 0,001 | 0,003 | tukee |
| A4 T | F / N | 81 / 258 | 3,93 / 1,72 %-yks. | 0,0001 | 0,0005 | tukee |
| A5 V | F / N | 112 / 420 | 7,61 / 3,09 %-yks. | 0,0002 | 0,0007 | tukee |
| A6 C | U / K | 141 / 276 | 0,224 / 0,137 | 0,69 | 0,76 | ei tue (väärä suunta, kaksisuuntainen q 0,62) |
| A7 Tt | U / K | 79 / 157 | 0,645 / 0,604 | 0,76 | 0,76 | ei tue (väärä suunta, kaksisuuntainen q 0,62) |
| A8 J | U / K | 141 / 276 | −0,083 / −0,061 | 0,028 | 0,047 | tukee |
| A9 K (t…t+5) | P / F | 57 / 120 | 2 / 4 v | 0,006 | 0,013 | tukee |
| A10 \|J\| | P / F | 57 / 120 | 0,054 / 0,122 | 0,0001 | 0,0005 | tukee |

**Arkkityyppien arviot kirjattujen sääntöjen mukaan:**
- **Arkkityyppi 2 (luotto- ja pankkikriisi): tukee** (5/5). Tulos toistaa kirjallisuuden tunnetun havainnon.
- **Arkkityyppi 3 (ulkoinen kysyntäsokki): kaatuu.** A6 ja A7 ovat "ei tue", A8 "tukee". Ulkoisissa taantumissa kulutus ei ollut puskuroidumpaa eikä työttömyys joustanut vähemmän; molemmat erot olivat päinvastaiseen suuntaan, mutta eivät merkitseviä. Ainoa toteutunut osa on, että ura jäi selvemmin alle aiemman (L-muoto).
- **Arkkityyppi 1 (fyysinen, tässä vain pandemia): tukee.** P-taantumat palautuivat lähtötasolle nopeammin ja jättivät pienemmän jäljen kuin pankkikriisit.

**Herkkyystarkastelut.** Ne eivät muuta luokkia.
- Arkkityypit 1 ja 2 saavat tuen kaikissa neljässä tarkastelussa.
- Arkkityyppi 3 kaatuu tarkasteluissa 1950-, valuutta- ja velkakriisit pois sekä vientiraja 10 %.
- Arkkityyppi 3 saa tuen vain, kun käytetään kokonais-BKT:tä: silloin A6 on "tukee" ja A8 "tukee", mutta A7 "ei tue".

**Suomi:**
- Suomen jakso 2008 kuuluu sääntöjen mukaan ryhmään **U** eli ulkoiset taantumat. Sen luvut ovat S 8,5 %, ei toipumista 10 vuodessa (K = 11), J −0,23, T 2,1 %-yks., V +26 %-yks. ja C 0,33.
- Jakso 1989 on F: S 11,4 %, K 8, J −0,24 ja T 13,6 %-yks.
- Pohjoismaiden kaikki jaksot ovat JSON-tiedoston kentässä `pohjoismaat`.

**Varaukset (tulkinta):**
- P-ryhmä on yksi maailmanlaajuinen tapahtuma, joka on havaittu 57 maassa. Jaksot eivät ole toisistaan riippumattomia, ja niihin liittyi poikkeuksellinen yhteinen finanssipoliittinen tuki. Permutaatiotesti olettaa riippumattomuuden, joten A9:n ja A10:n p-arvot ovat todellista pienempiä. Tulos kertoo, että pandemiataantuma erosi pankkikriiseistä. Se ei osoita, että fyysiset sokit yleensä olisivat V-muotoisia.
- C on suhdeluku, jonka nimittäjä voi olla hyvin pieni. Jakauma on siksi pitkähäntäinen, ja mediaani on sen ainoa järkevä tiivistys.
- Arkkityypin 3 kaatuminen koskee tässä kirjattua operationalisointia: ulkoinen = viennin lasku t → t+1. Rakennemuutosta (Suomen elektroniikka ja metsäteollisuus 2008–2015) tämä määritelmä ei tavoita erikseen.

### Osa B (tarkistettu datasta, kuvaileva)

| Ennuste | Skannerikelpoiset (ensisijainen) | Kaikki valitut (herkkyys) |
|---|---|---|
| B1 Laajuus | ei sovi (poikkeuksellisia kerroksia 0 / 0) | sopii (2 / 1) |
| B2 Epäsymmetria | ei testattavissa | sopii (24,7 > 19,5) |
| B3 Järjestys 1990 | ei testattavissa | ei sovi (Työ ja Toimeentulo 1990, Julkinen talous 1991) |
| B4 Järjestys 2008 | ei sovi (Toimeentulo 2008, Työ 2009) | ei sovi (sama) |

- **Skannerikelpoiset sarjat:**
  - Testattavia kerroksia oli 1990-luvun lamassa kolme ja finanssikriisissä kolme.
  - Tavallisten jaksojen 95. persentiili oli niissä kaikissa 100 %, joten iskuosuus ei voinut ylittää sitä.
  - Mittari ei siis tällä aineistolla erottele kriisiä tavallisesta jaksosta. Tämä on sama havainto kuin korjausdokumentissa: |d| ≥ 2 täyttyy tavallisilla jaksoilla usein.
- **Kaikki valitut sarjat:**
  - Poikkeuksellisia kerroksia olivat 1990-luvulla Työ ja tuotanto (90,5 % > 77,8 %) sekä Julkinen talous ja rahoitus (82,9 % > 81,5 %).
  - Vuonna 2008 poikkeuksellinen oli vain Työ ja tuotanto (81,0 % > 71,0 %).
- **Johtopäätös:** osa B ei sääntöjen mukaan lisää painoa. Ensisijaisessa aineistossa se on enimmäkseen "ei testattavissa", ja järjestysennusteet B3 ja B4 eivät sovi kummassakaan aineistossa. Arkkityyppiä 3, joka kaatui osassa A, osa B ei myöskään pelasta: B2 sopii vain herkkyysaineistossa.

### Johtopäätös ja seuraukset sivustolle

- **Arkkityyppi 2:** "Hissillä kellariin" on tuettu. Rahoituskriisitaantumat ovat syvempiä ja pidempiä, jättävät suuremman jäljen ja nostavat työttömyyttä ja velkaa enemmän. Tulos toistaa tunnetun havainnon, joten se on toisto, ei löytö.
- **Arkkityyppi 3:** "Hiipuva tasanko" kaatui rekisteröidyssä muodossaan. Sivuston teksteissä se merkitään kaatuneeksi. Jäljelle jää kuvaileva havainto, ettei ura palannut, mutta ei väitettä puskuroiduista kotitalouksista tai vähäisestä työttömyysvaikutuksesta.
- **Arkkityyppi 1:** Tuki koskee vain pandemiaa. Sotien ja nälkävuosien osalta arkkityyppi on yhä Suomen aineiston varassa ja siten tutkiva.

## Muutos 13.12.2026: tulokset sivustolle

- **Sijainti:** Skannerin "Kriisin jälki" -näkymään (`/skanneri?nakyma=jalki`) lisättiin osio "Kolmesta kriisityypistä kaksi sai tukea, yksi kaatui".
- **Toteutus:** osio on `src/components/CrisisArchetypes.tsx`. Sen tekstit johdetaan tiedostosta `src/data/kriisilinssi.json` (`src/lib/kriisilinssi.ts`), ja testi `src/lib/kriisilinssi.test.ts` tarkistaa luokat ja lainatut luvut.
- **Arkkityyppi 3** merkitään kaatuneeksi rekisteröinnin mukaisesti. Sivu kertoo, että Suomen 2008 luokittui ulkoiseksi taantumaksi, mutta tyyppi ei eroa muista kotitalouksien puskurin osalta.
- **Arkkityyppi 1:** tuki rajataan pandemiaan, ja sotien ja nälkävuosien osuus merkitään tutkivaksi.
