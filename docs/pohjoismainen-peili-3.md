# Pohjoismainen peili 3 – säännöt

Kirjattu 15.12.2026 ennen sivun rakentamista. Peili 3 on **lukunäkymä**: se kokoaa peilien 1 ja 2 käyrät,
tapahtumat ja tulkintapaneelin yhdelle näytölle. Uutta laskentaa on vähän: kaikki, mitä ei alla erikseen
mainita, noudattaa docs/pohjoismainen-peili-2.md:tä (aineisto, muunnokset, teema- ja ryhmäkäyrät, tasoitus,
tapahtumat, lähellä-sääntö, perustaso, käyrän muutos, sarjat muutoksen takana, suurimmat muutokset).
Myöhemmät muutokset lisätään loppuun päivättyinä. `/pohjoismainen-peili` ja `/pohjoismainen-peili-2` säilyvät.

## Mitä otetaan kummastakin

| Osa | Lähde | Peili 3:ssa |
| --- | --- | --- |
| 153 sarjan teema- ja ryhmäkäyrät, tasoitus, kaartuva viiva | peili 2 | sellaisenaan |
| Tapahtumakaistat (kriisit ja sokit, uudistukset ja päätökset, pitkät muutokset, lait) | peili 2 | sellaisenaan |
| Hallitukset | peili 1 ja 2 | oma kaista nimineen; valitun vuoden hallitus näkyy aina vuoden otsikossa |
| Pankkikriisit neljässä maassa (JST R6 `crisisJST`) | peili 1 | oma kaista, rivi kullekin maalle |
| Poikkeamapallot käyrillä | peili 1 | sääntö alla |
| "Kuhunkin erikseen" -verrokkitila | peili 1 | sääntö alla, vain teemakäyrille |
| Tulkintapaneeli (käyrän muutos, sarjat muutoksen takana, tapahtumat, perustaso) | peili 2 | välilehdillä |
| Kokonaiskäyrä arvotetuista mittareista | peili 1 | **ei mukana**: peili 2:n sarjat ovat arvottamattomia, eikä niitä summata |

## Näkymä

- Leveällä näytöllä (vähintään 1024 px) sivu täyttää ikkunan eikä vieritä: vasemmalla käyrien valinta,
  keskellä käyrät ja kaistat koko jäljellä olevassa korkeudessa, oikealla tarkasteluvuoden paneeli. Pitkät
  luettelot vierivät omassa laatikossaan.
- Kapealla näytöllä osat ovat allekkain samassa järjestyksessä.
- Vuoden voi valita napauttamalla tai vetämällä kuvaa, nuolinäppäimillä (PageUp/PageDown 10 v) tai
  pikavalinnoista. Valinnat tallentuvat osoitteeseen.

## Poikkeamapallot (peili 1:n sääntö teemakäyrille)

- Muutos Δ lasketaan kuten peili 2:ssa vuosittaisista arvoista (ka. t+1…t+5 − ka. t−5…t−1, vähintään 3
  havaintoa kummassakin).
- Vuosi on poikkeuksellinen, kun |Δ| on suurempi kuin saman käyrän muutosten 90. persentiili (järjestysluku
  floor(0,9 n)). Peräkkäiset saman suunnan vuodet yhdistetään jaksoksi, ja pallo piirretään suurimman |Δ|:n
  vuodelle. Pallon koko kasvaa harvinaisuuden mukaan (osuus käyrän vuosista, joilla |Δ| on pienempi).
- Pallot ovat käyrän omasta historiasta laskettuja; ne eivät kerro syystä.

## Kuhunkin erikseen

- Teemakäyrä lasketaan erikseen Suomi–Ruotsi- ja Suomi–Tanska-pareille (sekä Suomi–Norja, kun Norja on
  verrokeissa) samalla teemasäännöllä kuin peili 2:ssa. Kahden maan rivillä verrokkien vaihteluväli on yksi
  piste, joten skaalattu ero on Suomen ero tähän maahan jaettuna rivin omien erojen 90. persentiilillä.
- Viivat erotetaan viivatyylillä (Ruotsi yhtenäinen, Tanska katkoviiva, Norja pisteviiva).
- Ryhmäkäyrillä tilaa ei käytetä, koska ryhmät muodostetaan verrokkijoukon mukaan.

## Pankkikriisit

- Alkuvuodet tiedostosta src/data/pohjoismaat-taydennys.json (kenttä `kriisit`, JST R6, vuoteen 2020).
- Ne näkyvät omalla kaistallaan ja tarkasteluvuoden tapahtumaluettelossa (lähellä = alkuvuosi t−3…t+3),
  ja ne lasketaan perustasoon samoin kuin muut kriisit ja sokit.
- Muiden maiden kriisit ovat mukana, koska käyrä kuvaa eroa juuri niihin maihin.

## Mitä ei tehdä

- Tapahtumaa ei yhdistetä käyrän muutokseen viivalla, nuolella eikä sanalla "siksi". Paneelissa lukee aina
  "Samanaikaisuus, ei vaikutusarvio" ja perustaso.
- Ylempänä ei tarkoita parempaa. Värit ovat arvottamattomat.
- JST-sarjat ja pankkikriisit ovat CC BY-NC-SA 4.0 ja V-Dem CC BY-SA 4.0: lähde näkyy sivulla.

## Lisäys 15.12.2026: oletusvuosi

Kun osoitteessa ei ole vuotta, tarkasteluvuodeksi valitaan näkyvien käyrien suurin laskettu muutos
(sama `kaanteet`-lista kuin "Suurimmat muutokset"), ei viimeisintä vuotta: viimeisimmälle vuodelle
muutosta ei voi laskea (t+1…t+5 puuttuu), jolloin paneeli olisi avautuessaan tyhjä. Vuotta ei
koskaan valita tapahtumien perusteella.

## Lisäys 15.12.2026: Vapaa-aika-teema

Peili 3 käyttää peili 2:n teemoja, joten uusi Vapaa-aika-teema (säännöt: docs/pohjoismainen-peili-2.md,
lisäys 15.12.2026) näkyy myös täällä. Ryhmät ("Yhdessä liikkuvat") eivät muutu.

## Lisäys 17.12.2026: TTT:n visuaalisen version data

Peili 3 käyttää peili 2:n 17.12.2026 kirjattua lisäystä: julkisen talouden kolme teemaa (alijäämä
positiivisena), kymmenen TTT-teemaa ja kulttuurin ja urheilun merkkipaalut omalla kaistallaan. Merkkipaalut
ovat taustamerkintöjä, eivät tapahtumia perustason laskennassa. Teemaselitteet ohjeen
`docs/ohjeet/julkinen-talous-merkki-ja-teemajako.md` kohdan 5 mukaan. Säännöt: docs/pohjoismainen-peili-2.md.

## Lisäys 17.12.2026: Alkaen-painike suodattaa käyräluettelon

Käyttäjän pyynnöstä vasemman reunan luettelossa näytetään vain käyrät, joiden ensimmäinen havaittu vuosi on
ennen seuraavan Alkaen-painikkeen vuotta: 1850 → ennen 1900, 1900 → ennen 1950, 1950 → ennen 1990,
1990 → kaikki. Alkuvuosi näkyy nimen vieressä. Oletusvalinta ("Erottuvimmat 4") ja otsikon "Kauimpana
verrokeista nyt" lasketaan luettelon käyristä. Jo valittu käyrä, joka ei kuulu jaksoon, pysyy näkyvissä ja
luettelossa, jotta sen voi poistaa. Laskentaan suodatin ei vaikuta.

## Lisäys 18.12.2026: lähentyminen ja erkaantuminen (kirjattu ennen laskentaa)

Kysymys: kasvaako vai pieneneekö Suomen etäisyys verrokeista teemoittain? Peilin käyrä ei vastaa tähän
suoraan, koska teeman sisällä vastakkaisiin suuntiin poikkeavat sarjat kumoavat toisiaan.

Säännöt:

- **Etäisyys** E(t) on teeman (tai ryhmän) sarjojen skaalattujen erojen itseisarvojen keskiarvo,
  |k| (0…1). Sarjat ja kattavuussääntö ovat samat kuin käyrässä: vähintään puolet sarjoista ja
  vähintään 2 havaittu (min1-teemoissa 1). Rinnakkaiset sarjat eivät ole mukana. Vuosiarvot ilman tasoitusta.
- **Muutos** valitulle vuodelle t: E:n keskiarvo vuosilta t−4…t miinus keskiarvo vuosilta t−24…t−20
  (viiden vuoden jaksot 20 vuoden välein). Kummassakin jaksossa vähintään 3 havaittua vuotta, muuten
  "ei laskettavissa".
- **Luokitus:** muutos ≤ −0,15 = lähentynyt, ≥ +0,15 = erkaantunut, muuten ennallaan. Raja 0,15 on
  noin kuudesosa asteikosta; sitä ei säädetä tulosten perusteella.
- **Puoli vaihtui:** jos teemakäyrän (etumerkillisen) jaksokeskiarvot ovat eri puolilla nollaa ja
  kumpikin on itseisarvoltaan vähintään 0,1, merkitään "Suomi siirtyi verrokkien toiselle puolelle".
  Etäisyys voi tällöin pienentyä, vaikka Suomi vain ohittaa verrokit.
- Lähentyminen ei ole parempi eikä huonompi kuin erkaantuminen. Luokat esitetään arvottamattomin
  värein ja sanoin; samanaikaisuus ei ole vaikutusarvio.
- Kaikkien teemojen yhteistä etäisyyttä ei lasketa (peili 3:ssa ei ole kokonaiskäyrää).

Näyttö: peili 3:n paneeliin uusi välilehti "Lähentyminen" valitulle vuodelle: luettelon käyrät
ryhmiteltyinä (erkaantunut, ennallaan, lähentynyt), etäisyys ennen ja nyt sekä pieni etäisyyskäyrä
Alkaen-vuodesta. Tulokset kirjataan erikseen.

### Tulos 18.12.2026: lähentyminen ja erkaantuminen (säännöt yllä muuttamatta)

Vertailu 2000–2004 → 2020–2024, Ruotsi + Tanska (30 teemaa, 26 laskettavissa): etäisyys kasvoi 4,
pieneni 3, pysyi ennallaan 19.

- Kasvoi: Julkisen talouden tasapaino 0,33 → 0,80 (Suomi siirtyi verrokkien toiselle puolelle),
  Kysyntä ja ulkomaankauppa 0,36 → 0,58, Muuttoliike 0,31 → 0,50 (puoli vaihtui), Väestö 0,35 → 0,51.
- Pieneni: Vapaa-aika 0,68 → 0,45, Osaaminen 0,67 → 0,45, Tulonjako 0,79 → 0,59.
- Norja mukana: kasvoi 6 (tasapaino 0,10 → 0,97, ulkomaankauppa, Väestö, Verotus, Muuttoliike,
  Hyvinvointi), pieneni 5 (Viennin volyymi ja vaihtosuhde, Osaaminen, Palvelukauppa, Vapaa-aika,
  Teknologia), ennallaan 15.
- Aiemmat vuodet (Ruotsi + Tanska): 1970–1974 → 1986–1990 etäisyys kasvoi tasapainossa, vientisuunnissa ja
  sektorin koossa, pieneni muuttoliikkeessä ja kaupungistumisessa; 1926–1930 → 1946–1950 kasvoi muun muassa
  sektorin koossa ja hinnoissa, pieneni instituutioissa ja taloudessa.

Luvut kuvaavat etäisyyttä, eivät suuntaa parempaan tai huonompaan, eivätkä syitä.

## Lisäys 18.12.2026: teemaselitteet kaikille teemoille (kirjattu ennen toteutusta)

Lukija ei näe käyrästä, mitä ero tarkoittaa. Jokaiselle teemalle kirjoitetaan selite, joka näkyy
paneelissa käyrän alla ja Lue näin -osiossa, kun teema on valittuna. Säännöt:

- Selite kertoo, mitä "ylempänä" tarkoittaa teeman sarjoissa (suurempi osuus, nopeampi kasvu jne.) ja
  mitkä sarjat vetävät vastakkaisiin suuntiin, jolloin käyrä voi jäädä lähelle nollaa eroista huolimatta.
- Selite ei arvota: se ei sano, onko ero myönteinen vai kielteinen. Kun sama ero voi tarkoittaa eri
  asioita (esim. suuret terveysmenot: laajat palvelut tai suuri tarve), selite mainitsee molemmat.
- Kasvusarjoissa (10 vuoden kasvu) selite kertoo, että vertailu koskee kasvua, ei tasoa.
- Indeksit, joissa suurempi luku tarkoittaa vähemmän ilmiötä tai päinvastoin (esim. V-Demin
  korruptioindeksi), mainitaan erikseen.
- Norjan varoitus näytetään teemoissa, joissa öljytalous vääristää vertailua (julkisen talouden
  tasapaino, viennin volyymi ja vaihtosuhde, tuottavuuden kasvu toimialoittain), kun Norja on verrokkina.
- Yhdessä liikkuvat -ryhmille ei kirjoiteta selitettä (ryhmät muuttuvat verrokkien mukaan).
- Testi varmistaa, että jokaisella teemalla on selite.

## Lisäys 18.12.2026: suuntalinssi (käyttäjä hyväksyi, kirjattu ennen toteutusta)

Käyttäjä hyväksyi ehdotuksen `docs/ohjeet/suuntalinssi-ehdotus.md` sellaisenaan, myös kohtien A–G
ehdotukset. Arvotettuja sarjoja on 31: kohdan 3 taulukon 22 sekä Kansalaisyhteiskunta (V-Dem) -teeman
9 sarjaa (+). Julkinen velka ja alijäämä eivät ole arvotettuja; niille näytetään EU:n viitearvot 60 % ja
3 % BKT:sta (Suomen ja verrokkien arvo valittuna vuonna). Pitkää korkoa, päästöjä, uusiutuvaa energiaa,
T&K-menoja, toimialojen tuottavuutta ja internetin käyttäjiä ei arvoteta. Peili 1 jää ennalleen.

Toteutus:

- Peili 3:n yläpalkkiin painike "Suuntalinssi" (oletuksena pois, tila osoitteessa `linssi=1`).
- Kun linssi on päällä, jokaisen valitun käyrän kortissa näkyy sen arvotetut sarjat valittuna vuonna:
  ▲ "Suomi edullisemmin" (skaalattu ero k ja suunta samanmerkkiset) tai ▼ "Suomi epäedullisemmin",
  peruste työkaluvihjeessä. |k| < 0,05 = "verrokkien tasolla". Sarja ilman havaintoa vuonna = "ei havaintoa".
- Jos käyrässä ei ole arvotettuja sarjoja, kortissa lukee "Ei arvotettuja sarjoja" ja teeman syy
  (rakenne, panos, arvokysymys, mittaustapa, hinnat ja rahoitus).
- Laskentaan, käyriin, ryhmiin ja osuuksiin linssi ei vaikuta. Mitään yhteenlaskua ei tehdä.
- Lukijalle näytetään: "Suunta perustuu kansainvälisiin mittaristoihin; se ei kerro syistä."

### Tulos 18.12.2026: suuntalinssi toteutettu

Luokitus on tiedostossa `src/lib/suunta.ts` (31 sarjaa, testi tarkistaa määrän, suunnat ja sen, että jokaisella
teemalla on arvotettu sarja tai syy). Esimerkki, Ruotsi + Tanska, 2020: Työn kaikki kuusi arvotettua sarjaa
▼; Kansalaisyhteiskunnassa 3 ▲, 4 ▼, 2 tasolla; EU:n viitearvoihin verrattuna Suomen alijäämä 5,5 (Ruotsi 3,2,
Tanska −0,4) ja velka 75,3 (40,5 ja 45,2) % BKT:sta. Huomio: k on skaalattu sarjan omaan historiaan, joten
lähes yhtä suuret indeksit (esimerkiksi V-Dem) voivat saada merkinnän; skaalattu ero näkyy työkaluvihjeessä.

## Lisäys 19.12.2026: tutkimusarviot päätöksistä (käyttäjä hyväksyi, kirjattu ennen sisällön keräämistä)

Käyttäjä hyväksyi ehdotuksen `docs/ohjeet/tutkimusarviot-ehdotus.md` sellaisenaan: säännöt 1–7, kahdeksan
ehdokaspäätöstä ja kohdan C ehdotuksen (kielteinen/myönteinen vaatii kaksi toisistaan riippumatonta lähdettä).
Toteutus tehdään ensin TTT:n peili 6:een (`pohjoismainen-peili-6-visuaalinen.html`).

- Peili ei arvioi päätöksiä; se näyttää julkaistun tutkimuksen arvion lähteineen. Lukijalle aina:
  "Arvio on lähteiden, ei peilin. Samanaikaisuus käyrien kanssa ei ole vaikutusarvio."
- Merkintä julkaistaan vasta, kun arvion sisältävä teksti on luettu (sääntö 6). Lukemisesta kirjataan
  lähteen sivu tai luku ja lyhyt lainaus tähän dokumenttiin ennen julkaisua.
- Ehdokas, jolle ei löydy kelpaavaa arviota, jätetään pois; poisjäänti ja syy kirjataan.
- Ei yhteenlaskua, ei pisteitä, ei hallitusten järjestystä; neutraalit värit.

### Luetut lähteet 19.12.2026 (sääntö 6)

Luettu kokonaan tai arvion sisältävä luku:

- **Honkapohja & Koskela (1999)**, *The economic crisis of the 1990s in Finland*, ETLA Keskusteluaiheita 683
  (9.8.1999; Economic Policy -artikkelin työpaperiversio). Skannattu PDF luettu tekstintunnistuksella.
  - s. 38: "Failure to reform regulatory schemes of the financial markets and the decision to leave tax system
    unchanged in the process of financial deregulation were clear policy mistakes in Finland."
  - s. 38: "the strong Markka policy was misguided at least twice." s. 25: "The fixed exchange rate was maintained
    in spite of all indicators pointing towards a serious downturn."
  - s. 28: "fiscal policy decision making during the depression was not consistently designed as counter-cyclical
    smoothing policy" ja "the Finnish picture is not very clear-cut"; s. 38–39: sopeutus on jossain vaiheessa
    välttämätön, ajoitus on vaikein kysymys.
- **Jonung, L. (2009)**, luku 10 "Twelve lessons from the Nordic experience of financial liberalization" teoksessa
  Jonung, Kiander & Vartia (toim.), *The Great Financial Crisis in Finland and Sweden*, Edward Elgar.
  - s. 309–310 (lesson 2): kiinteää kurssia puolustettiin "at high costs to society"; "a recipe for disaster".
  - s. 311 (lesson 4): "A more flexible exchange rate policy would probably have dampened the amplitude of the
    Nordic boom–bust cycle." s. 311–312: laman finanssipolitiikasta "Two conflicting interpretations exist";
    alaviite 19: "consensus is lacking concerning the role of fiscal policy during the Nordic crises".
  - s. 312–313 (lesson 5): sääntelyn purun ja verotuksen järjestys oli myötäsyklinen; "A better sequencing would
    have implied tax reforms at a very early stage". Vapauttaminen sinänsä "may be highly recommendable".
  - Alaviite 12: kireän linjan pitkän aikavälin tulos (matala inflaatio) "turned out to be a successful one".
- **Englund & Vihriälä (2003)**, *Financial crises in developed economies: the cases of Sweden and Finland*,
  PTT työpapereita 63.
  - s. 11: vakavaraisuussääntöjen uudistus "was too late to have an impact on bank behavior".
  - s. 60: "with hindsight it seems obvious that both countries would have benefited from an earlier floating";
    vapauttamisen nopeus "came as a surprise" (päätöshetken tieto erotettu).
  - s. 61: "lax prudential regulation and supervision contributed both to the size and vulnerability of the
    credit boom".
  - Pankkituesta: kriisin laajuus tunnistettiin hitaasti (s. 33–34), mutta tukipäätöstä ei arvioida.
- **Pekkarinen, Uusitalo & Pekkala (2006)**, IZA DP 2204 (julkaistu J. Public Economics 2009).
  - Tiivistelmä ja s. 11: uudistus pienensi isän ja pojan tulojen korrelaatiota 7 prosenttiyksikköä (noin 20 %);
    "policies that expand the access to academic secondary education may significantly enhance intergenerational
    earnings mobility". Varaus s. 11: ylimmässä tuloviidenneksessä mahdollinen kielteinen vaikutus, suuret keskivirheet.

Luokitus säännön 3 mukaan:

| Päätös | Luokka | Riippumattomat lähteet |
|---|---|---|
| Rahoitusmarkkinoiden vapauttaminen ilman valvonnan ja verotuksen sopeuttamista 1983–1988 | kielteinen | Honkapohja & Koskela; Jonung; Englund & Vihriälä |
| Vakaan markan politiikka ja kiinteän kurssin puolustus 1989–1992 | kielteinen | Honkapohja & Koskela; Jonung; Englund & Vihriälä |
| Laman finanssipolitiikka 1991–1993 | kiistanalainen | Jonung (kaksi koulukuntaa); Honkapohja & Koskela (ei selvä) |
| Peruskoulu-uudistus 1972–1977 | yksi arvio (myönteinen, tuloliikkuvuus) | Pekkarinen, Uusitalo & Pekkala |

Odottavat (ei julkaista): pankkituki 1991–1996 (luetut lähteet eivät arvioi tukipäätöstä; Kianderin 2001
teos doria.fi:ssä ei latautunut), julkisen talouden sopeutus 2011–2015 (arviointineuvoston raportti doria.fi:ssä
ei latautunut), sote-uudistusyritykset (VTV:n PDF palautti 403). Pois: Olkiluoto 3 (päätöksestä ei löytynyt
kelpaavaa arviota; löydetyt lähteet koskevat rakentamisen toteutusta).

### Luetut lähteet 19.12.2026, käyttäjän toimittamat PDF:t (sääntö 6)

Käyttäjä toimitti viisi PDF-tiedostoa, joita ei saatu ladattua palvelimilta. Tiedostoja ei tallenneta repoon.

- **Kiander, J. (2001)**, *Laman opetukset. Suomen 1990-luvun kriisin syyt ja seuraukset*, VATT-julkaisuja 27:5.
  Luettu luku 4 (Pankkikriisi, s. 40–48) ja luku 11 (Laman opetukset, s. 131–134).
  - s. 43 (pankkituki): "Pankkien kaatumisen estämiselle ei kuitenkaan ollut todellista vaihtoehtoa." Luottolaman
    välttämisessä tuki ei "varsinaisesti" epäonnistunut: "Tässä mielessä luottolamalta vältyttiin."
  - s. 44 (varaus): "Tuki suuntautui pankeille eikä se auttanut ahdinkoon joutuneita velallisia." Säästöpankkien
    siirtyminen valtiolle saattoi luoda kannustimia ajaa heikot velalliset nurin; osuuspankit selvisivät
    "mitä todennäköisimmin paremmin tuloksin". Kysymykseen edullisemmasta vaihtoehdosta "ei tietenkään ole hyvää vastausta".
  - s. 132 (jälkikäteen nimetyt virheet): "säästöpankkilainsäädännön liberalisointia 1980-luvun alussa,
    pankkivalvonnan heikkoja valtuuksia, luottomarkkinoiden vapauttamista säätelystä samalla kun talletuspuolen
    säätelyä jatkettiin, vakaan markan linjan viemistä liian pitkälle" (s. 132–133).
  - s. 133: "talouskasvua jarruttavaa ja työllisyyttä heikentävää finanssipolitiikkaa lamavuosina"; "Työttömyyttä
    lisänneellä kireällä raha- ja finanssipolitiikalla ei myöskään saavutettu juuri mitään myönteisiä tuloksia."
  - Kiander erottaa päätöshetken tiedon: virheet nimetään "jälkikäteen" (s. 132).
- **Vihriälä, V. (1997)**, *Banks and the Finnish Credit Cycle 1986–1995*, Bank of Finland Studies E:7.
  Luettu luku 1.4.3 (pankkikriisi, s. 37–40), luku 4.4 (s. 163–166) ja luku 5 (Concluding Remarks, s. 167–171).
  - s. 169: "Undoubtedly, a policy of no bank support at all would have led to a collapse of the banking system."
    Tuen määrää, kohdentamista ja ehtoja tutkimus ei kirjoittajan mukaan pysty arvioimaan.
  - s. 169, alaviite 1: "to a degree at least, capital support worked as intended"; s. 164: "bank support helped
    substantially in preventing the collapse of bank capital."
  - s. 169–170 (varaus): tuki vahvisti odotuksen velkojien kattavasta suojasta, mikä vaikeuttaa moraalikadon
    hillitsemistä jatkossa; "bank owners should not be rewarded for risk taking by ill-conceived bank support policies" (s. 170).
- **Talouspolitiikan arviointineuvosto (2015)**, *Raportti 2014*. Luettu tiivistelmä (s. 6–9) ja luku 2.3–2.4 (s. 42–55).
  - s. 7: "finanssipolitiikan kiristys vuodelle 2015 on kuitenkin suhdannetilanteeseen nähden huomattavan suuri";
    neuvosto ei suosita lisäkiristämistä, koska se "todennäköisesti johtaisi työttömyyden kasvuun".
  - s. 54: kiristyksellä on "negatiivinen vaikutus kotimaiseen kysyntään ja työllisyyteen"; neuvosto suosittaa
    kiristysten sijaan uskottavaa ohjelmaa vuosille 2017–2018. Varaus: "Finanssipolitiikan kiristystarve on
    huomattavan suuri"; ajoitus on "hyvin vaikeaa". Kiristyksestä noin puolet päätettiin 2012 ja puolet keväällä 2014 (s. 7).
  - Neuvosto ei arvioi vuosien 2011–2014 toimia erikseen; arvio koskee vuoden 2015 kiristyksen mitoitusta suhdanteeseen nähden.
- **Vastaus kirjalliseen kysymykseen KKV 189/2018 vp** (valtiovarainministeri): ei kelpaa (sääntö 1). Vastaus on
  hallituksen, joka on arvioitavan päätöksen osapuoli, ei riippumaton arvio.
- **VTV:n kertomusluonnoksesta annetut lausunnot 1/2024** (ministeriöiden lausunnot): ei kelpaa (sääntö 1).
  Lausunnot ovat tarkastettavien ministeriöiden vastineita, eivät VTV:n omaa arviota. Varsinainen tarkastuskertomus
  1/2024 puuttuu edelleen.

Luokitus säännön 3 mukaan (lisäykset edelliseen taulukkoon):

| Päätös | Luokka | Riippumattomat lähteet |
|---|---|---|
| Pankkijärjestelmän kaatumisen estäminen pankkituella 1991–1993 | myönteinen (koskee vain kaatumisen estämistä; määrä, kohdentaminen ja ehdot eivät ole arvioitu) | Kiander; Vihriälä |
| Finanssipolitiikan kiristys vuodelle 2015 (päätetty 2012 ja 2014) | yksi arvio (kielteinen: mitoitus suhdanteeseen nähden) | Talouspolitiikan arviointineuvosto |
| Rahoitusmarkkinoiden vapauttaminen 1983–1988 | kielteinen (ennallaan) | lisätään Kiander |
| Vakaan markan politiikka 1989–1992 | kielteinen (ennallaan) | lisätään Kiander |
| Laman finanssipolitiikka 1991–1993 | kiistanalainen (ennallaan) | lisätään Kiander (kielteinen kanta); Jonungin mukaan tulkintoja on kaksi |

Odottaa edelleen: sote-uudistusyritykset (VTV:n tarkastuskertomus 1/2024 puuttuu).

### Luettu lähde 19.12.2026: VTV:n tarkastuskertomus 1/2024 (sääntö 6)

Käyttäjä antoi linkin lausuntotiedostoon (sama kuin aiemmin toimitettu, ei kelpaa). Samasta kansiosta ladattiin
varsinainen kertomus: https://vtv.fi/wp-content/uploads/2025/08/VTV-Tarkastus-1-2024-Vaalikaudet-ylittavien-hankkeiden-ja-uudistusten-valmistelu.pdf

- **Valtiontalouden tarkastusvirasto (2024)**, *Vaalikaudet ylittävien hankkeiden ja uudistusten valmistelu*,
  tuloksellisuustarkastuskertomus 1/2024. Luettu kannanotot (s. 4–7), luvut 1–2.1 (s. 10–14), 3.1 (s. 23–27) ja liite (s. 46).
  - Rajaus (s. 10 ja 46): "tarkastuksessa ei ole arvioitu esimerkiksi tarkastuksen kohteena olleen uudistuksen
    tarpeellisuutta tai onnistumista." Arvio koskee vain valmistelua.
  - s. 6: sosiaali- ja terveydenhuollon uudistus, "jonka valmistelu epäonnistui aiemmilla hallituskausilla".
  - s. 13: "pääministeri Sipilän hallituskauden aikana sote-uudistus laajeni, ja uudistuksen tavoitteet sekä sitä
    koskevat linjaukset muuttuivat hallituskauden aikana useasti, mikä vaikutti lainvalmistelun etenemiseen."
    Yleinen kannanotto s. 4: tavoitteiden muuttaminen valmistelun aikana "heikentää valmistelun onnistumisen edellytyksiä".
  - s. 24: Sipilän kaudella asetettiin 39 ryhmää; valmistelijat kokivat valmistelun yliorganisoiduksi (haastattelutieto).
  - Marinin kausi (s. 5, 13, 27): tavoitteen yksinkertaisuus ja pysyvyys edistivät valmistelua; yhden vaalikauden
    aikataulu johti kiireeseen, ja valmistelua on jatkettava kauden jälkeen.

Luokitus säännön 3 mukaan:

| Päätös | Luokka | Riippumattomat lähteet |
|---|---|---|
| Sote- ja maakuntauudistuksen valmistelu 2015–2019 (Sipilän hallitus) | yksi arvio (kielteinen; koskee vain valmistelua: tavoitteiden ja linjausten muuttuminen, laajeneminen) | Valtiontalouden tarkastusvirasto |

Uudistuksen sisältöä tai tarpeellisuutta ei luokitella, koska lähde rajaa ne pois. Ehdokas 8 (2005–2019) rajataan
vuosiin 2015–2019, joista kelpaava arvio on; aiempia yrityksiä (Kataisen ja Stubbin kaudet) lähde ei arvioi.
