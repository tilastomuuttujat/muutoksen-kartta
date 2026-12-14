# Kriisien jälkeinen sopeutuminen Pohjoismaissa 1921–2024 – ennakkorekisteröinti

Kirjattu 13.12.2026 ennen ensimmäistä ajoa. Säännöt ovat kiinteät. Jos niitä muutetaan, muutos
kirjataan loppuun uutena päivättynä merkintänä, eikä vanhoja merkintöjä tai tuloksia poisteta.

## Kysymys

Julkisessa keskustelussa toistuu väite, että Suomen julkinen talous ei sopeudu kriisin jälkeen:
alijäämä jää päälle, velka nousee portaittain eivätkä menot palaa. H75 (docs/naytto-rekisteri.md)
testasi väitettä kahdella kriisillä (2009 ja 2020) ja kumosi sen. Tässä sama kysymys testataan
kaikilla Pohjoismaiden taantumilla, joista on julkisen talouden tiedot vuodesta 1921.

Testattava väite: **Suomen julkinen talous sopeutuu kriisin jälkeen heikommin kuin Ruotsin, Tanskan
ja Norjan.** Se jaetaan neljään ennusteeseen:

| Nro | Ennuste |
|---|---|
| S1 | Rahoitusjäämä jää kriisin jälkeen pysyvästi heikommaksi Suomessa kuin muissa (H75 yleistettynä). |
| S2 | Suomi palauttaa pienemmän osan kriisin aikaisesta heikkenemisestä. |
| S3 | Velkasuhde nousee kriisin yli enemmän Suomessa. |
| S4 | Menosuhde jää kriisin jälkeen koholle enemmän Suomessa. |

## Mitä on jo nähty (rehellisyysvaraus)

- **H75 (2.12.2026):** kumottu. Suhdannekorjattu perusjäämä ilman sosiaaliturvarahastoja (AMECO,
  Eurostat) ei heikentynyt Suomessa kriiseissä 2009 ja 2020 enempää kuin Ruotsissa ja Tanskassa.
  Koko julkisella taloudella mitattuna Suomen menetys kriisissä 2009 näytti suurimmalta, koska
  työeläkerahastojen ylijäämä pieneni samaan aikaan. Suomen perusmenojen osuus BKT:sta nousi
  8,5 prosenttiyksikköä (Ruotsi 1,2, Tanska 4,3).
- **Kriisilinssi (13.12.2026):** Suomen jaksolle 2008 velkasuhteen muutos t…t+5 oli +26 %-yks.
  Pohjoismaiden jaksojen V-luvut ovat tiedostossa `src/data/kriisilinssi.json`.
- **Keskustelussa 13.12.2026** luettiin Suomen GMD-rahoitusjäämä (`gen_govdef_gdp`) vuosilta 1938,
  1950, 1973, 1990, 2008, 2015 ja 2024: −1,5, −0,3, +4,5, +5,3, +4,2, −2,4 ja −4,3 % BKT:sta.
  Muiden maiden rahoitusjäämiä tai Suomen kriisijaksojen laskelmia ei ole tehty.
- Vuosien 2008–2016 osalta tulos on siis osin ennakoitavissa H75:stä. Uutta tietoa tuovat
  1920-, 1950–1980- ja 1990-luvun jaksot.

## Aineisto

- **Lähde:** Global Macro Database, julkaisu 2026_09, Tursosta sarjat `gmd.2026_09.nordic.*`.
  - Arvot tarkistettiin 13.12.2026 tiedostoa `GMD_2026_09.dta` vastaan (ks.
    docs/pitka-erkaantuminen.md).
- **Maat:** Suomi, Ruotsi, Tanska ja Norja.
  - Norjan jaksot ovat mukana vain, jos t+8 < 1975. Öljytulot ja vuodesta 1996 öljyrahasto
    muuttavat Norjan julkisen talouden luonteen.
- **Vuodet:** 1918–2024. Vuotta 2025 ei käytetä, koska se on GMD:ssä arvio.

### Muuttujat

| Tunnus | Muuttuja | Kuvaus |
|---|---|---|
| B | `gen_govdef_gdp` | Julkisyhteisöjen rahoitusjäämä, % BKT:sta |
| Bv | `cgovdef_gdp` | Valtion rahoitusjäämä, % BKT:sta |
| X | `gen_govexp_gdp` | Julkisyhteisöjen menot, % BKT:sta |
| Rv | `gen_govrev_gdp` | Julkisyhteisöjen tulot, % BKT:sta (kuvaileva) |
| V | `gen_govdebt_gdp` | Julkisyhteisöjen velka, % BKT:sta |
| — | `rgdp_pc` | Reaalinen BKT asukasta kohden (taantumajaksojen tunnistus) |

### Merkkisääntö

- GMD:n selite on "Deficit as % of GDP", mutta Suomen arvot ovat rahoitusjäämiä (+ = ylijäämä).
  Esimerkiksi 2008 +4,2 ja 2024 −4,3 vastaavat Tilastokeskuksen lukuja.
- Ennen ajoa tarkistetaan, että B(2007) > 0 kaikilla neljällä maalla. Kaikki ajoivat silloin
  ylijäämää. Jos jonkin maan merkki on päinvastainen, sen sarja käännetään ja asia kirjataan.

### Kaksi mittaria, sillä työeläkerahastot vääristävät

- B sisältää sosiaaliturvarahastot. Suomen työeläkerahastojen ylijäämä on suuri ja pienenee
  väestön ikääntyessä, mikä näkyy Suomen heikkenemisenä ilman kriisiäkin (H75).
- Bv (valtio) ei sisällä työeläkerahastoja, mutta se ei sisällä myöskään kuntia.
- S1 ja S2 arvioidaan molemmilla mittareilla (ks. tulkintasäännöt).

## Taantumajaksot

- **Huippuvuosi t:** kriisilinssin säännöillä. rgdp_pc laskee vuodesta t vuoteen t+1, eikä laskenut
  vuonna t. Saman maan huippujen väli on vähintään 3 vuotta.
- **Syvyys:** S = 100 × (1 − min rgdp_pc(t…t+3) / rgdp_pc(t)) ≥ 2 %.
- **Ikkuna:** vuosien t−3…t+8 on oltava aineistossa, eikä mikään niistä saa olla sotavuosi
  (1914–1919, 1939–1947).
  - Mukaan tulevat siis huiput t = 1921–1930 ja 1951–2016.
  - Pandemia 2020 raportoidaan erikseen kuvailevana (t+4 = 2024).
- **Puuttuvat tiedot:** jos mittarin vuosia puuttuu, jakso poistetaan vain siitä vertailusta, ja n
  raportoidaan.

## Mittarit jaksolle

- **Lähtötaso:** pre = keskiarvo B(t−3…t−1).
- **S1 Pysyvä muutos:** M = keskiarvo B(t+6…t+8) − pre. Negatiivinen tarkoittaa heikompaa
  rahoitusjäämää kuin ennen kriisiä.
- **S2 Palautusosuus:**
  - Isku: D = min B(t…t+3) − pre.
  - P = (keskiarvo B(t+6…t+8) − min B(t…t+3)) / (−D).
  - Lasketaan vain, jos D ≤ −1,0 %-yks.
  - P = 1 tarkoittaa täyttä palautumista ja P < 0 lisäheikkenemistä.
- **S3 Velan nousu:** V8 = V(t+8) − V(t−1).
- **S4 Menojen nousu:** X8 = keskiarvo X(t+6…t+8) − keskiarvo X(t−3…t−1).
  - Sama tulojen erotus (Rv) raportoidaan kuvailevana.

## Testi ja tulkintasäännöt

- **Tunnusluku:** Suomen jaksojen mediaani miinus muiden maiden jaksojen mediaani, ennusteen
  suuntaan:
  - S1 ja S2: Suomi pienempi
  - S3 ja S4: Suomi suurempi.
- **Merkitsevyys:** permutaatiotesti, jossa jaksojen merkinnät (Suomi / muu) sekoitetaan 10 000
  kertaa. Testi on yksisuuntainen, ja siemen on 20261214.
- **Ei testattavissa:** alle 4 Suomen jaksoa tai alle 8 vertailujaksoa.
- **Luokat ja kynnykset:**

| Ennuste | Tukee | Kumoaa | Muuten |
|---|---|---|---|
| S1 | Ero ≤ −1,0 %-yks. ja p < 0,10 | Ero ≥ 0 | ei ratkea |
| S2 | Ero ≤ −0,20 ja p < 0,10 | Ero ≥ 0 | ei ratkea |
| S3 | Ero ≥ +5 %-yks. ja p < 0,10 | Ero ≤ 0 | ei ratkea |
| S4 | Ero ≥ +1,0 %-yks. ja p < 0,10 | Ero ≤ 0 | ei ratkea |

- **S1 ja S2 kahdella mittarilla:** ennuste lasketaan sekä B:llä että Bv:llä.
  - Ennusteen luokka on "tukee" vain, jos se on "tukee" molemmilla.
  - Se on "kumoaa", jos se on "kumoaa" molemmilla.
  - Muuten luokka on "ei ratkea".
- **Kokonaisarvio väitteelle:**
  - **Tukee:** S1 tukee, lisäksi vähintään yksi S2–S4 tukee, eikä yksikään kumoa.
  - **Kaatuu:** S1 kumoaa, tai vähintään kaksi ennusteista S1–S4 kumoaa.
  - **Kesken:** muut tapaukset.
- **Pieni otos:** Suomen jaksoja on todennäköisesti 4–7, joten permutaatiotestin teho on heikko.
  Siksi kumoaminen perustuu suuntaan, ei merkitsevyyteen.

## Herkkyystarkastelut

Herkkyystarkastelut raportoidaan, mutta ne eivät muuta luokkia.
1. **Kasvun vaikutus.** Rahoitusjäämää ei ole suhdannekorjattu, joten hidas toipuminen heikentää sitä
   politiikasta riippumatta.
   - Kaikista jaksoista sovitetaan M = a + b × J + virhe. J on kriisilinssin jälki
     (ln rgdp_pc(t+5) miinus aiemman uran ennuste).
   - S1 toistetaan jäännöksillä.
2. Norjan kaikki jaksot mukana.
3. Pysyvä taso aiemmin: keskiarvo t+4…t+6.
4. Ei syvyysrajaa (S > 0).
5. Vain sodanjälkeiset jaksot (t ≥ 1951).

## Mitä tulos ei tarkoita

- Rahoitusjäämän kehitys kriisin jälkeen riippuu kriisin luonteesta, kasvusta, korkotasosta ja
  päätöksistä. Testi ei erottele niitä, paitsi kasvun osalta herkkyystarkastelussa 1.
- GMD:n julkisen talouden historialliset sarjat on koottu eri lähteistä, ja määritelmät
  vaihtelevat ajan myötä. Vanhimmat jaksot ovat epävarmimpia.
- Menosuhteen nousu voi johtua BKT:n hitaasta kasvusta eikä menojen kasvusta (vrt. H62).
- Kumoutuminen ei osoita, että päätöksenteko olisi ollut hyvää. Se osoittaa vain, ettei Suomen
  sopeutuminen eroa naapurimaista tällä mittarilla.

## Toteutus ja tulosten käyttö

- Sama haku kuin pitkässä erkaantumisessa: `scripts/gmd-pohjoismaat/fetch.py` →
  `scan-data/gmd-pohjoismaat.json` (ei repoon).
- `scripts/gmd-pohjoismaat/kriisisopeutuminen.py` laskee tulokset tiedostoon
  `src/data/kriisisopeutuminen.json`.
- `src/lib/kriisisopeutuminen.test.ts` tarkistaa tähän dokumenttiin lisättävät luvut.
- Tulokset lisätään tämän dokumentin loppuun ja H75:n jatkoksi docs/naytto-rekisteri.md:hen.
  Sivustolle niitä viedään vasta erillisellä päätöksellä.

## Täsmennys ennen ajoa (14.12.2026)

Kirjattu ennen ajoa. Mitään tuloksia ei ole laskettu.

1. **Aineistotiedosto.** Laskenta lukee repoon tallennettua poimintaa
   `src/data/pohjoismaat-macro.json`, ei Tursoa (ks. docs/pitka-erkaantuminen.md, täsmennys 1).
   - Muuttujat ovat tiedoston nimillä: `gen_govdef_GDP` (B), `cgovdef_GDP` (Bv),
     `gen_govexp_GDP` (X), `gen_govrev_GDP` (Rv), `gen_govdebt_GDP` (V) ja `rGDP_pc`.
   - Poiminnan dokumentti nimeää rahoitusjäämän "ylijäämäksi tai alijäämäksi". Se on sama asia
     kuin tässä kirjattu merkkisääntö (+ = ylijäämä). Tarkistus B(2007) > 0 tehdään silti.
   - Skripti on `scripts/gmd-pohjoismaat/kriisisopeutuminen.py`. Hakua ei tarvita.
2. **Vuosi 2025.** Aiempi perustelu oli epätarkka. GMD merkitsee näissä maissa ennusteeksi
   vuodelta 2025 vain Norjan velkasarjat. Vuosi 2025 jätetään silti pois, koska poiminta päättyy
   vuoteen 2024. Säännöt eivät muutu.

## Tulokset (ajo 14.12.2026)

Ajettu rekisteröinnin (dce1378) ja täsmennyksen (35db975) jälkeen komennolla
`python3 -I scripts/gmd-pohjoismaat/kriisisopeutuminen.py`. Tulokset ovat tiedostossa
`src/data/kriisisopeutuminen.json`, ja `src/lib/kriisisopeutuminen.test.ts` tarkistaa alla
lainatut luvut.

### Esitarkistus ja toteutustulkinnat

- **Merkkisääntö:** B(2007) oli Suomella +5,1, Ruotsilla +3,4, Norjalla +16,8 ja Tanskalla +5,3.
  Yhtään sarjaa ei käännetty.
- **Permutaatiotesti:** p = (1 + osumat) / 10 001.
- **Kahden mittarin ennuste:** jos S1 tai S2 on "ei testattavissa" molemmilla mittareilla, luokka on
  "ei testattavissa". Muuten noudatetaan kirjattua sääntöä. Tämä tarkennus tehtiin ajon aikana,
  kun S2 osoittautui testikelvottomaksi. Se ei muuta kokonaisarviota, koska kumpikaan luokka ei tue
  eikä kumoa.
- **Herkkyys 1:** regressio sovitettiin kaikkiin jaksoihin, joissa M on määritelty. Jäännöksiin
  sovellettiin S1:n sääntöä.
- **Suomen jakso 1929:** julkisyhteisöjen ja valtion rahoitusjäämä ovat GMD:ssä samat, joten
  B = Bv.

### Jaksot (tarkistettu datasta)

12 jaksoa:
- Suomi: 1929, 1989, 2008 ja 2011.
- Ruotsi: 1930, 1989 ja 2007.
- Tanska: 1923, 1973 ja 2007.
- Norja: 1923 ja 1930.

Kriisilinssin rajaus vuoteen t+8 < 1975 poisti Norjan myöhemmät jaksot.

### Ennusteet (tarkistettu datasta)

| Ennuste | Suomi (mediaani, n) | Muut (mediaani, n) | Ero | p | Luokka |
|---|---|---|---|---|---|
| S1 B, %-yks. | −4,27 (4) | −1,14 (8) | −3,12 | 0,24 | ei ratkea |
| S1 Bv, %-yks. | −2,80 (4) | −0,58 (8) | −2,22 | 0,26 | ei ratkea |
| S2 B / Bv | 0,22 (3) / 0,23 (2) | 0,38 (6) / 0,24 (6) | – | – | ei testattavissa |
| S3 V8, %-yks. | +23,9 (4) | +7,0 (8) | +17,0 | 0,13 | ei ratkea |
| S4 X8, %-yks. | +4,49 (4) | +1,06 (8) | +3,43 | 0,29 | ei ratkea |

- **Luokat:** S1 ei ratkea, S2 ei testattavissa, S3 ei ratkea, S4 ei ratkea.
- **Kokonaisarvio: kesken.**
  - Kaikki erot ovat väitteen suuntaisia ja suurempia kuin kirjatut kynnykset.
  - Suomen jaksoja on kuitenkin vain neljä, eikä mikään ero ole merkitsevä (p < 0,10).
- **Suomen jaksot:**

  | Jakso | M (B) | Velka t−1 → t+8 | Menot |
  |---|---|---|---|
  | 1989 | −6,9 | +35,7 | +12,1 |
  | 2008 | −6,3 | +32,6 | +8,3 |
  | 2011 | −0,5 | +15,2 | +0,7 |
  | 1929 | −2,2 | −1,1 | −0,8 |

  Vertailun suurin jakso on Tanska 1973: M −6,9, velka +41,5 ja menot +16,5.

### Herkkyystarkastelut (eivät muuta luokkia)

1. **Kasvun vaikutus: S1 kumoaa molemmilla mittareilla.**
   - Kaikissa jaksoissa M = 2,2 + 39,2 × J. Kun kriisin BKT-jälki on 10 % syvempi, rahoitusjäämä on
     noin 3,9 %-yks. heikompi.
   - Jäännöksillä Suomen mediaani on +0,52 ja muiden +0,08 (B), sekä +2,69 ja +0,75 (Bv).
   - Suomen rahoitusjäämä jäi siis kriisin jälkeen paremmaksi kuin sen BKT:n jäljen perusteella
     olisi odotettu.
2. **Norjan kaikki jaksot:** S3 tukee (+21,4 %-yks., p 0,091). Kokonaisarvio on kesken.
3. **Pysyvä taso t+4…t+6:** kaikki "ei ratkea", kokonaisarvio kesken.
4. **Ei syvyysrajaa:** Suomen jaksoja 7 ja vertailujaksoja 16. Kaikki "ei ratkea", kokonaisarvio
   kesken.
5. **Sodanjälkeiset:** vertailujaksoja on 4, joten ei testattavissa.

### Pandemia 2020 (kuvaileva)

| Maa | B 2017–2019 → 2023–2024 | Velka 2019 → 2024 |
|---|---|---|
| Suomi | −0,8 → −3,6 | 65,3 → 82,4 |
| Ruotsi | +0,8 → −1,3 | 36,0 → 34,2 |
| Tanska | +2,3 → +3,9 | 38,3 → 30,5 |
| Norja | +6,2 → +14,3 | 39,0 → 52,8 |

### Johtopäätös

- **Kokonaisarvio: kesken.**
  - Suomessa rahoitusjäämä heikkeni kriisien jälkeen enemmän, velka nousi enemmän ja menosuhde jäi
    korkeammaksi kuin vertailumaissa. Ero on suuri, mutta se perustuu neljään jaksoon, eikä se ole
    tilastollisesti erotettavissa sattumasta.
- **Herkkyys 1 (tulkinta):** kun kriisin BKT-jälki otetaan huomioon, ero häviää ja kääntyy.
  - Tämä sopii H75:n tulokseen. Suhdannekorjattuna Suomen perusjäämä ei heikentynyt naapureita
    enemmän.
  - Suomen heikompi julkinen talous kriisien jälkeen näyttää seuraavan heikommasta kasvusta, ei
    poikkeuksellisesta finanssipoliittisesta reaktiosta.
  - Samanaikaisuus ei osoita syy-yhteyttä kumpaankaan suuntaan.
