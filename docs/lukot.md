# Lukkojen ajoitus taaksepäin (kirjattu 3.12.2026 ennen laskentaa)

Päätöksen pitkä kaari (/paatokset) nimeää jokaiselle päätökselle "nykyisen lukon". Lukon vuosi
on tähän asti ollut kartan ilmiön vuosi. Tämä analyysi tunnistaa vinouman ja lukon ajankohdan
datasta taaksepäin. Säännöt kirjataan ennen laskentaa. Tulokset ja muutokset lisätään tämän
tiedoston loppuun, eikä aiempaa tekstiä muokata.

Ennen kirjausta sarjoista on katsottu vain saatavuus (alku- ja loppuvuodet), ei arvoja.
Kirjoittajalla on ennakkotietoa joistakin tasoista, esimerkiksi Suomen kotitalousvelasta
suhteessa BKT:hen. Ne mainitaan kohdassa "Ennakkotieto", eikä niiden perusteella valita
mittaria tai suuntaa.

## Käsitteet

- **Käytävä C(t):** Ruotsin, Tanskan ja Norjan saatavilla olevien arvojen pienin ja suurin
  arvo vuonna t. Vähintään kaksi naapuria tarvitaan.
- **Ulkopuolella:** Suomi on käytävän ulkopuolella kirjatulla puolella eli alempana kuin
  pienin tai ylempänä kuin suurin naapuri.
- **Vinouma alkaa:** ensimmäinen vuosi, jolloin Suomi on ulkopuolella. Jos se on ulkopuolella
  jo ensimmäisenä havaintovuonna, tulos on "jo mittauksen alussa".
- **Lukko:** viimeinen yhtäjaksoinen ulkopuolinen jakso, joka ulottuu viimeiseen
  havaintovuoteen ja kestää vähintään 10 vuotta.
  - Yksittäinen vuosi käytävän sisällä ei katkaise jaksoa, jos sitä edeltää ja seuraa
    ulkopuolinen vuosi.
  - Lukon vuosi on jakson ensimmäinen vuosi. Jos jakso alkaa ensimmäisestä havaintovuodesta,
    tulos on "lukko jo mittauksen alussa".
  - Jos viimeinen jakso on alle 10 vuotta, tulos on "vinouma, ei lukkoa". Jos Suomi on
    viimeisenä vuonna käytävän sisällä, tulos on "ei lukkoa nyt".
- **Syvyys:** etäisyys käytävän lähimpään reunaan lukkojakson aikana. Sovitetun suoran
  muutos jakson alusta loppuun suhteessa keskimääräiseen etäisyyteen:
  - yli +25 %: "syvenee"
  - alle −25 %: "kapenee"
  - muuten: "pysyy".
- **Vertailu naapureihin:** sama sääntö jokaiselle naapurille suhteessa kolmeen muuhun maahan
  (Suomi mukana), kummallakin puolella. Suomen lukko on "poikkeuksellinen", jos sen pituus
  ylittää jokaisen naapurin pisimmän loppuun ulottuvan ulkopuolisen jakson.
- **Järjestys päätökseen nähden:**
  - Jos sarja alkaa päätöksen jälkeen, tulos on "ei arvioitavissa".
  - Muuten verrataan vinouman alkua päätösvuoteen.
- **Ero toimitukselliseen lukon vuoteen:** datasta saatu lukon vuosi miinus kaaren
  lukko-vaiheen vuosi.

## Lukot ja mittarit

| Kaari | Lukon mittari | Lähde | Puoli | Sarja |
|---|---|---|---|---|
| Pientilallisuus ja asuttaminen | Kaupunkiväestön osuus, % | Gapminder Systema Globalis (Maailmanpankki), urban_population_percent_of_total | alempana | 1960– |
| Työeläkejärjestelmä | Vanhuusmenot, % BKT:sta | Eurostat gov_10a_exp, GF1002, S13, TE | ylempänä | 1995/2001– |
| Päivähoito vai kotihoidon tuki | Alle 3-vuotiaat varhaiskasvatuksessa, % (100 − H0) | Eurostat ilc_caindformal | alempana | 2005– |
| Peruskoulu ja korkeakouluverkko | Korkea-asteen tutkinto 25–34-vuotiailla, % | Eurostat edat_lfse_03, ED5-8 | alempana | 1995– |
| Arava ja omistusasuminen | Omistusasujien osuus väestöstä, % | Eurostat ilc_lvho02, OWN | ylempänä | 2003/2004– |
| Terveydenhuollon kahtiajako | Hoidon saamatta jääminen (hinta, matka tai jono), alin miinus ylin tuloviidennes, %-yks. | Eurostat hlth_silc_08, TXP_TFAR_WLIST, 16+ | ylempänä | 2009– (2008 pudotetaan menetelmäkatkoksen vuoksi) |
| Rahoitusmarkkinoiden vapauttaminen | Kotitalouksien velka, % BKT:sta | Eurostat tipspd22, S14_S15, F3_F4 | ylempänä | 1995–, vain Ruotsi ja Tanska (Norjaa ei ole) |
| Valtio teollisuuden veturina | – | Ei vertailukelpoista sarjaa | – | ei testattu |
| Kansalaisyhteiskunta ja osuustoiminta | – | Ei vertailukelpoista sarjaa | – | ei testattu |

- **Ennakkotieto:**
  - Suomen kotitalousvelka suhteessa BKT:hen on tiettävästi Ruotsia ja Tanskaa matalampi.
    Mittari ja puoli on silti kirjattu kaaren väitteen mukaan (velkaantuminen lukkona).
  - Norjan omistusasumisaste on tiettävästi korkea.
- **Menetelmäkatkokset, jotka raportoidaan tulosten yhteydessä:**
  - ISCED 2011 vuonna 2014 (koulutus)
  - Eurostatin työvoimatutkimus 2021 (koulutus)
  - EU-SILC 2008 (terveys, pudotettu)
- Toimitukselliset kaaret ja niiden vuodet eivät muutu tämän tuloksen perusteella
  automaattisesti. Datasta saadut vuodet näytetään niiden rinnalla.

## Toteutus

scripts/lukot/build.py → src/data/lukot.json. Sivulla /paatokset lasketut vuodet näytetään
erikseen toimituksellisista (ontto merkki = laskettu). Säännöt ovat src/lib/paatokset.ts:ssä,
ja testit tarkistavat tulokset.
