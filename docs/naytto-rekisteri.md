# Näyttöverkko: hypoteesirekisteri

Rekisteri kirjataan ja viedään repoon **ennen** testien ajamista. Muutokset tehdään uutena merkintänä,
vanhaa ei muokata. Tulokset: `src/data/naytto.json` (`scripts/naytto/build.py`), näkymä `/naytto`.

## H1. Nuorten naisten työttömyys → syntyvyys

- **Kirjattu:** 27.11.2026. **Kartassa:** finanssikriisi-2008 → historiallisen-matala-syntyvyys-2010
  (contributed_to, toimituksellinen arvio: heikko).
- **Väite:** 25–34-vuotiaiden naisten työttömyyden nousu laskee kokonaishedelmällisyyttä noin kahden
  vuoden viiveellä.
- **Lähtöhavainto (ei ennalta kirjattu):** skannerissa r = −0,66, viive 2 v, Suomi 1995–2023.

| Testi | Asetelma | Ennuste, jos väite pitää | Tukee / kumoaa |
|---|---|---|---|
| T1 Toisto | Sama laskenta Ruotsille, Norjalle ja Tanskalle (Turso: nordics.*, 1995–) ja yhdistettynä | Negatiivinen viivekorrelaatio (viive 1–2) muissakin maissa | Tukee: yhdistetty r < 0 ja p < 0,05. Kumoaa: yhdistetty r ≥ 0 |
| T2 Annos–vaste | 18 maakuntaa (12du ja 115w), naisten 25–34 rekisterityöttömyys, kiinteät alue- ja vuosivaikutukset, viive 2 v, 1992–2024 | Maakunnissa, joissa työttömyys nousi enemmän kuin muualla samana vuonna, syntyvyys laskee enemmän | Tukee: kerroin < 0 ja permutaatio-p < 0,05 (alueiden sarjojen sekoitus). Kumoaa: kerroin ≥ 0 |
| T3 Täsmällisyys | Sama kuin T1, miesten 25–34 työttömyys | Naisten yhteys vähintään yhtä vahva kuin miesten | Tukee: naisten yhdistetty r on negatiivisempi. Muuten: ei ratkea (yleinen nuorten epävarmuus) |
| E1 Ennuste | Pohjoismaiden yhdistetty malli: Δlog TFR(t) = a + b · ΔU(t−2) | TFR 2026 ja 2027 Suomessa, 80 %:n väli | Osuma: toteutunut arvo välillä |

## H1b. Kansallinen talousepävarmuus → syntyvyys (tarkennus)

- **Kirjattu:** 27.11.2026, H1:n testien jälkeen. Tämä merkintä ei siksi ole ennalta kirjattu suhteessa
  H1:n tuloksiin, vaan vain suhteessa alla oleviin ennusteisiin ja tuleviin testeihin.
- **Syy:** H1:n toisto Pohjoismaissa piti, mutta annos–vaste maakunnittain ei. Yhteys näyttää kulkevan
  koko maan tilanteen kautta, ei kunkin naisen tai alueen oman työttömyyden kautta.
- **Väite:** syntyvyys reagoi koko maan talousnäkymiin, joita nuorten aikuisten työttömyys mittaa,
  noin kahden vuoden viiveellä. Alueiden välisiä eroja se ei selitä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| E1 Ennuste | TFR 2026 ja 2027 (H1:n Pohjoismaiden malli) | Osuma: toteutunut 80 %:n välillä |
| T4 Odotukset (ei vielä tehty) | Kuluttajien luottamus (Tilastokeskus) edeltää syntyvyyttä Pohjoismaissa | Tukee: viivekorrelaatio vahvempi kuin työttömyyden |

## H2. 1990-luvun lama osui teollisuusalueisiin

- **Kirjattu:** 25.11.2026 (`docs/skannauskoe.md`, koe 2). **Kartassa:** ei omaa yhteyttä.
- **Väite:** maakunnat, joissa teollisuuden ja rakentamisen osuus työllisistä oli 1989 suurempi,
  menettivät 1989–1993 enemmän työpaikkoja.

| Testi | Asetelma | Tulos |
|---|---|---|
| T1 Annos–vaste | 20 maakuntaa, Spearman, yksisuuntainen permutaatio | Tehty 25.11.: rho −0,07, p 0,39 |
| T2 Rakenneosuus | Shift-share-odotus vs. toteutunut | Tehty 25.11.: R² 0,28, ilman Ahvenanmaata 0,08 |

## H3. Kansanterveystyö 1972 → elinajanodote

- **Kirjattu:** 27.11.2026. **Kartassa:** solmu kansanterveyslaki-1972 (ei yhteyttä terveysvaikutuksiin).
- **Väite:** kansanterveyslaki ja Pohjois-Karjala-projekti (1972) nopeuttivat elinajanodotteen kasvua
  ennen kaikkea sydän- ja verisuonikuolleisuuden kautta.

| Testi | Asetelma | Ennuste, jos väite pitää | Tukee / kumoaa |
|---|---|---|---|
| T1 Luonnollinen koe | Mitä jos? -näkymä: synteettinen Suomi 1972 | Suomen ero kasvaa 1972 jälkeen | Tehty 26.11.: +1,2 v 1982, Suomi 2./15 |
| T2 Annos–vaste | Pohjois-Karjala vs. muut alueet (13u5, 1969–1986): verenkiertoelinten kuolleisuuden suhde muihin tauteihin, ennen (1969–71) ja jälkeen (1977–86) | Pohjois-Karjalassa suhde laskee enemmän kuin muualla, myös enemmän kuin vertailualueena olleessa Pohjois-Savossa | Tukee: Pohjois-Karjala sijalla 1–2 kaikista alueista. Kumoaa: Pohjois-Karjala alemmalla puoliskolla |
| T3 Täsmällisyys | Koko maa, 15–64-v. ikävakioitu kuolleisuus (11ay) 1972–1982 | Verenkiertoelinten kuolleisuus laskee selvästi nopeammin kuin muiden tautien | Tukee: lasku vähintään 1,5-kertainen. Kumoaa: hitaampi kuin muiden |

## Tilan säännöt

- **Asetelman vahvuus:** annos–vaste ja luonnollinen koe ovat vahvoja, toisto keskitasoa, ajoitus ja
  täsmällisyys heikkoja.
- **Kumottu:** yksi vahva asetelma kumoaa tai kaksi testiä kumoaa.
- **Vahvasti tuettu:** vähintään kaksi eri asetelmaa tukee, niistä yksi vahva, mikään ei kumoa, ja
  vähintään yksi ennuste on osunut.
- **Tuettu:** vähintään kaksi eri asetelmaa tukee, niistä yksi vahva, eikä mikään kumoa.
- **Ehdokas:** vähintään yksi testi tukee, eikä mikään kumoa.
- **Oletus:** ei testejä tai pelkkiä "ei ratkea" -tuloksia.

## H1b / T4 Odotustesti: tarkka määrittely

- **Kirjattu:** 27.11.2026, ennen laskentaa. Tarkentaa H1b:n testin T4.
- **Aineisto:**
  - Eurostat ei_bsco_m, kuluttajien luottamusindikaattori (BS-CSMCI), kausitasoitettu saldoluku,
    vuoden kuukausien keskiarvo.
  - Maat Suomi, Ruotsi ja Tanska. Norjan tieto ei ole Eurostatissa, eikä OECD:n rajapinta ole
    tavoitettavissa.
  - Syntyvyys ja työttömyys kuten H1:ssä.
- **Menetelmä:** sama kuin H1:n toistotestissä.
  - Vuosimuutokset rajataan 5–95 %:iin, ja sarjan oma jatkuvuus poistetaan AR(1)-suodatuksella.
  - Viive 1–2 vuotta, Šidákin korjaus.
  - Kolme maata yhdistetään.
- **Reilu vertailu:** luottamusta ja naisten 25–34 työttömyyttä verrataan samoissa maissa ja samoina
  vuosina (vuodet, joilta molemmat ovat saatavilla, 1995–).
- **Ennuste, jos H1b pitää:** luottamuksen nousua seuraa syntyvyyden nousu (r > 0). Yhteys on
  vähintään yhtä vahva kuin työttömyyden.
- **Tukee:** luottamuksen yhdistetty r > 0, p < 0,05 ja |r| ≥ työttömyyden |r|.
- **Kumoaa:** luottamuksen yhdistetty r ≤ 0.
- **Muuten:** ei ratkea.
- **Lisätieto, ei vaikuta tulokseen:** sama laskenta koko luottamussarjan ajalta (1985–) näytetään
  erikseen.

## Sääntölisäys: ristiriitainen näyttö

- **Kirjattu:** 27.11.2026, H1b:n odotustestin jälkeen. Alkuperäiset säännöt eivät määritelleet tätä
  tapausta.
- **Ristiriitainen:** vähintään yksi testi tukee ja yksi heikko testi kumoaa, mutta kumoavat eivät
  riitä kumoamaan (ei vahvaa asetelmaa eikä kahta kumoavaa testiä). Aiemmin tällainen yhteys olisi
  näkynyt tilana "oletus", mikä kertoisi virheellisesti, ettei sitä ole testattu.

## H1b / T4: tulos

- **Laskettu:** 27.11.2026.
- **Tulos:** kumoaa.
  - Luottamuksen yhdistetty r = −0,23 (viive 1 v, p = 0,08) eli väärä etumerkki.
  - Naisten 25–34 työttömyys samoissa maissa ja samoina vuosina: r = −0,41.
- **Tulkinta:** syntyvyys ei näytä seuraavan yleistä talousmielialaa vaan työmarkkinatilannetta.

## H1c. Nuorten aikuisten työn epävarmuus → syntyvyys (tarkennus)

- **Kirjattu:** 27.11.2026, H1:n ja H1b:n testien jälkeen ja ennen alla olevan testin laskentaa.
- **Syy:**
  - Syntyvyys seurasi koko maan nuorten naisten työttömyyttä (toisto), mutta ei alueen omaa
    työttömyyttä (H1, annos–vaste).
  - Se ei myöskään seurannut yleistä talousmielialaa (H1b, odotustesti).
- **Väite:** syntyvyys seuraa nuorten aikuisten työn epävarmuutta koko maassa. Määräaikaisuus mittaa
  epävarmuutta työttömyyttä suoremmin, koska se koskee myös niitä, joilla on työ.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T5 Määräaikaisuus | Eurostat lfsa_etpgan: määräaikaisten osuus palkansaajista, naiset 25–34, kaikki kansalaisuudet. Suomi, Ruotsi, Norja ja Tanska 1995–. Menetelmä kuten H1:n toistotestissä (rajaus, AR(1)-suodatus, viive 1–2 v, Šidák, maat yhdessä). Verrataan naisten 25–34 työttömyyteen samoissa maissa ja samoina vuosina. | Tukee: määräaikaisuuden yhdistetty r < 0, p < 0,05 ja \|r\| ≥ työttömyyden \|r\|. Kumoaa: r ≥ 0. Muuten: ei ratkea |

- **Lisätieto, ei vaikuta tulokseen:**
  - Tulokset maittain.
  - Määräaikaisuuden osittaiskorrelaatio, kun työttömyys on vakioitu.
- **Tunnettu rajoite:** työvoimatutkimuksen menetelmämuutokset (Suomessa 2021) voivat näkyä
  yksittäisen vuoden muutoksena. Rajaus 5–95 %:iin vaimentaa niitä.

## H1c / T5: tulos

- **Laskettu:** 27.11.2026.
- **Tulos:** ei ratkea.
  - Määräaikaisuuden yhdistetty r = −0,10 (viive 2 v, p = 0,52).
  - Naisten 25–34 työttömyys samoissa maissa ja samoina vuosina: r = −0,33 (p = 0,001).
  - Osittaiskorrelaatio, kun työttömyys on vakioitu: r = −0,08.
  - Maittain: Suomi −0,18, Ruotsi −0,13, Norja −0,26, Tanska +0,33. Mikään ei ole merkitsevä.
- **Tulkinta:** määräaikaisuus ei ennusta syntyvyyttä, eikä se lisää mitään työttömyyden lisäksi.
  Työn epävarmuus siinä muodossa kuin määräaikaisuus sitä mittaa ei selitä yhteyttä.

## H1d. Perheen perustamisen lykkääntyminen → syntyvyys (tarkennus)

- **Kirjattu:** 27.11.2026, H1:n, H1b:n ja H1c:n testien jälkeen ja ennen alla olevan testin laskentaa.
- **Väite:** koko maan nuorten naisten työttömyys kuvaa sitä, kuinka vaikeaa on vakiinnuttaa
  työura. Se siirtää perheen perustamista, joten vaikutus näkyy ennen kaikkea esikoisissa. Myöhempien
  lasten syntyvyys reagoi vähemmän.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T6 Esikoiset | Esikoisten kokonaishedelmällisyys ≈ TFR × esikoisten osuus syntyneistä, joiden järjestysluku tunnetaan (Eurostat demo_fordagec). Myöhemmät = TFR − esikoiset. Suomi, Ruotsi, Norja ja Tanska 1995–2024. Selittäjä naisten 25–34 työttömyys. Menetelmä kuten aiemmissa (log-muutokset, rajaus, AR(1), viive 1–2 v, Šidák, maat yhdessä). | Tukee: esikoisten r < 0, p < 0,05 ja \|r\| > myöhempien \|r\|. Kumoaa: esikoisten r ≥ 0, tai myöhempien r on negatiivisempi kuin esikoisten ja p < 0,05. Muuten: ei ratkea |

- **Aineiston tarkistus ennen tulosta:** Suomen likiarvoa verrataan tarkkaan esikoisten
  hedelmällisyyteen (12dm ja 12c6, `statfin.synt.tfr_order_1`). Jos vuosimuutosten korrelaatio on
  alle 0,9, testi tehdään vain Suomen tarkalla sarjalla ja tulos on enintään "ei ratkea".

## H1d / T6: tulos

- **Laskettu:** 27.11.2026.
- **Aineiston tarkistus:** likiarvon ja Suomen tarkan sarjan vuosimuutosten korrelaatio oli 0,996.
  Testi tehtiin siksi neljällä maalla.
- **Tulos:** tukee.
  - Esikoiset: r = −0,29 (viive 2 v, p = 0,009).
  - Myöhemmät lapset: r = −0,17 (viive 2 v, p = 0,20).
- **Varaukset:**
  - Esikoisten ja myöhempien lasten ero ei itsessään ole tilastollisesti merkitsevä.
  - Maittain kuva vaihtelee:
    - Suomi: esikoiset −0,55, myöhemmät −0,47.
    - Ruotsi: −0,42 ja −0,40.
    - Norja: −0,12 ja −0,26.
    - Tanska: +0,16 ja +0,24, ja vain 19 vuotta aineistoa.
  - Tulos on heikko asetelma (täsmällisyys), joka nostaa H1d:n enintään ehdokkaaksi.

## H1e. Nuorten aikuisten työllisyys → syntyvyys (seulan jyvä)

- **Kirjattu:** 27.11.2026, ennen alla olevien testien laskentaa.
- **Lähde:** seulan maajako (`docs/seula.md`).
  - Löytö Suomessa: työllisyysaste 30–34 → kokonaishedelmällisyys, viive 2 v, r = 0,65.
  - Vahvistus Ruotsissa, Norjassa ja Tanskassa: r = 0,38, p = 0,0003.
  - Seulan vahvistus on jo tehty, joten se ei ole tälle merkinnälle ennalta kirjattu.
- **Väite:** kun 30–34-vuotiaiden työllisyys paranee, syntyvyys nousee noin kahden vuoden päästä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto (seula) | Seulan maajako, ks. yllä | Tehty seulassa: tukee |
| T2 Annos–vaste | 18 maakuntaa: rekisteriperusteinen työllisyysaste 30–34 (115w: työlliset / koko väestö, molemmat sukupuolet) ja kokonaishedelmällisyys (12du). Kiinteät alue- ja vuosivaikutukset, log TFR, viive 2 v, 1992–2025. Permutaatio: maakuntien työllisyyssarjojen sekoitus 2 000 kertaa. Asetelma on sama kuin H1:n annos–vaste-testissä. | Tukee: kerroin > 0 ja p < 0,05. Kumoaa: kerroin ≤ 0. Muuten: ei ratkea |
| E2 Ennuste | Pohjoismaiden yhdistetty malli Δlog TFR(t) = a + b · ΔE(t−2), jossa E on Turson työllisyysaste 30–34, maat FI, SE, NO ja DK | TFR 2026 ja 2027 Suomessa, 80 %:n väli. Osuma: toteutunut arvo välillä |

## H1e: tulos

- **Laskettu:** 27.11.2026.
- **T2 Annos–vaste: ei ratkea.**
  - Kerroin +0,03 % syntyvyyttä työllisyysasteen prosenttiyksikköä kohden (p = 0,45, 18 maakuntaa,
    1992–2025).
  - Suunta oli ennustettu, mutta yhteys on käytännössä nolla.
- **E2 Ennusteet:** TFR 2026 = 1,27 (1,23–1,32) ja 2027 = 1,26 (1,19–1,33). Ne ovat lähes samat kuin
  H1:n työttömyysmallin ennusteet.
- **Tulkinta:**
  - Sama kuvio kuin H1:ssä: työmarkkinat ja syntyvyys liikkuvat yhdessä maiden tasolla, mutta eivät
    maakuntien välillä.
  - Yhteys ei siis näytä kulkevan oman alueen työtilanteen kautta.
  - Vaihtoehdot ovat koko maan tilanne (esim. ilmapiiri, asuntomarkkinat, politiikka) tai jokin
    kolmas kansallinen tekijä.
  - Muuttoliike voi myös hämärtää alue-eroja: ihmiset muuttavat töiden perässä ennen lasten
    saamista.

## H1f. Asuntomarkkinat → syntyvyys

- **Kirjattu:** 27.11.2026, ennen alla olevien testien laskentaa.
- **Syy:** H1 ja H1e osoittivat, että syntyvyys liikkuu koko maan työmarkkinoiden kanssa mutta ei
  alueiden välillä. Asuntomarkkinat ovat yksi koko maan tasolla vaikuttava reitti.
- **Väite:** perheasunnon hinta ratkaisee. Kun asuntojen reaalihinnat tai korot nousevat, syntyvyys
  laskee noin 1–2 vuoden päästä. Yhteys on vähintään yhtä vahva kuin työllisyyden.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Asuntojen hinnat | Eurostat prc_hpi_a (kaikki asunnot, 2015 = 100) deflatoituna kuluttajahinnoilla (prc_hicp_aind, CP00). Suomi, Ruotsi, Norja ja Tanska 2005–. Log-muutokset, rajaus, AR(1), viive 1–2 v, Šidák, maat yhdessä. Vertailu työllisyysasteeseen 30–34 (Turso) samoissa maissa ja samoina vuosina. | Tukee: r < 0, p < 0,05 ja \|r\| ≥ työllisyyden \|r\|. Kumoaa: r ≥ 0. Muuten: ei ratkea |
| T2 Korot | Eurostat irt_lt_mcby_a (pitkä korko). Suomi, Ruotsi ja Tanska 1990–, Norjan tieto puuttuu. Korkojen muutokset prosenttiyksikköinä, muuten kuten T1. Vertailu työllisyyteen samoissa maissa ja samoina vuosina. | Tukee: r < 0, p < 0,05 ja \|r\| ≥ työllisyyden \|r\|. Kumoaa: r ≥ 0. Muuten: ei ratkea |

- **Tunnettu ongelma:** asuntojen hinnat nousevat yleensä hyvinä aikoina. Positiivinen yhteys
  syntyvyyteen olisi siksi suhdanteen merkki, ei hintojen kustannusvaikutus. Se kumoaa väitteen, mutta
  sitä ei tulkita todisteeksi vauraudesta.

## H1f: tulos

- **Laskettu:** 27.11.2026.
- **T1 Asuntojen reaalihinnat: ei ratkea.**
  - r = −0,15 (viive 2 v, p = 0,42).
  - Työllisyys 30–34 samoina vuosina: r = +0,43 (p = 0,001).
  - Maittain: Suomi −0,41, Ruotsi −0,30, Norja −0,23, Tanska +0,16. Yksikään ei ole merkitsevä, ja
    vuosia on vain 17.
- **T2 Pitkä korko: ei ratkea.**
  - r = −0,12 (viive 1 v, p = 0,51).
  - Työllisyys samoina vuosina: r = +0,45 (p < 0,001).
  - Suomessa suunta oli päinvastainen (+0,39).
- **Tulkinta:**
  - Asuntojen hinnat ja korot liikkuvat odotettuun suuntaan, mutta ennustavat syntyvyyttä selvästi
    heikommin kuin työllisyys samoilla vuosilla ja samoissa maissa.
  - Asuntomarkkinat eivät näillä mittareilla selitä työllisyyden ja syntyvyyden yhteyttä.
  - Hintatesti on heikkovoimainen (2005–).

## H1g. Rahan riittävyys → syntyvyys

- **Kirjattu:** 27.11.2026, ennen alla olevien testien laskentaa.
- **Kysymys (käyttäjältä):** vähensikö finanssikriisi kotitalouksien käytössä olevaa rahaa, ja
  näkyykö se syntyvyydessä?
- **Väite:** kun kotitalouksien käytettävissä olevat reaalitulot tai luotonsaanti kasvavat, syntyvyys
  nousee noin 1–2 vuoden päästä. Yhteys on vähintään yhtä vahva kuin työllisyyden.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Reaalitulot | Eurostat nasa_10_ki B7G_R_HAB_GR (kotitalouksien oikaistu reaalinen käytettävissä oleva tulo asukasta kohti, vuosimuutos %, S14_S15). Suomi, Ruotsi ja Tanska 1996–, Norjan tieto puuttuu. Vuosimuutos on jo muutos, joten sitä käytetään sellaisenaan (rajaus, AR(1)). Viive 1–2 v, Šidák, maat yhdessä. Vertailu työllisyyteen 30–34 samoissa maissa ja samoina vuosina. | Tukee: r > 0, p < 0,05 ja \|r\| ≥ työllisyyden \|r\|. Kumoaa: r ≤ 0. Muuten: ei ratkea |
| T2 Luotto | Eurostat nasa_10_ki DIR_S14_S15 (kotitalouksien velka / tulot), muutos %-yks. Muuten kuten T1. | Kuten T1 |
| T3 Annos–vaste | 18 maakuntaa (ilman Ahvenanmaata): StatFin 14ww, käytettävissä oleva rahatulo kulutusyksikköä kohden, mediaani, log. Kiinteät alue- ja vuosivaikutukset (vuosivaikutus poistaa yhteisen hintatason), viive 2 v, syntyvyys 12du, 1997–2025. Permutaatio 2 000 kertaa. | Tukee: kerroin > 0 ja p < 0,05. Kumoaa: kerroin ≤ 0. Muuten: ei ratkea |

- **Kuvaileva osa (ei testi):** Suomen rahan määrä ja pankkiluotot (JST, –2020) sekä kotitalouksien
  reaalitulot asukasta kohti Suomessa, Ruotsissa ja Tanskassa vuoden 2008 tasoon verrattuna.
  Merkitään finanssikriisi (2008) ja EKP:n määrällisen keventämisen alku (3/2015).
- **Rajoite:** määrällisen keventämisen vaikutusta ei voi tällä aineistolla erottaa muista samaan
  aikaan tapahtuneista asioista. Se näytetään vain ajoituksena.

## H1g: tulos

- **Laskettu:** 27.11.2026.
- **T1 Reaalitulot: ei ratkea.**
  - r = +0,37 (viive 2 v, p = 0,002). Suomi +0,52, Ruotsi +0,41, Tanska +0,13.
  - Yhteys on merkitsevä, mutta heikompi kuin työllisyyden samoina vuosina (r = +0,45), joten
    kirjattu ehto ei täyty.
- **T2 Luotto: ei ratkea.**
  - Yhdistetty r = +0,30 (viive 1 v, p = 0,01), mutta heikompi kuin työllisyyden.
  - Maittain vahvin viive (2 v) antaa päinvastaisen suunnan Suomessa (−0,40) ja Ruotsissa (−0,57).
    Yhteys ei ole vakaa.
- **T3 Annos–vaste: kumoaa.** 10 % muita suurempi tulojen nousu → syntyvyys −1,2 % (p = 0,64, 18
  maakuntaa). Suunta on väärä.
- **Tila:** kumottu, koska vahva asetelma kumoaa.
- **Kuvaileva osa** (ei testi, eikä tämä aineisto erota määrällisen keventämisen vaikutusta muista
  syistä):
  - Suomen lavea rahamäärä kasvoi 2007–2008 13–16 % vuodessa ja 2009 vain 0,5 %. Pankkiluotot
    kasvoivat 2008 11,6 % ja 2009 1,1 %.
  - Vuonna 2015 rahamäärä kasvoi 10 %, mutta luotot vain 3,9 %.
  - Kotitalouksien reaalitulot asukasta kohti kasvoivat 2008–2015:
    - Suomessa +2,2 %: huippu 2011, sen jälkeen laskua ja paluu vuoden 2011 tasolle vasta 2016.
    - Ruotsissa +10,3 %.
    - Tanskassa +8,4 %.
  - Vuosina 2015–2019 tulot kasvoivat Suomessa +6,8 %, Ruotsissa +3,2 % ja Tanskassa +7,5 %.
- **Toistuva kuvio:** kolmas kerta, kun koko maan taso ennustaa syntyvyyttä mutta maakuntien väliset
  erot eivät: työttömyys (H1), työllisyys (H1e) ja tulot (H1g).

## H4. Työttömyys → julkisten palvelujen kasvu hidastuu (seulan jyvä)

- **Kirjattu:** 27.11.2026, ennen T2:n ja T3:n laskentaa.
- **Lähde:** seulan aikajako. Työttömyysaste → kotitalouksien luontoismuotoiset sosiaaliset
  tulonsiirrot (D63), viive 1 v.
  - Löytö ≤ 2000: r = −0,72.
  - Vahvistus 2001–2025: r = −0,49, p = 0,009.
- **Väite:** kun työttömyys nousee, julkisten palvelujen (D63: julkisyhteisöjen maksamat palvelut,
  kuten terveys, koulutus ja hoiva) reaalikasvu hidastuu 1–2 vuoden päästä. Rahaetuudet (D62)
  sen sijaan kasvavat, koska ne joustavat automaattisesti.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto ajassa (seula) | ks. yllä | Tehty: tukee |
| T2 Toisto maissa | Ruotsi ja Tanska 1996–2025 (Norjan D63 puuttuu): Eurostat lfsa_urgan (työttömyys 15–74, %, muutos %-yks.) → nasa_10_nf_tr D63 (S13, PAID, käyvin hinnoin) deflatoituna BKT:n hintaindeksillä (nama_10_gdp PD15_NAC), log-muutos. Rajaus, AR(1), viive 1–2, Šidák, maat yhdessä. | Tukee: r < 0 ja p < 0,05. Kumoaa: r ≥ 0 |
| T3 Täsmällisyys | Suomi, Ruotsi ja Tanska yhdessä, sama menetelmä. D62 (rahaetuudet) verrattuna D63:een. | Tukee: D63:n r < 0 ja D62:n r > D63:n r. Kumoaa: D62:n r ≤ D63:n r. Muuten: ei ratkea |

## H5. Nuorten aikuisten työttömyys pitkittyy (seulan jyvä)

- **Kirjattu:** 27.11.2026, ennen T2:n laskentaa.
- **Lähde:** seulan maajako. Naisten 25–34 työttömyys → pitkäaikaistyöttömien osuus työttömistä
  30–34, viive 1 v.
  - Löytö Suomessa: r = 0,63.
  - Vahvistus Ruotsissa, Norjassa ja Tanskassa: r = 0,51, p = 0,0003.
- **Väite:** työttömyysaalto jättää jäljen. Pitkäaikaistyöttömien osuus nousee ja on vielä kolmen
  vuoden päästä koholla. Pelkkä yhden vuoden nousu syntyy mekaanisesti, koska työttömyysjaksot
  pitenevät, joten se ei vielä riitä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto maissa (seula) | ks. yllä | Tehty: tukee |
| T2 Pysyvyys | Suomi, Ruotsi, Norja ja Tanska (Turso, 1995–). Naisten 25–34 työttömyyden muutos vuonna t ja pitkäaikaistyöttömien osuuden (30–34) muutos vuodesta t vuoteen t + 3. Korrelaatio maat yhdessä. p lasketaan efektiivisellä otoskoolla n / 3, koska kolmen vuoden jaksot menevät päällekkäin. | Tukee: r > 0 ja p < 0,05. Kumoaa: r ≤ 0 |

## H4: tulos

- **Laskettu:** 27.11.2026.
- **T2 Toisto maissa: ei ratkea.**
  - Ruotsi ja Tanska yhdessä r = −0,14 (viive 2 v, p = 0,53).
  - Maittain (vahvin viive): Ruotsi −0,10, Tanska −0,34. Suomi samalla Eurostat-aineistolla −0,20.
- **T3 Täsmällisyys: kumoaa.**
  - Rahaetuudet (D62) r = −0,25, palvelut (D63) r = −0,16.
  - Rahaetuuksien kasvu ei kiihtynyt vaan hidastui 1–2 vuotta työttömyyden nousun jälkeen, jopa
    enemmän kuin palvelujen.
- **Tila:** ristiriitainen. Seulan aikajako tukee, täsmällisyys kumoaa (heikko asetelma) ja toisto
  muissa maissa jää ratkaisematta.
- **Tulkinta:** työttömyyden nousua seuraa julkisten menojen kasvun yleinen hidastuminen, ei
  palveluihin kohdistuva leikkaus. Suomen löydös ei toistu Ruotsissa ja Tanskassa.

## H5: tulos

- **Laskettu:** 27.11.2026.
- **T2 Pysyvyys: tukee.**
  - r = +0,39 (n = 71, efektiivinen 23, yksisuuntainen p = 0,03).
  - Maittain: Suomi +0,31, Ruotsi +0,45, Norja +0,50, Tanska +0,46, eli sama suunta kaikissa.
- **Tila:** ehdokas, koska kaksi eri asetelmaa tukee, mutta kumpikaan ei ole vahva.
- **Seuraava vahva asetelma:** annos–vaste kohorteittain tai alueittain. Ikäluokat, jotka tulivat
  työmarkkinoille laman aikana, verrattuna muihin.

## H5 / T3 Ikäluokkatesti (annos–vaste kohorteittain)

- **Kirjattu:** 27.11.2026, ennen laskentaa.
- **Väite:** ikäluokat, jotka tulivat työmarkkinoille huonona aikana, ovat 33–37-vuotiaina muita
  harvemmin töissä.
- **Aineisto:** StatFin 115c (väestö pääasiallisen toiminnan, iän ja vuoden mukaan 1987–2024, molemmat
  sukupuolet).
- **Altistus:** 25–54-vuotiaiden työttömyysaste (työttömät / työvoima) keskimäärin niinä vuosina, kun
  ikäluokka oli 21–24-vuotias. Altistus mittaa koko maan työmarkkinatilannetta eikä ikäluokan omaa
  tilannetta.
- **Seuraus:** ikäluokan työllisyysaste (työlliset / väestö) 33–37-vuotiaana keskimäärin, josta on
  vähennetty 30–44-vuotiaiden työllisyysaste samoina vuosina. Erotus poistaa vuoden suhdanteen.
- **Ikäluokat:** syntyneet 1966–1987, eli ne, joilla on havainto kaikista ikävuosista 21–24 ja 33–37.
- **Menetelmä:**
  - Molemmista poistetaan lineaarinen trendi syntymävuoden suhteen, jotta esimerkiksi koulutuksen
    pidentyminen ei näy vaikutuksena.
  - Tunnusluku on Pearsonin r ikäluokkien yli.
  - p-arvo saadaan permutaatiotestillä, jossa altistusta siirretään kehämäisesti ikäluokkien yli
    kaikilla mahdollisilla siirroilla. Siirto säilyttää altistuksen sujuvan vaihtelun.
- **Tukee:** r < 0 ja yksisuuntainen p < 0,05. **Kumoaa:** r ≥ 0. Muuten: ei ratkea.
- **Lisätieto, ei vaikuta tulokseen:**
  - Tulos naisille ja miehille erikseen.
  - Ennustettu ero ikäluokkien välillä: työllisyys 33–37-vuotiaana prosenttiyksikköinä, kun
    altistuksen ero on 5 prosenttiyksikköä.

## H5 / T3: tulos

- **Laskettu:** 27.11.2026.
- **Tulos:** kumoaa.
  - r = +0,42 (permutaatio-p yksisuuntaisesti = 0,77, 22 ikäluokkaa, syntyneet 1966–1987).
  - 5 %-yksikköä huonompi tulovaihe vastasi +0,3 %-yksikköä työllisyyttä 33–37-vuotiaana, eli
    vaikutus on käytännössä nolla ja väärän suuntainen.
  - Naiset r = +0,42 ja miehet r = +0,43.
  - Laman aikana 21–24-vuotiaat (syntyneet 1969–1975, altistus 12,6–17,7 %) olivat 33–37-vuotiaina
    työllisyydeltään samalla tasolla kuin muut ikäluokat.
- **Tila:** H5 kumottu, koska vahva asetelma kumoaa.
- **Tulkinta:**
  - Pitkäaikaistyöttömyyden kasvu kesti noin kolme vuotta (T2).
  - Laman ikäluokat olivat kuitenkin kymmenen vuoden päästä työllisyydeltään muiden tasolla.
  - Työllisyydessä mitattuna jälki haalistui, eikä se jäänyt pysyväksi.
  - Muita seurauksia (tulot, terveys, perheen perustaminen) tämä testi ei mittaa.

## H1d / T7 Esikoisikä ikäluokittain (annos–vaste)

- **Kirjattu:** 27.11.2026, ennen laskentaa. Tämä on H1d:n vahva asetelma.
- **Väite:** ikäluokat, jotka tulivat työmarkkinoille huonona aikana, saavat esikoisensa myöhemmin.
  30 ikävuoteen mennessä niistä harvempi on saanut esikoisen.
- **Aineisto:**
  - Esikoiset äidin iän mukaan: StatFin 12dm, 1990–2025.
  - Naiset ikävuosittain: StatFin 115c, 1987–2024. Keskiväkiluku on edellisen ja kuluvan vuoden
    lopun keskiarvo, ja vuodelle 2025 käytetään vuoden 2024 loppua.
- **Seuraus:** esikoisten kumulatiivinen hedelmällisyys 20–29-vuotiaana, eli esikoisten määrä naista
  kohden 30 ikävuoteen mennessä. Alle 20-vuotiaiden synnytykset puuttuvat, koska aineisto alkaa 1990,
  mutta niiden osuus on pieni.
- **Altistus:** sama kuin H5:n ikäluokkatestissä, eli 25–54-vuotiaiden työttömyysaste (115c) niinä
  vuosina, kun ikäluokka oli 21–24-vuotias.
- **Ikäluokat:** syntyneet 1970–1996.
- **Menetelmä:** sama kuin H5:n ikäluokkatestissä (lineaarinen trendi pois, Pearson r, kehämäinen
  permutaatio).
- **Tukee:** r < 0 ja yksisuuntainen p < 0,05. **Kumoaa:** r ≥ 0. Muuten: ei ratkea.
- **Lisätieto, ei vaikuta tulokseen:** esikoiset 20–39-vuotiaana (syntyneet 1970–1986). Jos kyse on
  pelkästä lykkäämisestä, ero tasoittuu 40 ikävuoteen mennessä. Jos ei tasoitu, osa esikoisista jää
  kokonaan syntymättä.

## H1d / T7: tulos

- **Laskettu:** 27.11.2026.
- **Tulos:** ei ratkea.
  - Trendikorjattu r = −0,88 (ennustettu suunta), mutta permutaatio-p = 0,11 (27 ikäluokkaa, syntyneet
    1970–1996). 5 %-yks. huonompi tulovaihe → −4,5 esikoista 100 naista kohden.
- **Miksi vahva korrelaatio ei riitä:**
  - Sekä altistus että esikoisosuus muuttuvat ikäluokasta toiseen hitaasti.
  - Altistus on korkea alussa (lama) ja lopussa (finanssikriisi), ja esikoisosuus laskee kiihtyen.
  - Trendin poiston jälkeen kahden tällaisen käyrän muodot osuvat yhteen usein myös sattumalta.
    Kehämäinen permutaatio ottaa tämän huomioon.
- **Raakaluvut:**
  - Laman ikäluokista (syntyneet 1970–1975) 47–50 % oli saanut esikoisen 30 ikävuoteen mennessä.
    Se on enemmän kuin 1980-luvulla syntyneillä (39–46 %).
  - Ikäluokkien pitkä lasku (syntyneet 1996: 30 %) peittää mahdollisen tulovaiheen vaikutuksen.
- **Lisätieto, esikoiset 40 ikävuoteen mennessä:** r = −0,60 (p = 0,06, 17 ikäluokkaa).
- **Tila:** H1d pysyy ehdokkaana. Täsmällisyys tukee, annos–vaste ei ratkea.

## H6. Alkoholiveron alennus 2004 → alkoholikuolleisuus

- **Kirjattu:** 27.11.2026, ennen laskentaa.
- **Tausta:** alkoholivero alennettiin 1.3.2004 keskimäärin noin kolmanneksella. Samaan aikaan Viro
  liittyi EU:hun ja tuontikiintiöt poistuivat.
- **Väite:** alennus nosti alkoholiperäistä kuolleisuutta. Muihin kuolinsyihin se ei vaikuttanut.
- **Aineisto:** StatFin 11ay, ikävakioitu kuolleisuusluku koko väestössä 1971–2025. Alkoholi = koodi
  41 (alkoholiperäiset taudit ja tapaturmainen alkoholimyrkytys). Muut taudit = 00-41 miinus 41.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Log-kuolleisuuden lineaarinen trendi 1992–2003, poikkeama siitä keskimäärin 2004–2007. Vertailuna lumejaksot: kaikki nelivuotisjaksot, joiden alkuvuosi on 1983–2022 ja joille on 12 vuoden esijakso, ja jotka eivät osu vuosiin 2004–2007 (esijakso mukaan lukien). | Tukee: poikkeama > 0 ja suurempi kuin 95 %:ssa lumejaksoista. Kumoaa: poikkeama ≤ 0. Muuten: ei ratkea |
| T2 Negatiivinen kontrolli | Sama laskenta muille taudeille | Tukee: alkoholi on yli 95. persentiilin ja muut taudit eivät ole. Kumoaa: muiden tautien poikkeama ≥ alkoholin poikkeama. Muuten: ei ratkea |
| T3 Ajoitus | Alkoholin myynti 15 vuotta täyttäneille (Turso, l / hlö) ja alkoholikuolleisuus 1972–2024. Log-muutokset, rajaus, AR(1), viive 0–1 v, Šidák. | Tukee: r > 0 ja p < 0,05. Kumoaa: r ≤ 0. Muuten: ei ratkea |

- **Lisätieto, ei vaikuta tulokseen:** sama T1-laskenta henkirikoksille (koodi 51) sekä miehille ja
  naisille erikseen.

## H6: tulos

- **Laskettu:** 27.11.2026.
- **T1 Luonnollinen koe: ei ratkea.**
  - Alkoholikuolleisuus oli 2004–2007 keskimäärin +15 % vuosien 1992–2003 trendistä.
  - Se on suurempi kuin 19:ssä 21 lumejaksosta (90 %), kun kirjattu raja oli 95 %.
  - Kuolleisuus nousi jo ennen alennusta (22 → 30 / 100 000 vuosina 1994–2003), mikä vaikeuttaa
    katkoksen erottamista.
  - Raakaluvut: 2003: 30,2 → 2004: 35,4 → 2007: 40,2.
- **T2 Negatiivinen kontrolli: ei ratkea.** Muut taudet −5 % trendistä (persentiili 5). Kontrolli
  käyttäytyi ennustetusti, mutta tukeminen edellytti, että alkoholi ylittää 95. persentiilin.
- **T3 Ajoitus: tukee.** Myynnin muutos → alkoholikuolleisuuden muutos r = +0,34 (viive 1 v,
  p = 0,03, n = 52).
- **Lisätieto:**
  - Miehet +16 % (persentiili 95), naiset +10 % (persentiili 86).
  - Henkirikokset +3 % (persentiili 52), eli henkirikoksissa ei näy katkosta.
- **Tila:** ehdokas, koska yksi heikko testi tukee eikä mikään kumoa.

## H6 / T4–T5 Hinta-annos ja korotusvuodet

- **Kirjattu:** 27.11.2026, ennen laskentaa.
- **Miksi hinta eikä verokalenteri:** kattavaa virallista luetteloa veronmuutoksista ei löytynyt.
  Annos mitataan siksi alkoholijuomien reaalihinnan muutoksena, jota verotus pääosin ohjaa.
- **Aineisto:**
  - StatFin 15b5, kuluttajahintaindeksi kuukausittain 1995–: 02.1 Alkoholijuomat ja 0 Yhteensä.
  - Vuoden reaalihinta = alkoholijuomien vuosikeskiarvo / kokonaisindeksin vuosikeskiarvo.
  - Kuolleisuus kuten T1:ssä (11ay, koodi 41, ikävakioitu).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T4 Hinta-annos | Reaalihinnan log-muutos ja alkoholikuolleisuuden log-muutos 1996–2025. Rajaus, AR(1), viive 0–1 v, Šidák. | Tukee: r < 0 ja p < 0,05. Kumoaa: r ≥ 0. Muuten: ei ratkea |
| T5 Korotusvuodet | Vuodet 2005–2024, joina reaalihinta nousi vähintään 3 % (määräytyy aineistosta). Verrataan alkoholikuolleisuuden log-muutoksen keskiarvoa seuraavana vuonna (t + 1) korotusvuosien ja muiden vuosien välillä. Permutaatiotesti: korotusvuosien leimat sekoitetaan 5 000 kertaa. | Tukee: korotusvuosien jälkeen kuolleisuus laskee enemmän ja yksisuuntainen p < 0,05. Kumoaa: ei laske enemmän. Muuten: ei ratkea |

- **Lisätieto, ei vaikuta tulokseen:**
  - T4 ilman vuotta 2004, jolloin jäljelle jäävät korotukset ja pienet muutokset.
  - Myynnin vaste samalla asetelmalla.

## H6 / T4–T5: tulos

- **Laskettu:** 27.11.2026.
- **T4 Hinta-annos: ei ratkea.**
  - r = −0,35 (viive 0 v, p = 0,12, n = 29).
  - Ilman vuotta 2004: r = −0,20 (p = 0,51).
  - Myynti samalla asetelmalla: r = −0,35 (p = 0,13).
- **T5 Korotusvuodet: ei ratkea.**
  - Aineistosta tunnistuneet vuodet: 2008, 2009, 2012 ja 2018.
  - Kuolleisuus muuttui seuraavana vuonna −2,8 %, muina vuosina −1,4 % (p = 0,31).
- **Reaalihinta:**
  - 2003: 110 → 2004: 94 → 2007: 87.
  - Nousu 2008–2014 takaisin tasolle 101.
- **Tulkinta:**
  - Järjestys sopii väitteeseen: hinta laski 2004 ja kuolleisuus nousi, ja kun hinta nousi
    2008–2014, kuolleisuus kääntyi laskuun.
  - Vuositason aineisto (alle 30 vuotta) ei kuitenkaan riitä erottamaan vaikutusta muusta
    vaihtelusta.
- **Tila:** ehdokas ennallaan.

## H7. Työttömyys → itsemurhat

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Tausta:** Suomen itsemurhakuolleisuus oli huipussaan 1990, juuri ennen lamaa, ja laski laman
  aikana. Vaikutuksen suunta on siksi kiistanalainen.
- **Väite:** työttömyyden nousu lisää itsemurhia.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos–vaste | 18 maakuntaa ilman Ahvenanmaata. Itsemurhat: StatFin 13u5, koodi 50, kaikki iät; hyvinvointialueet yhdistetään maakunniksi, Uusimaa = HVA01–04 + Helsinki. Väestö ja työttömyysaste (työttömät / työvoima, kaikki iät): StatFin 115w. Malli log(itsemurhat / 100 000)(t) ~ työttömyysaste(t − 1), kiinteät alue- ja vuosivaikutukset, 1988–2024. Permutaatio: maakuntien työttömyyssarjojen sekoitus 2 000 kertaa. | Tukee: kerroin > 0 ja p < 0,05. Kumoaa: kerroin ≤ 0. Muuten: ei ratkea |
| T2 Ajoitus koko maassa | Itsemurhat 25–64-vuotiailla (StatFin 11by: 25–44 + 45–64, lukumäärä) ja työttömyysaste (Turso: työvoimatutkimuksen historiallinen sarja), 1960–2018. Log-muutos ja muutos %-yks., rajaus, AR(1), viive 0–1 v, Šidák. | Tukee: r > 0 ja p < 0,05. Kumoaa: r ≤ 0. Muuten: ei ratkea |

- **Lisätieto, ei vaikuta tulokseen:** T1 miehille ja naisille erikseen, jos aineisto sen sallii.
  Lisäksi itsemurhat 1980–2005 laman ajoituksen näyttämiseksi.

## H7: tulos

- **Laskettu:** 27.11.2026.
- **T1 Annos–vaste: kumoaa.** 1 %-yks. muita suurempi työttömyys → itsemurhat −0,3 % seuraavana
  vuonna (p = 0,63, 18 maakuntaa, 1988–2024).
- **T2 Ajoitus koko maassa: ei ratkea.**
  - r = +0,12 (viive 1 v, p = 0,60, n = 57).
  - Miehet +0,17, naiset +0,26 (p = 0,09).
- **Korjaus taustatietoon:** 25–64-vuotiaiden itsemurhat eivät laskeneet laman aikana. Lukumäärä
  oli korkeimmillaan 1990–1993 (huippu 1992: 1 138) ja kääntyi laskuun vasta 1994–1996. Merkinnän
  tausta koski koko väestön kuolleisuuslukua, ja se oli epätarkka.
- **Tila:** kumottu, koska vahva asetelma kumoaa.
- **Tulkinta:** maakuntien väliset työttömyyserot eivät ennusta itsemurhien eroja. Koko maan
  tasollakin yhteys on heikko. Itsemurhien nousu 1980-luvun lopulla alkoi ennen lamaa, ja niiden
  pitkä lasku 1990-luvun puolivälistä alkaen tapahtui työttömyyden ollessa yhä korkea.

## H8. Alkoholi → itsemurhat

- **Kirjattu:** 27.11.2026, ennen laskentaa. H7:n testaamaton selitys.
- **Väite:** alkoholinkäytön kasvu lisää itsemurhia.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Ajoitus Suomessa | Alkoholin myynti 15 vuotta täyttäneille (Turso) → itsemurhat 25–64-vuotiailla (StatFin 11by), 1961–2024. Log-muutokset, rajaus, AR(1), viive 0–1 v, Šidák. | Tukee: r > 0 ja p < 0,05. Kumoaa: r ≤ 0. Muuten: ei ratkea |
| T2 Toisto Pohjoismaissa | Ruotsi, Norja ja Tanska: alkoholin myynti (Turso) → ikävakioitu itsemurhakuolleisuus (Eurostat hlth_cd_asdr 1994–2010 ja hlth_cd_asdr2 2011–2023, sauman yli ei lasketa muutosta). Menetelmä kuten T1, maat yhdessä. | Kuten T1 |
| T3 Luonnollinen koe 2004 | Itsemurhien ikävakioitu kuolleisuus (StatFin 11ay, koodi 50). Menetelmä kuten H6:n T1:ssä (trendi 1992–2003, poikkeama 2004–2007, samat lumejaksot). | Tukee: poikkeama > 0 ja suurempi kuin 95 %:ssa lumejaksoista. Kumoaa: poikkeama ≤ 0. Muuten: ei ratkea |

## H9. Masennuslääkkeet → itsemurhat

- **Kirjattu:** 27.11.2026, ennen laskentaa. H7:n testaamaton selitys.
- **Väite:** masennuslääkkeiden käytön kasvu vähentää itsemurhia.
- **Rajoite:** Suomen itsemurhien suurin lasku (1990–2000) on ennen lääkeaineiston alkua.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto Pohjoismaissa | Suomi, Ruotsi, Norja ja Tanska 2000–2023: masennuslääkkeiden käyttö (Turso: N06A, DDD / 1 000 as. / vrk) → ikävakioitu itsemurhakuolleisuus (Eurostat, kuten H8:n T2). Log-muutokset, rajaus, AR(1), viive 0–1 v, Šidák, maat yhdessä. | Tukee: r < 0 ja p < 0,05. Kumoaa: r ≥ 0. Muuten: ei ratkea |

## H8: tulos

- **Laskettu:** 27.11.2026.
- **T1 Ajoitus Suomessa: tukee.** r = +0,35 (viive 0 v, p = 0,009, n = 63).
- **T2 Toisto Pohjoismaissa: kumoaa.**
  - Ruotsi, Norja ja Tanska yhdessä r = −0,17 (p = 0,28).
  - Maittain: Ruotsi −0,39, Norja −0,30, Tanska −0,33. Suomi samalla Eurostat-aineistolla 1995–2023:
    +0,28.
- **T3 Luonnollinen koe 2004: ei ratkea.** Itsemurhat 2004–2007 +1 % trendistä, suurempi kuin
  11:ssä 21 lumejaksosta.
- **Tila:** ristiriitainen. Tukeva ajoitus Suomessa, kumoava toisto muissa maissa (keskitason
  asetelma).
- **Tulkinta:** alkoholin ja itsemurhien yhteys näkyy Suomessa, mutta ei muissa Pohjoismaissa. Se
  sopii ajatukseen suomalaisen humalahakuisen juomatavan erityispiirteestä, mutta sitä ei ole
  testattu. Veronalennus 2004 ei näy itsemurhissa, vaikka se näkyi alkoholikuolleisuudessa (H6).

## H9: tulos

- **Laskettu:** 27.11.2026.
- **T1 Toisto Pohjoismaissa: tukee.**
  - Neljä maata yhdessä r = −0,27 (viive 0 v, p = 0,03, n = 79).
  - Maittain: Norja −0,56 (p = 0,02), Ruotsi −0,33, Tanska −0,30, Suomi +0,23.
- **Tila:** ehdokas.
- **Varaukset:**
  - Samanaikainen yhteys (viive 0) ei kerro suuntaa.
  - Suomessa yhteys on päinvastainen.
  - Suomen itsemurhien suurin lasku (1990–2000) on ennen lääkeaineiston alkua.

## H10. Oppivelvollisuuden laajennus 2021 → nuorten syrjäytyminen koulutuksesta ja työstä

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Tausta:** oppivelvollisuus laajeni 18 ikävuoteen ikäluokasta 2005 alkaen (peruskoulun päättäneet
  keväällä 2021). Ikäluokka 2005 täytti 18 vuotta 2023, ikäluokka 2006 vuonna 2024.
- **Väite:** laajennus vähensi niiden 18-vuotiaiden osuutta, jotka eivät opiskele eivätkä ole töissä.
- **Aineisto:** StatFin 115c, väestö pääasiallisen toiminnan mukaan ikävuosittain 31.12., 1987–2024.
  - Mittari: (työttömät + muut työvoiman ulkopuolella olevat) / koko ikäluokka, %.
  - Alle 18-vuotiaat on luokiteltu opiskelijoiksi vuodesta 2005, joten testi tehdään 18-vuotiailla.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | 18-vuotiaat: osuuden lineaarinen trendi 2011–2022, poikkeama siitä keskimäärin 2023–2024 (%-yks.). Lumejaksot: kaikki kaksivuotiset jaksot, joiden alkuvuosi on 1999–2021 ja joilla on 12 vuoden esijakso, laskettuina samoin. | Tukee: poikkeama < 0 ja pienempi kuin 95 %:ssa lumejaksoista. Kumoaa: poikkeama ≥ 0. Muuten: ei ratkea |
| T2 Vertailuryhmä | 21-vuotiaat (ikäluokat 2002–2003, eivät laajennuksen piirissä), sama laskenta | Tukee: T1 tukee ja 21-vuotiaiden poikkeama ei ole lumejaksojen alimman 5 %:n joukossa. Kumoaa: 21-vuotiaiden poikkeama on yhtä suuri tai suurempi lasku kuin 18-vuotiaiden. Muuten: ei ratkea |

- **Lisätieto, ei vaikuta tulokseen:** opiskelijoiden osuus 18-vuotiaista, tytöt ja pojat
  erikseen, sekä 19-vuotiaat vuonna 2024 (ikäluokka 2005).

## H10: tulos

- **Laskettu:** 27.11.2026.
- **T1 Luonnollinen koe: kumoaa.**
  - 18-vuotiaat, jotka eivät opiskele eivätkä ole töissä: 2023–2024 +0,5 %-yks. vuosien 2011–2022
    trendistä.
  - Osuus 2022: 4,9 % → 2023: 5,9 % → 2024: 4,9 %.
- **T2 Vertailuryhmä: ei ratkea.** 21-vuotiaat +0,6 %-yks. trendistä.
- **Lisätieto:**
  - Opiskelijoiden osuus 18-vuotiaista +2,0 %-yks. trendistä (suurempi kuin 18:ssa 23
    lumejaksosta, ei poikkeuksellinen).
  - Pojat +0,7 ja tytöt +0,3 %-yks.
  - 19-vuotiaiden osuus laski 2024 (20,4 → 17,1 %), mutta samankokoiset vuosimuutokset ovat
    tavallisia (esim. 2021: −5,1).
- **Tila:** kumottu, koska vahva asetelma kumoaa.
- **Rajoite, joka rajaa tulkintaa:**
  - Tilasto mitataan 31.12. Silloin koko ikäluokka on jo täyttänyt 18, ja oppivelvollisuus on
    päättynyt.
  - Testi mittaa siksi, jatkuuko vaikutus oppivelvollisuuden päättymisen jälkeen. Sitä, pysyivätkö
    nuoret koulussa oppivelvollisuuden aikana, se ei mittaa, koska alle 18-vuotiaat on luokiteltu
    opiskelijoiksi.
  - Kumottu koskee siis vain kirjattua väitettä 18-vuotiaiden tilanteesta.

## H11. Ulkomaan kansalaisten osuus → Suomen kansalaisten työllisyys

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema. Väite esiintyy usein julkisessa
  keskustelussa.
- **Väite:** kun ulkomaan kansalaisten osuus työikäisistä kasvaa, Suomen kansalaisten työllisyys
  heikkenee.
- **Aineisto:** StatFin 115f, väestö pääasiallisen toiminnan ja kansalaisuuden mukaan maakunnittain
  2000–2024. Ikäryhmä 18–64, nuorempaa ryhmää ei ole saatavilla. 18 maakuntaa ilman Ahvenanmaata.
- **Tunnettu vinouma:**
  - Maahanmuuttajat muuttavat alueille, joilla työpaikat lisääntyvät. Se vinouttaa tulosta
    myönteiseen suuntaan.
  - Kumoava tulos (kerroin ≥ 0) ei siksi todista myönteistä vaikutusta. Se kertoo vain, ettei
    väitettyä heikkenemistä näy.
  - Vinouma ei voi tuottaa väitteen suuntaista tulosta, joten tukeva tulos olisi merkittävä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos–vaste | Suomen kansalaisten työllisyysaste 18–64 (työlliset / väestö, %) vuonna t vs. ulkomaan kansalaisten osuus 18–64-vuotiaista (%) vuonna t − 1. Kiinteät alue- ja vuosivaikutukset, 2001–2024. Permutaatio: maakuntien osuussarjojen sekoitus 2 000 kertaa. | Tukee: kerroin < 0 ja yksisuuntainen p < 0,05. Kumoaa: kerroin ≥ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Sama asetelma, seurauksena Suomen kansalaisten työttömyysaste 18–64 (työttömät / työvoima) | Tukee: kerroin > 0 ja p < 0,05. Kumoaa: kerroin ≤ 0. Muuten: ei ratkea |

## H11: päätestien tulos ja tarkistukset

- **Laskettu:** 27.11.2026.
- **T1: tukee.** Kerroin −0,99 %-yks. (p = 0,003).
- **T2: tukee.** Kerroin +0,78 %-yks. (p = 0,003).
- **Tarkistukset:** kirjattu päätestien jälkeen ja ennen tarkistusten laskentaa. Vaikutus on
  epätavallisen suuri (lähes prosenttiyksikkö työllisyyttä osuuden prosenttiyksikköä kohden), ja
  tunnetaan kaksi syytä, jotka voivat tuottaa saman tuloksen ilman vaikutusta.

| Tarkistus | Asetelma | Seuraus |
|---|---|---|
| R1 Ennakkotesti | Selittäjänä osuus vuonna t + 2. Tulevaisuuden osuus ei voi vaikuttaa nykyiseen työllisyyteen. | Jos kerroin on samaa merkkiä, p < 0,05 ja vähintään puolet T1:n kertoimesta, yhteys johtuu alueiden pitkistä kehityssuunnista. T1 ja T2 merkitään "ei ratkea" |
| R2 Aluekohtaiset trendit | T1:n malliin lisätään kunkin maakunnan oma lineaarinen trendi | Jos kerroin ei ole enää negatiivinen yksisuuntaisella p < 0,05, T1 merkitään "ei ratkea" |
| R3 Poikkeusvuodet pois | T1 ilman vuosia 2015–2017 (turvapaikanhakijat) ja 2022–2024 (Ukrainan tilapäinen suojelu) | Lisätieto, ei muuta tulosta |
| R4 Kansalaisuuden saaminen | Ei voi testata tällä aineistolla, koska alueittaista syntyperää tai kieltä ei ole | Kirjataan rajoitteeksi |

## H11: tarkistusten tulos

- **Laskettu:** 27.11.2026.
- **R1 Ennakkotesti: ei läpäise.** Osuus vuonna t + 2 → työllisyys vuonna t: −0,83 (p = 0,003), eli
  lähes yhtä suuri kuin T1:n −0,99.
- **R2 Aluekohtaiset trendit: ei läpäise.** Kerroin −0,16 (p = 0,32).
- **R3 Poikkeusvuodet pois:** −1,08 (p = 0,002). Tulos ei johdu vuosista 2015–2017 tai 2022–2024.
- **Seuraus kirjattujen sääntöjen mukaan:** T1 ja T2 merkitään "ei ratkea". H11:n tila on oletus.
- **Tulkinta:**
  - Ulkomaan kansalaisten osuus on kasvanut eniten maakunnissa, joiden Suomen kansalaisten
    työllisyys on kehittynyt muita heikommin.
  - Yhteys syntyy alueiden pitkistä kehityssuunnista. Aineisto ei osoita, että osuuden kasvu olisi
    heikentänyt työllisyyttä vuodesta toiseen.
  - Kansalaisuuden saamisen vaikutusta Suomen kansalaisten ryhmän koostumukseen ei voitu testata.

## Sääntölisäys: maakuntatestien vakiotarkistukset

- **Kirjattu:** 27.11.2026, H11:n tarkistusten jälkeen ja ennen kuin aiemmat maakuntatestit ajetaan
  uudelleen.
- **Koskee:** kaikkia maakuntapaneelitestejä (kiinteät alue- ja vuosivaikutukset):
  - H1 / T2
  - H1e / T2
  - H1g / T3
  - H7 / T1
  - jatkossa kaikkia uusia.
- H11 noudattaa jo samoja tarkistuksia.

**Tarkistukset:**

1. **Ennakkotesti:** selittäjä vuonna t + 2 samassa mallissa.
   - Epäonnistuu, jos kerroin on samaa merkkiä kuin päätestissä, p < 0,05 ja vähintään puolet
     päätestin kertoimesta.
2. **Aluekohtaiset trendit:** päätestin malliin lisätään kunkin maakunnan oma lineaarinen trendi.
   - Tukee, jos kerroin on ennustettua merkkiä ja yksisuuntainen p < 0,05.

**Seuraukset:**

- **Jos päätesti tukee:** tulos muuttuu "ei ratkea", jos ennakkotesti epäonnistuu tai trendimalli ei
  tue.
- **Jos päätesti kumoaa:** tulos muuttuu "ei ratkea", jos trendimalli tukee. Silloin alueiden pitkät
  kehityssuunnat ovat voineet peittää vaikutuksen.
- **Jos päätesti ei ratkea:** tulos ei muutu.
- Kaikkien tarkistusten luvut näytetään aina. Permutaatiot tehdään 1 000 kertaa.

## Vakiotarkistukset: tulos

- **Laskettu:** 27.11.2026. Yksikään tulos ei muuttunut.

| Testi | Päätesti | Ennakkotesti (t + 2) | Aluekohtaiset trendit |
|---|---|---|---|
| H1 / T2 | kumoaa | −0,09 % (p = 0,32) | +0,26 % (ennustettu −, p = 0,94) |
| H1e / T2 | ei ratkea | +0,09 % (p = 0,33) | −0,27 % (ennustettu +, p = 0,89) |
| H1g / T3 | kumoaa | 10 % → −3,1 % (p = 0,19) | 10 % → −4,4 % (ennustettu +, p = 0,95) |
| H7 / T1 | kumoaa | +0,4 % (p = 0,35) | +0,7 % (ennustettu +, p = 0,18) |

- **Tulkinta:**
  - Toisin kuin H11:ssä, näissä testeissä alueiden pitkät kehityssuunnat eivät selitä tuloksia eivätkä
    peitä vaikutuksia.
  - H7:ssä trendimallin suunta on ennustettu, mutta ei merkitsevä. Kumoava tulos jää voimaan.

## H12. Taantuma → vähemmän liikennekuolemia

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** kun työttömyys nousee, liikennekuolemat vähenevät, koska työmatkoja ja muuta ajoa on
  vähemmän.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Ajoitus Suomessa | Työttömyysaste (Turso: työvoimatutkimuksen historiallinen sarja) → maaliikennetapaturmien ikävakioitu kuolleisuus (StatFin 11ay, koodi 42), 1972–2018. Muutos %-yks. ja log-muutos, rajaus, AR(1), viive 0–1 v, Šidák. | Tukee: r < 0 ja p < 0,05. Kumoaa: r ≥ 0. Muuten: ei ratkea |
| T2 Toisto Pohjoismaissa | Ruotsi, Norja ja Tanska 2000–2024: työttömyys 15–74 (Eurostat lfsa_urgan) → tieliikennekuolemat miljoonaa asukasta kohden (Eurostat tran_sf_roadus). Menetelmä kuten T1, maat yhdessä. | Kuten T1 |
| T3 Annos–vaste | 18 maakuntaa 1988–2024. Liikennekuolemat (StatFin 13u5, koodi 42, hyvinvointialueet yhdistettyinä maakunniksi kuten H7:ssä), log((kuolleet + 1) / väestö · 100 000). Työttömyysaste (115w) samana vuonna. Kiinteät alue- ja vuosivaikutukset, permutaatio 2 000 kertaa, vakiotarkistukset. | Tukee: kerroin < 0 ja p < 0,05. Kumoaa: kerroin ≥ 0. Muuten: ei ratkea |

## H12: tulos

- **Laskettu:** 27.11.2026.
- **T1 Ajoitus Suomessa: ei ratkea.** r = −0,28 (viive 0 v, p = 0,12, n = 46).
- **T2 Toisto Pohjoismaissa: tukee.**
  - Ruotsi, Norja ja Tanska yhdessä r = −0,43 (viive 1 v, p < 0,001, n = 72).
  - Maittain: Ruotsi −0,54, Tanska −0,50, Norja −0,37. Suomi samalla Eurostat-aineistolla
    2000–2024: +0,34.
- **T3 Annos–vaste: ei ratkea (vakiotarkistus muutti).**
  - Päätesti −2,6 % työttömyyden prosenttiyksikköä kohden (p = 0,02), eli tukee.
  - Ennakkotesti −1,4 % (p = 0,17), ei epäonnistu.
  - Aluekohtaiset trendit −0,3 % (p = 0,41), eivät tue, joten tulos muuttui "ei ratkea".
- **Tila:** ehdokas, koska toisto tukee eikä mikään kumoa.
- **Tulkinta:**
  - Muissa Pohjoismaissa liikennekuolemat ovat vähentyneet työttömyyden noustessa, kuten
    taantumahypoteesi ennustaa.
  - Suomessa yhteys on heikompi, ja 2000-luvulla jopa päinvastainen.
  - Maakuntien välinen yhteys selittyy alueiden pitkillä kehityssuunnilla: liikennekuolemat ovat
    vähentyneet eniten maakunnissa, joissa työttömyys on kehittynyt muita heikommin.

## H13. Talouskasvun ja päästöjen irtikytkentä 2000-luvulla

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** talouskasvu ja päästöt kulkivat ennen tiiviisti yhdessä, mutta vuodesta 2005 alkaen
  yhteys heikkeni. Päästöjen jousto BKT:n suhteen on pienempi kuin ennen, ja päästöt laskevat
  vaikka talous kasvaa.
- **Jousto:** kulmakerroin, kun päästöjen log-muutosta selitetään BKT:n log-muutoksella samana vuonna.
  Muutoksia ei suodateta.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Suomi pitkällä aikavälillä | OWID: alueperusteiset CO₂-päästöt ja Maddison: BKT yhteensä (Turso), jousto 1961–2004 vs. 2005–2022. Ero testataan lohkobootstrapilla (3 vuoden lohkot, 5 000 toistoa). | Tukee: jousto pienempi 2005– ja yksisuuntainen p < 0,05. Kumoaa: jousto ei pienempi. Muuten: ei ratkea |
| T2 Toisto Pohjoismaissa | Ruotsi, Norja ja Tanska: kasvihuonekaasupäästöt ilman maankäyttösektoria (Eurostat env_air_gge, TOTX4_MEMO) ja kiinteähintainen BKT (nama_10_gdp CLV10_MNAC). Jousto 1996–2004 vs. 2005–2024, maakohtaiset vakiot, lohkobootstrap kuten T1. | Kuten T1 |
| T3 Absoluuttinen irtikytkentä | Suomi, Ruotsi, Norja ja Tanska: BKT:n ja kasvihuonekaasupäästöjen kokonaismuutos 2005 → 2024 | Tukee: kaikissa neljässä BKT kasvoi ja päästöt laskivat. Kumoaa: vähintään kahdessa päästöt kasvoivat. Muuten: ei ratkea |

## H13: tulos

- **Laskettu:** 27.11.2026.
- **T1 Suomi: kumoaa.** Jousto 1961–2004 0,39, 2005–2022 0,86 (p = 0,83).
- **T2 Toisto Pohjoismaissa: kumoaa.** Jousto 1996–2004 −0,95, 2005–2024 0,99.
- **T3 Absoluuttinen irtikytkentä: tukee.** 2005 → 2024 BKT kasvoi ja päästöt laskivat kaikissa
  neljässä maassa:

  | Maa | BKT | Päästöt |
  |---|---|---|
  | Suomi | +14 % | −44 % |
  | Ruotsi | +39 % | −28 % |
  | Norja | +36 % | −18 % |
  | Tanska | +30 % | −46 % |

- **Tila:** kumottu, koska kaksi testiä kumoaa.
- **Operationalisoinnin virhe (kirjattu tuloksen jälkeen):**
  - Vuosimuutosten jousto mittaa sitä, miten päästöt reagoivat suhdanteisiin. Se ei mittaa pitkää
    kehityssuuntaa.
  - Väitteen ydin, eli päästöt laskevat talouden kasvaessa, näkyy jouston sijaan vakiotermissä:
    päästöjen muutos nollakasvun vuonna.
  - Päästöt reagoivat suhdanteisiin edelleen voimakkaasti, mutta niiden pitkä kehityssuunta irtosi
    kasvusta.
  - Kirjattua tulosta ei muuteta. Oikealla mittarilla kirjattava tarkennus H13b ei olisi ennalta
    kirjattu suhteessa näihin lukuihin.

## H14. Avioerolain uudistus 1988 → avioerot

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Tausta:** 1.1.1988 voimaan tullut avioliittolain uudistus poisti syyllisyysperusteet. Avioeron sai
  puolen vuoden harkinta-ajan jälkeen tai kahden vuoden erillään asumisen perusteella.
- **Väite:** uudistus lisäsi avioeroja.
- **Aineisto:** StatFin 121v, avioerot, solmitut avioliitot ja väkiluku vuosittain. Mittari on
  tapahtumat 1 000 asukasta kohden (log).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Avioerot: lineaarinen trendi 1976–1987, poikkeama keskimäärin 1988–1991. Lumejaksot: kaikki nelivuotiset jaksot, joiden alkuvuosi on 1960–2021 ja joilla on 12 vuoden esijakso, eikä jakso tai esijakso osu vuosiin 1988–1991. | Tukee: poikkeama > 0 ja suurempi kuin 95 %:ssa lumejaksoista. Kumoaa: poikkeama ≤ 0. Muuten: ei ratkea |
| T2 Negatiivinen kontrolli | Solmitut avioliitot, sama laskenta | Tukee: T1 tukee ja avioliitot eivät ylitä 95 %:a. Kumoaa: avioliittojen poikkeama ≥ avioerojen poikkeama. Muuten: ei ratkea |

- **Lisätieto, ei vaikuta tulokseen:** poikkeama 1992–1999 (pysyikö taso koholla vai purkautuiko
  vain kasautunut jono).

## H14: tulos

- **Laskettu:** 27.11.2026.
- **T1 Luonnollinen koe: tukee.**
  - Avioerot 1988–1991 +39 % vuosien 1976–1987 trendistä.
  - Poikkeama on suurempi kuin kaikissa 43 lumejaksossa.
  - Avioeroja 1 000 asukasta kohden: 1987: 2,05 → 1988: 2,45 → 1989: 2,89.
- **T2 Negatiivinen kontrolli: tukee.** Solmitut avioliitot +1 % trendistä (suurempi kuin 28:ssa 43
  lumejaksosta).
- **Lisätieto:** 1992–1999 avioeroja oli edelleen +50 % vanhan trendin yläpuolella. Uudistus nosti
  tasoa pysyvästi, eikä se vain purkanut kasautuneita eroja.
- **Tila:** tuettu, koska kaksi eri asetelmaa tukee, niistä yksi vahva, eikä mikään kumoa.

## H15. Euron käyttöönotto 2002 → hinnat

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** euron käyttöönotto käteisenä tammikuussa 2002 nosti hintoja Suomessa, koska hintoja
  pyöristettiin ylöspäin. Vaikutus näkyy eniten pienissä ostoksissa, kuten ravintoloissa ja
  kahviloissa.
- **Aineisto:** Eurostat prc_hicp_aind, yhdenmukaistettu kuluttajahintaindeksi, vuosimuutos %
  (RCH_A_AVG). Vertailuryhmä on Ruotsi, Tanska ja Norja, joissa euroa ei otettu käyttöön.
- **Tunnusluku:** Suomen inflaatio miinus vertailumaiden keskiarvo samana vuonna.
- **Lumevuodet:** 1997–2019 ilman vuosia 2001–2003. Vuodet 2020– jätetään pois, koska pandemia ja
  energiakriisi osuivat maihin eri tavoin.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Kokonaisindeksi | CP00, vuosi 2002 | Tukee: ero > 0 ja suurempi kuin 95 %:ssa lumevuosista. Kumoaa: ero ≤ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | CP111 ravintolat ja kahvilat, vuosi 2002 | Kuten T1 |

- **Lisätieto:** samat erot vuosina 2001 ja 2003.

## H15: tulos

- **Laskettu:** 27.11.2026.
- **T1 Kokonaisindeksi: ei ratkea.**
  - Suomi 2,0 %, vertailumaat keskimäärin 1,7 % (Ruotsi 1,9, Tanska 2,4, Norja 0,8).
  - Ero +0,3 %-yks., suurempi kuin 14:ssä 20 lumevuodesta (suurin lumevuosien ero +2,0).
  - Ero oli 2001 +0,2 ja 2003 −0,8 %-yks.
- **T2 Ravintolat ja kahvilat: kumoaa.**
  - Suomi 3,0 %, vertailumaat keskimäärin 3,5 % (Ruotsi 4,3, Tanska 2,1, Norja 4,1).
  - Ero −0,5 %-yks.
- **Tila:** oletus. Tukevia testejä ei ole, ja kumoava testi on heikko asetelma.
- **Tulkinta:**
  - Euron käyttöönotto ei näy Suomen vuosi-inflaatiossa vertailumaihin nähden. Mahdollinen vaikutus
    on pienempi kuin tavallinen vuosivaihtelu (noin ±1 %-yks.).
  - Ravintoloiden ja kahviloiden hinnat, joissa pyöristyksen pitäisi näkyä selvimmin, nousivat
    Suomessa vähemmän kuin vertailumaissa.
  - Testi mittaa tilastoitua hintatasoa, ei koettua inflaatiota.

## H16. Kieltolain kumoaminen 1932 → henkirikokset

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Tausta:** kieltolaki oli voimassa 1.6.1919–5.4.1932. Sen aikana salakauppa ja trokaus
  yleistyivät.
- **Väite:** kieltolain kumoaminen vähensi henkirikoksia, koska laittomien alkoholimarkkinoiden
  väkivalta väheni.
- **Aineisto:** poliisin tietoon tulleet tapot ja murhat (Turso: Vuorela, historiallinen
  rikostilasto, 1927–2022, lukumäärät) ja väkiluku (StatFin 121v). Mittari on rikokset 100 000
  asukasta kohden.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Log-muutos viiden vuoden keskiarvosta 1927–1931 keskiarvoon 1933–1937. Lumejaksot: sama tunnusluku jokaiselle vuodelle t, jolla jaksot t − 5 … t + 4 ovat vuosien 1949–2022 sisällä (sotavuodet ja niiden jälkeinen aika pois). | Tukee: muutos < 0 ja jyrkempi kuin 95 %:ssa lumejaksoista. Kumoaa: muutos ≥ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Poliisin tietoon tulleet pahoinpitelyt, sama laskenta | Kuten T1 |

- **Rajoitteet:**
  - 1930-luvun lama (1929–1933) osuu samaan aikaan.
  - Ennen kumoamista on vain viisi vuotta aineistoa, joten trendiä ei voi sovittaa.

## H16: tulos

- **Laskettu:** 27.11.2026.
- **T1 Luonnollinen koe: tukee.**
  - Tapot ja murhat 100 000 asukasta kohden laskivat 1927–1931 → 1933–1937 −35 %.
  - Lasku on jyrkempi kuin kaikissa 65 lumejaksossa (jyrkin −25 %).
  - Tasot: 1929: 10,4 → 1932: 9,5 → 1937: 5,3.
- **T2 Täsmällisyys: kumoaa.** Pahoinpitelyt +7 % (1929: 132 → 1937: 131 / 100 000).
- **Tila:** ristiriitainen, koska vahva asetelma tukee ja heikko kumoaa.
- **Tulkinta:**
  - Kieltolain kumoamisen jälkeen vähenivät tapot ja murhat, mutta eivät pahoinpitelyt.
  - Tämä sopii ajatukseen, että kuolemaan johtanut väkivalta liittyi laittomiin
    alkoholimarkkinoihin eikä alkoholinkäyttöön yleensä, mutta tätä ei ole testattu.
  - Henkirikokset olivat huipussaan jo 1929, joten lama ja muut 1930-luvun muutokset voivat selittää
    osan laskusta.

## H17. Neuvolalaki 1944 → imeväis- ja äitiyskuolleisuus

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Kartassa:** solmu neuvolalaki-1944 ("Kunnallinen äitiys- ja lastenneuvola", ongelma: äitiys- ja
  lapsikuolleisuus).
- **Väite:** kunnallisten äitiys- ja lastenneuvoloiden perustaminen vähensi imeväis- ja
  äitiyskuolleisuutta enemmän kuin aiempi kehitys ja sodan jälkeinen yleinen terveyden paraneminen
  selittävät.
- **Aineisto:**
  - Imeväiskuolleisuus ‰: StatFin 12aq, Turso.
  - Äitiyskuolleisuus / 100 000 synnytystä: OWID, Turso.
  - Kuolleet, elävänä syntyneet ja väkiluku: StatFin 121v.
- **Asetelma:**
  - Log-trendi 1927–1938, joten sotavuodet eivät ole mukana.
  - Poikkeama keskimäärin 1946–1951, välissä seitsemän vuoden aukko.
  - Lumejaksot: sama rakenne (12 vuoden trendi, 7 vuoden aukko, 6 vuoden jakso) kaikille
    alkuvuosille 1880–2010. Jakso ei saa osua vuosiin 1914–1922 tai 1939–1951.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Imeväiskuolleisuus | Tukee: poikkeama < 0 ja jyrkempi kuin 95 %:ssa lumejaksoista. Kumoaa: poikkeama ≥ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Äitiyskuolleisuus | Kuten T1 |
| T3 Negatiivinen kontrolli | Muun väestön kuolleisuus: (kuolleet − imeväiskuolleet) / väkiluku. Imeväiskuolleet = imeväiskuolleisuus × elävänä syntyneet. | Tukee: T1 tukee ja kontrollin poikkeama on loivempi kuin imeväiskuolleisuuden ja alle 95 %:n. Kumoaa: kontrollin poikkeama on yhtä jyrkkä tai jyrkempi kuin imeväiskuolleisuuden. Muuten: ei ratkea |

- **Rajoite:** antibiootit (penisilliini 1940-luvulla) ja sodan päättyminen osuvat samaan aikaan. T3
  erottaa vain sen, mikä koski kaikkia ikäryhmiä.

## H17: tulos

- **Laskettu:** 27.11.2026.
- **T1 Imeväiskuolleisuus: kumoaa.** 1946–1951 +6 % vuosien 1927–1938 trendistä, jyrkempi kuin
  32:ssa 69 lumejaksosta. Imeväiskuolleisuus palasi sodan jälkeen suunnilleen sotaa edeltäneelle
  uralleen, mutta ei laskenut sitä nopeammin.
- **T2 Äitiyskuolleisuus: tukee.** −68 % trendistä, jyrkempi kuin kaikissa 69 lumejaksossa. Tasot:
  1944: 443 → 1947: 214 → 1950: 146 / 100 000.
- **T3 Negatiivinen kontrolli: kumoaa (sääntö).** Muun väestön kuolleisuus −2 % trendistä. Sääntö
  merkitsee kumoavaksi, koska kontrollin poikkeama (−2 %) on jyrkempi kuin imeväiskuolleisuuden
  (+6 %). Kontrolli ei kuitenkaan laskenut poikkeuksellisesti (persentiili 41/69).
- **Tila:** kumottu, koska vahva asetelma (T1) kumoaa.
- **Tulkinta:**
  - Neuvolalain jälkeen imeväiskuolleisuus ei laskenut sotaa edeltänyttä kehitystä nopeammin.
  - Äitiyskuolleisuus sen sijaan romahti, ja parannus koski nimenomaan äitejä.
  - Äitien kohdalla neuvolat, antibiootit (lapsivuodekuume) ja sairaalasynnytysten yleistyminen
    osuvat samaan aikaan, eikä tämä asetelma erota niitä.
- **Huomio kuvaajasta (kirjattu tuloksen jälkeen):**
  - Äitiyskuolleisuuden trendi 1927–1938 oli nouseva, joten trendiin verrattu −68 % liioittelee
    muutosta.
  - Tasoihin verrattuna äitiyskuolleisuus oli 1946–1951 keskimäärin 179 / 100 000, kun se 1927–1938
    oli 340. Lasku on −47 %, edelleen suuri.
  - Kirjattua tulosta ei muuteta.

## H18. Muutto Ruotsiin seurasi työmarkkinoita

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** suuren Ruotsiin muuton vaihtelua 1960–1992 selittivät Suomen työttömyys (työntö) ja
  Ruotsin talouskasvu (veto). Paluumuutto Suomeen reagoi päinvastoin.
- **Aineisto:**
  - Suomesta Ruotsiin ja Ruotsista Suomeen muuttaneet (Turso: Korkiasaari 1993, taulu 3, 1945–1992).
  - Suomen työttömyysaste (Turso: työvoimatutkimuksen historiallinen sarja, 1959–).
  - Ruotsin BKT asukasta kohden (Gapminder fasttrack, kuten Mitä jos? -näkymässä).
- **Menetelmä:** vuosimuutokset (log tai %-yks.), rajaus 5–95 %, AR(1)-suodatus, viive 0–1 v,
  Šidák, 1961–1992.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Työntö | Suomen työttömyyden muutos → muutto Ruotsiin | Tukee: r > 0 ja p < 0,05. Kumoaa: r ≤ 0. Muuten: ei ratkea |
| T2 Veto | Ruotsin BKT:n kasvu asukasta kohden → muutto Ruotsiin | Tukee: r > 0 ja p < 0,05. Kumoaa: r ≤ 0. Muuten: ei ratkea |
| T3 Täsmällisyys | Suomen työttömyyden muutos → paluumuutto Ruotsista | Tukee: r < 0 ja p < 0,05. Kumoaa: r ≥ 0. Muuten: ei ratkea |

## H18: tulos

- **Laskettu:** 27.11.2026.
- **T1 Työntö: kumoaa.** r = −0,30 (viive 0 v, p = 0,18, n = 32), eli suunta oli päinvastainen.
- **T2 Veto: ei ratkea.** r = +0,25 (p = 0,31).
- **T3 Paluumuutto: ei ratkea.** r = −0,39 (viive 1 v, p = 0,06).
- **Tila:** oletus. Tukevia testejä ei ole, ja kumoava testi on heikko asetelma.
- **Tulkinta:**
  - Suomen työttömyyden nousu ei lisännyt muuttoa Ruotsiin samana tai seuraavana vuonna.
  - Todennäköinen syy, jota ei ole testattu: Suomen ja Ruotsin suhdanteet kulkevat yhdessä, joten
    kun Suomen työttömyys nousee, Ruotsin veto heikkenee samaan aikaan.
  - Oikea mittari olisi maiden välinen ero, eli Ruotsin ja Suomen työmarkkinatilanteen erotus.

## H19. Nopeusrajoitukset käänsivät liikennekuolemat

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** liikennekuolemat kääntyivät laskuun vuonna 1973, kun yleinen nopeusrajoitus vakinaistettiin.
  Seuraavina vuosina tulivat lisäksi turvavyöpakko (1975) ja muut toimet. Pelkkä liikenteen
  väheneminen öljykriisissä 1973–1974 ei selitä käännettä.
- **Mekanismi:** nopeuden lasku vähentää kuolemia selvästi enemmän kuin loukkaantumisia, koska
  kuolemanriski kasvaa nopeuden noin neljännessä potenssissa ja loukkaantumisriski noin toisessa
  (Nilssonin potenssimalli). Liikenteen väheneminen pienentäisi kuolemia ja loukkaantumisia samassa
  suhteessa.
- **Aineisto:** tieliikenteessä kuolleet ja loukkaantuneet (StatFin 11bh, 1931–).
- **Menetelmä:**
  - Kuten H14: poikkeama log-lineaarisesta trendistä 12 vuoden esijaksolla (1961–1972), keskiarvona
    jaksolta 1973–1976.
  - Lumejaksot ovat kaikki muut 4 vuoden jaksot vuodesta 1960 alkaen, jotka eivät osu vuosiin
    1961–1976.
  - Persentiili tarkoittaa niiden lumejaksojen osuutta, joiden poikkeama oli tätä pienempi.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Katkos | Kuolleet 1973–1976 vs. trendi | Tukee: poikkeama < 0 ja alempi kuin 95 %:ssa lumejaksoista. Kumoaa: poikkeama ≥ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Kuolleisuus loukkaantuneisiin suhteutettuna (kuolleet / loukkaantuneet) 1973–1976 vs. trendi | Tukee: poikkeama < 0 ja alempi kuin 95 %:ssa lumejaksoista. Kumoaa: poikkeama ≥ 0. Muuten: ei ratkea |

- **Rajaus:** testit eivät erottele nopeusrajoitusta ja turvavyötä toisistaan.
  - Molemmat vähentävät vammojen vakavuutta.
  - Tuettu tulos tarkoittaa, että vakavuutta vähentävät toimet selittävät käänteen paremmin kuin
    liikenteen määrä.

## H19: tulos

- **Laskettu:** 27.11.2026.
- **T1 Katkos: ei ratkea.** Kuolleita oli 1973–1976 keskimäärin 26 % vähemmän kuin vuosien 1961–1972
  trendi ennusti.
  - Poikkeama oli pienempi kuin 30:ssä 33 lumejaksosta (persentiili 9 %).
  - Kirjattu raja oli 95 %, joten sitä ei aivan saavutettu.
- **T2 Täsmällisyys: ei ratkea.** Kuolleita sataa loukkaantunutta kohden oli vain 4 % trendiä vähemmän.
  Tämä on tavallista vaihtelua: poikkeama oli pienempi kuin 25:ssä 33 lumejaksosta.
- **Tila:** oletus. Testit eivät tue eivätkä kumoa väitettä.
- **Tulkinta:**
  - Kuolemat kääntyivät laskuun vuoden 1972 huipun (1 156) jälkeen. Käänne oli suuri mutta ei
    poikkeuksellinen verrattuna 1990-luvun laman ja 2000-luvun jaksoihin.
  - Ennustettua vakavuuden laskua ei näkynyt: loukkaantumiset vähenivät lähes samassa suhteessa kuin
    kuolemat. Se sopii yhtä hyvin liikenteen vähenemiseen öljykriisissä kuin nopeuden laskuun.
  - Kansallinen aikasarja ei siksi erota näitä selityksiä toisistaan.

## H20. Keskiolut ruokakauppoihin 1969

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** vuoden 1969 alkoholilaki lisäsi alkoholin kulutusta ja alkoholiin liittyvää väkivaltaa.
  - Keskiolut tuli ruokakauppoihin ja kahviloihin 1.1.1969.
  - Alkoholiliikkeitä sai perustaa myös maaseudulle.
- **Aineisto:**
  - Alkoholin myynti asukasta kohden Suomessa, Ruotsissa, Norjassa ja Tanskassa (Turso, 1960–).
  - Poliisin tietoon tulleet pahoinpitelyt ja petokset (Turso: HCS-sarjat, 1927–2022).
  - Väkiluku (StatFin 121v).
- **Menetelmä:**
  - Muutos on log-muutos vuodesta 1968 vuoteen 1969.
  - Lumevuodet ovat sarjan kaikki muut vuosimuutokset: myynnissä 1961–2024, rikoksissa 1950–2022.
  - Vuotta 2004 ei poisteta lumevuosista.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Suomen myynnin muutos miinus Ruotsin, Norjan ja Tanskan keskimääräinen muutos 1968→1969, verrattuna saman erotuksen lumevuosiin | Tukee: ero > 0 ja suurempi kuin 95 %:ssa lumevuosista. Kumoaa: ero ≤ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Pahoinpitelyt 100 000 asukasta kohden, muutos 1968→1969 verrattuna lumevuosiin | Tukee: muutos > 0 ja suurempi kuin 95 %:ssa lumevuosista. Kumoaa: muutos ≤ 0. Muuten: ei ratkea |
| T3 Kontrolli | Petokset samalla tavalla. Niiden ei pitäisi reagoida alkoholiin. | Kumoaa: petosten muutos ≥ pahoinpitelyjen muutos, jolloin kyse voi olla kirjaamisesta. Tukee: T2 tukee ja petosten muutos jää alle 95 %:n. Muuten: ei ratkea |

## H20: tulos

- **Laskettu:** 27.11.2026.
- **T1 Luonnollinen koe: tukee.**
  - Alkoholin myynti asukasta kohden kasvoi 1968→1969 Suomessa 46 % (3,9 → 5,7 litraa).
  - Ruotsissa kasvu oli 6 %, Norjassa 2 % ja Tanskassa 7 %.
  - Suomen ja vertailumaiden ero oli suurempi kuin yhdessäkään 58 lumevuodesta.
- **T2 Täsmällisyys: tukee.** Pahoinpitelyt 100 000 asukasta kohden kasvoivat 38 %. Kasvu oli
  suurempi kuin yhdessäkään 72 lumevuodesta.
- **T3 Kontrolli: tukee.** Petokset kasvoivat 8 %, mikä on tavallista vaihtelua (persentiili 60 %).
  Pahoinpitelyjen hyppy ei siis johdu yleisestä kirjaamisen muutoksesta.
- **Tila:** tuettu. Vahva asetelma (luonnollinen koe) ja täsmällisyystesti tukevat.
- **Rajaus:**
  - Pahoinpitelyt jatkoivat kasvuaan 1970-luvulla, joten testi osoittaa vain hypyn vuonna 1969, ei
    koko myöhempää kasvua.
  - Testit eivät myöskään erottele keskiolutta ja maaseudun uusia alkoholiliikkeitä toisistaan.

## H21. Vankiluvun lasku lisäsi rikollisuutta

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** kun vankiluku laski 1970-luvulta 1990-luvulle kriminaalipolitiikan muutosten myötä,
  rikollisuus kasvoi, koska vankilassa olevat eivät voi tehdä rikoksia (eristysvaikutus).
  - Väite ennustaa, että vankiluvun muutosta seuraa vastakkaissuuntainen muutos rikoksissa.
- **Aineisto:**
  - Vankeja keskimäärin päivässä (Turso: HCS, 1886–2022).
  - Poliisin tietoon tulleet ryöstöt ja pahoinpitelyt (Turso: HCS, 1927–2022).
  - Väkiluku (StatFin 121v).
  - Kaikki sarjat 100 000 asukasta kohden.
- **Menetelmä:** log-vuosimuutokset, rajaus 5–95 %, AR(1)-suodatus, viive 1–2 v, Šidák, 1950–2019.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Ajoitus | Vankiluvun muutos → ryöstöjen muutos | Tukee: r < 0 ja p < 0,05. Kumoaa: r ≥ 0. Muuten: ei ratkea |
| T2 Ajoitus | Vankiluvun muutos → pahoinpitelyjen muutos | Sama sääntö |

- **Rajaus:**
  - Rikokset voivat vaikuttaa myös vankilukuun, eli kausaalisuus voi kulkea toiseen suuntaan. Siksi
    testissä käytetään viivettä 1–2 vuotta eikä samaa vuotta.
  - Testi on heikko asetelma, joten tulos voi korkeintaan nostaa hypoteesin ehdokkaaksi tai pitää
    sen oletuksena.

## H21: tulos

- **Laskettu:** 27.11.2026.
- **T1 Ryöstöt: ei ratkea.** r = −0,18 (viive 1 v, p = 0,27, n = 69).
- **T2 Pahoinpitelyt: ei ratkea.** r = −0,12 (viive 1 v, p = 0,53, n = 69).
- **Tila:** oletus. Testit eivät tue eivätkä kumoa väitettä.
- **Tulkinta:**
  - Suunta oli väitteen mukainen, mutta vuosimuutosten yhteys oli heikko ja satunnaisvaihtelun
    rajoissa.
  - Pitkän aikavälin kuva on kaksijakoinen:
    - Vankiluku puolittui vuodesta 1965 vuoteen 1995 (146 → 64 / 100 000), ja samaan aikaan ryöstöt ja
      pahoinpitelyt kasvoivat.
    - Suuri osa kasvusta tapahtui kuitenkin jo 1965–1975, kun vankiluku oli vasta alkanut laskea.
    - Vuoden 2000 jälkeen ryöstöt vähenivät, vaikka vankiluku pysyi lähes ennallaan.
  - Yhteisiä pitkiä trendejä ei testattu, koska ne eivät erota syitä toisistaan.

## H22. EU-jäsenyys laski ruoan hintaa

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** EU-jäsenyys 1.1.1995 laski ruoan suhteellista hintaa Suomessa pysyvästi.
  - Maatalouden rajasuoja purkautui ja tuottajahinnat laskivat EU:n tasolle.
- **Aineisto:** kotitalouksien kulutusmenot käyvin hinnoin ja kiintein hinnoin (Eurostat
  nama_10_co3_p3).
  - Ruoka (CP011) ja kaikki kulutus (TOTAL).
  - Suomi 1980–, Tanska ja Norja 1975–.
- **Mittari:** ruoan suhteellinen hinta, eli ruoan hintaindeksin ja kaikkien kulutusmenojen
  hintaindeksin suhde (log). Hintaindeksi = käypä hinta / kiinteä hinta.
- **Vertailumaat:** Tanska (EU-jäsen jo 1973) ja Norja (ei jäsen).
  - Ruotsi liittyi samaan aikaan, ja sen tiedot alkavat vasta 1993, joten se esitetään vain
    kuvailevasti.
- **Lumevuodet:** kaikki muut vuodet, joilta kaikkien maiden tiedot ovat saatavilla.
  - Ruoan arvonlisäverojen muutokset (2009, 2010, 2012, 2013) jätetään lumevuosiin, mikä tekee
    testistä tiukemman.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Suomen suhteellisen ruoanhinnan muutos 1994→1995 miinus Tanskan ja Norjan keskiarvo, verrattuna saman erotuksen lumevuosiin | Tukee: ero < 0 ja pienempi kuin 95 %:ssa lumevuosista. Kumoaa: ero ≥ 0. Muuten: ei ratkea |
| T2 Pysyvyys | Sama erotus 1994→1999 (viisi vuotta), verrattuna kaikkiin muihin viiden vuoden jaksoihin, jotka eivät sisällä vuotta 1995 | Tukee: ero < 0 ja pienempi kuin 95 %:ssa lumejaksoista. Kumoaa: ero ≥ 0, eli lasku palautui. Muuten: ei ratkea |

- **Rajaus:** vuoden 1994 liikevaihtoverosta arvonlisäveroon siirtyminen osuu edeltävään vuoteen.
  Ruoan verokanta pysyi tiettävästi ennallaan, mutta tätä ei ole tarkistettu aineistosta.

## H22: tulos

- **Laskettu:** 27.11.2026.
- **T1 Luonnollinen koe: tukee.** Ruoan suhteellinen hinta muuttui 1994→1995 seuraavasti:

  | Maa | Muutos |
  |---|---|
  | Suomi | −9,6 % |
  | Tanska | −1,3 % |
  | Norja | −1,5 % |
  | Ruotsi | −1,7 % |

  - Suomen ero vertailumaihin oli −8,3 %.
  - Ero oli suurempi kuin yhdessäkään 40 lumevuodesta. Suurin lumevuoden lasku oli −3,4 %.
- **T2 Pysyvyys: tukee.** Ero 1994→1999 oli −12,2 %, eli lasku ei palautunut vaan syveni.
  - Ero oli suurempi kuin yhdessäkään 32 viiden vuoden lumejaksosta. Suurin lumejakson lasku oli
    −8,0 %.
- **Tila:** ehdokas. Molemmat tukevat testit ovat samaa asetelmaa (luonnollinen koe), ja tuettu-tila
  vaatii kaksi eri asetelmaa.
- **Huomio:** Ruotsi liittyi EU:hun samaan aikaan, mutta sen ruoan suhteellinen hinta laski vasta
  1996 ja vähemmän (noin −10 % vuoteen 1997).
  - Tämä sopii siihen, että Ruotsi oli purkanut maatalouden sääntelyä jo vuosina 1990–1991.
  - Selitystä ei ole testattu.
- **Seuraava testi:** täsmällisyys.
  - Lasku pitäisi näkyä maataloustuotteissa, kuten viljassa, lihassa ja maitotaloustuotteissa.
  - Tuontiruoassa, kuten hedelmissä, kahvissa ja teessä, sitä ei pitäisi näkyä.

## H23. Eläkeiän nosto piti 63–64-vuotiaat työssä

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** vuoden 2017 eläkeuudistus nosti 63–65-vuotiaiden työllisyyttä juuri niissä ikä- ja
  vuosiryhmissä, joita alimman vanhuuseläkeiän nousu koski.
  - Uudistus nosti alinta vanhuuseläkeikää 3 kuukaudella syntymävuotta kohden: vuonna 1954 ja
    aiemmin syntyneillä se oli 63 v, vuonna 1955 syntyneillä 63 v 3 kk ja niin edelleen, ja
    vuosina 1962–1964 syntyneillä 65 v.
- **Aineisto:** väestö pääasiallisen toiminnan ja yksivuotisiän mukaan 31.12. (StatFin 115c).
  - Työlliset ja eläkeläiset osuutena ikäryhmästä.
  - Iät 60–67, vuodet 2010–2024.
- **Annos:** se osuus ikäryhmästä, joka ei vuoden lopussa vielä uuden säännön mukaan olisi päässyt
  eläkkeelle mutta olisi päässyt vanhan säännön mukaan.
  - Kaava: annos(a, t) = rajaa(E(t−a) − a, 0, 1) − rajaa(63 − a, 0, 1), missä E(c) on syntymävuoden c
    alin eläkeikä vuosina.
  - Oletus: syntymäpäivät jakautuvat tasaisesti vuoden ympäri.
  - Annos on nolla vuoteen 2017 asti ja kaikilla alle 63-vuotiailla.
- **Malli:** kaksisuuntainen kiinteä vaikutus (ikä ja vuosi), pienimmän neliösumman menetelmä,
  heteroskedastisuuden kestävät keskivirheet (HC1).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Työllisten osuus ~ annos + ikä + vuosi | Tukee: b > 0, p < 0,05 ja esitrenditarkistus läpäisty. Kumoaa: b ≤ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Eläkeläisten osuus ~ annos + ikä + vuosi | Tukee: b < 0 ja p < 0,05. Kumoaa: b ≥ 0. Muuten: ei ratkea |

- **Esitrenditarkistus (osa T1:tä):**
  - Vuodet 2010–2017, joilla todellinen annos on nolla.
  - Selittäjänä on kolmen vuoden päähän siirretty annos, annos(a, t + 3).
  - Jos sen kerroin on positiivinen ja p < 0,05, T1 on enintään "ei ratkea".
- **Rajaus:**
  - Samaan uudistukseen kuuluivat osittainen varhennettu vanhuuseläke (61-vuotiaasta) ja
    työttömyysturvan lisäpäivien ikärajan nosto. Ne vaikuttavat myös 61–64-vuotiaisiin.
  - Annos kohdistuu kuitenkin vain eläkeiän nousun mukaisiin solmuihin.

## H23: tulos

- **Laskettu:** 27.11.2026.
- **Laskentatapa:** p-arvo on laskettu normaaliapproksimaatiolla, koska scipy ei ollut käytössä.
  Vapausasteita oli noin 100, joten ero t-jakaumaan on merkityksetön.
- **T1 Annos: tukee.** Täysi annos eli se, että koko ikäryhmä ei vielä ole eläkeiässä, nosti
  työllisten osuutta 19,3 prosenttiyksikköä (p < 0,0001, 120 ikä–vuosi-solua).
  - Esitrenditarkistus läpäistiin: b = −1,9 (p = 0,07), eli suunta oli väärä eikä merkitsevä.
- **T2 Täsmällisyys: tukee.** Eläkeläisten osuus pieneni 32,2 prosenttiyksikköä täyttä annosta kohden
  (p < 0,0001).
- **Tila:** tuettu. Vahva annosasetelma ja täsmällisyystesti tukevat.
- **Kuvaus:**
  - 63-vuotiaiden työllisyysaste nousi vuoden 2017 32,3 prosentista vuoden 2024 61,4 prosenttiin.
  - 64-vuotiaiden työllisyys nousi jo 2017–2022 (21,1 → 31,8 %), vaikka heidän annoksensa oli nolla.
    Tämä viittaa siihen, että 63-vuotiaina työssä pysyneet jatkoivat osin myös 64-vuotiaina.
  - Kun eläkeiän nousu ehti 64-vuotiaiden ikään, nousu kiihtyi: 47,8 % vuonna 2024.
  - Tämä jatkuminen ei kuulu annokseen, joten malli aliarvioi vaikutusta pikemmin kuin yliarvioi
    sitä.
  - 60–62-vuotiaiden työllisyys nousi samaan aikaan noin 10 prosenttiyksikköä.
  - Ikä- ja vuosivaikutukset poistavat tämän yleisen nousun mallista.
- **Rajaus:**
  - Malli olettaa, että eläkeiän vaikutus on sama kaikille annoksille.
  - Osa 63-vuotiaista on työttömiä tai muuten työvoiman ulkopuolella. Eläkeläisten osuuden lasku
    (32 prosenttiyksikköä) on suurempi kuin työllisten osuuden nousu (19 prosenttiyksikköä), joten
    osa siirtyi muuhun tilaan kuin työhön, esimerkiksi työttömäksi.

## H23: ennuste vuodelle 2025

- **Kirjattu:** 27.11.2026. Vuoden 2025 työssäkäyntitietoja ei ole julkaistu: StatFin 115c päättyy
  vuoteen 2024, ja tieto päivitettiin 1.7.2026.
- **Korjaus edelliseen merkintään:** H23:n seuraava askel -kohdassa sivulla luki, että
  65-vuotiaiden annos vuonna 2025 on 0,25.
  - Oikea arvo on 0. Vuonna 2025 65 vuotta täyttävät ovat syntyneet 1960, ja heidän alin eläkeikänsä
    on 64 v 6 kk.
  - 65-vuotiaiden annos nousee nollasta vasta vuonna 2030 (syntyneet 1965).
- **Kohde:** 64-vuotiaiden työllisten osuus 31.12.2025 (StatFin 115c). Annos nousee 0,50:stä
  0,75:een, koska vuonna 1961 syntyneiden alin eläkeikä on 64 v 9 kk.
- **Menetelmä:**
  - Ennuste = vuoden 2024 arvo + b · (annoksen muutos) + yhteinen trendi.
  - b on H23 T1:n kerroin (19,3).
  - Yhteinen trendi on 60–62-vuotiaiden työllisyysasteen keskimääräinen vuosimuutos 2015–2024
    (+1,46 %-yks.).
  - 80 %:n väli saadaan samalla menetelmällä laskettujen yhden vuoden ennusteiden virheiden 10. ja 90.
    persentiilistä: iät 60–67, vuodet 2011–2024, 112 ennustetta, yhteisenä trendinä edellisten
    enintään 10 vuoden keskiarvo.
  - Menetelmä käyttää koko aineistosta estimoitua b:tä myös takautuvissa ennusteissa. Tämä on pieni
    vuoto, joka tekee välistä hieman liian kapean.
- **E1:** 64-vuotiaiden työllisyysaste 2025 = 54,1 % (80 %:n väli 52,6–55,3).
  - Jos uudistuksella ei olisi vaikutusta (b = 0), ennuste olisi 49,3 %, mikä on välin ulkopuolella.
- **Osuma:** toteutunut arvo on välillä. Toteutunut arvo täytetään vasta, kun virallinen luku on
  julkaistu, eikä väliä siirretä.

## H24. Devalvaatiot lisäsivät vientiä

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema.
- **Väite:** markan devalvaatiot paransivat vientiteollisuuden kilpailukykyä, jolloin viennin osuus
  taloudesta kasvoi ja tuonti suhteessa vientiin väheni kahden vuoden kuluessa.
- **Tapahtumat** (vuosi t0, kirjattu ennen laskentaa):
  - 1957: syyskuu, noin 39 %.
  - 1967: lokakuu, noin 31 %.
  - 1977: huhtikuu ja syyskuu sekä helmikuu 1978.
  - 1982: lokakuu, noin 10 %.
  - 1991: marraskuu, noin 12 %, sekä kellutus syyskuussa 1992.
  - Vuoden 1931 kultakannasta luopumista ei voida testata, koska vientisarjat alkavat vuodesta 1948.
- **Aineisto:** StatFin 15ai (kansantalouden tilinpidon historialliset sarjat).
  - Vienti (P6K), tuonti (P7R) ja BKT (B1GMH) käyvin hinnoin 1948–.
  - Samat viitevuoden 2015 hinnoin 1976–.
- **Ikkuna:** muutos vuodesta t0 vuoteen t0 + 2. Devalvaatiot tehtiin useimmiten loppuvuodesta.
- **Lumeikkunat:**
  - Kaikki kahden vuoden ikkunat, jotka eivät leikkaa yhdenkään tapahtuman ikkunaa.
  - Ikkunan alkuvuosi on 1953 tai myöhemmin, jolloin sotakorvausvuodet jäävät pois.
  - Testisuure on tapahtumien keskiarvo. Sitä verrataan 20 000 satunnaisen, samankokoisen
    lumeikkunajoukon keskiarvoon (siemenluku 1).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Viennin BKT-osuuden (käyvin hinnoin, log) muutos, viiden tapahtuman keskiarvo, verrattuna lumeikkunoihin | Tukee: > 0 ja suurempi kuin 95 %:ssa lumejoukoista. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Toisto | Kuinka monessa viidestä tapahtumasta T1:n muutos ylitti lumeikkunoiden mediaanin | Tukee: 5/5 (yksisuuntainen p = 0,03). Kumoaa: enintään 2/5. Muuten: ei ratkea |
| T3 Täsmällisyys | Viennin määrän kasvu miinus tuonnin määrän kasvu (kiintein hinnoin, log), tapahtumat 1977, 1982 ja 1991, lumeikkunat 1976– | Tukee: > 0 ja suurempi kuin 95 %:ssa lumejoukoista. Kumoaa: ≤ 0. Muuten: ei ratkea |

- **Rajaus:**
  - Käyvin hinnoin mitattu osuus kasvaa myös pelkästä vientihintojen noususta markoissa. Siksi T3
    mittaa määriä.
  - Vuoden 1991 ikkunaan osuvat myös Neuvostoliiton kaupan romahdus ja lama.
  - Vuoden 1977 ikkunaan osuu öljykriisin jälkeinen elpyminen.

## H24: tulos

- **Laskettu:** 27.11.2026.
- **Aineistotarkennus:** BKT käyvin hinnoin vuosilta 1948–1959 on taulukossa eri sarjakoodilla
  (ntp-CP1860, milj. mk) kuin vienti (ntp-CP1948, milj. mk).
  - Yksikkö on sama, joten osuus lasketaan niiden suhteena.
  - Vuodesta 1960 alkaen kummallakin on sama sarjakoodi.
- **T1 Luonnollinen koe: tukee.** Viennin BKT-osuus kasvoi kahdessa vuodessa devalvaatiosta
  keskimäärin 16,3 %. Tämä on suurempi kuin yhdessäkään 20 000 lumejoukosta (46 lumeikkunaa).

  | Tapahtuma | Viennin BKT-osuuden muutos |
  |---|---|
  | 1957 | +5 % |
  | 1967 | +23 % |
  | 1977 | +10 % |
  | 1982 | +2 % |
  | 1991 | +48 % |

- **T2 Toisto: tukee.** Kaikki 5 devalvaatiota ylittivät lumeikkunoiden mediaanin (−1,0 %).
- **T3 Täsmällisyys: tukee.** Viennin määrä suhteessa tuonnin määrään kasvoi keskimäärin 11,5 %
  (1977 +4 %, 1982 +6 %, 1991 +26 %). Kasvu oli suurempi kuin kaikissa lumejoukoissa (34
  lumeikkunaa).
- **Tila:** tuettu. Kolme asetelmaa tukee, ja niistä yksi on vahva.
- **Jälkikäteinen herkkyystarkistus** (ei rekisteröity, ei vaikuta tilaan): ilman vuotta 1991
  - T1:n muutos on +9,5 % (persentiili 98,8 %).
  - T3:n muutos on +4,8 % (persentiili 97,2 %).
  - Tulos ei siis nojaa pelkästään vuoden 1991 kriisiin ja kellutukseen.
- **Rajaus:**
  - Vaikutuksen kesto testattiin vain kahden vuoden ikkunassa. Myöhempi kehitys, kuten palkkojen ja
    hintojen nousu, joka söi kilpailukykyetua, jää testin ulkopuolelle.
  - Vuoden 1982 vaikutus oli pieni (+2 %).

## H24b. Devalvaatioiden vientietu säilyi viisi vuotta

- **Kirjattu:** 27.11.2026, ennen laskentaa. Jatkoa H24:lle.
  - H24 kattoi vain kaksi vuotta. Tämä on eri väite, eikä sen tulos muuta H24:n tilaa.
- **Väite:** devalvaation jälkeen viennin BKT-osuus pysyi koholla vielä viiden vuoden päästä.
  Kotimaiset palkat ja hinnat eivät siis syöneet etua kolmessa vuodessa (devalvaatiokierre).
- **Aineisto ja tapahtumat:** samat kuin H24:ssä.
  - Viennin osuus BKT:sta käyvin hinnoin, StatFin 15ai, 1948–.
  - Tapahtumat 1957, 1967, 1977, 1982 ja 1991.
  - Vuoden 1977 viiden vuoden ikkuna päättyy vuoteen 1982, jolloin tehtiin seuraava devalvaatio
    (lokakuussa).
- **Lumeikkunat:**
  - H24:n tapa (ei päällekkäisyyttä tapahtumaikkunoiden kanssa) jättäisi viiden vuoden ikkunoille
    lumeiksi vain vuoden 1997 jälkeiset jaksot. Siksi lumeikkunoiksi hyväksytään kaikki ikkunat
    [t, t + k], joiden sisällä (alku mukaan lukien) ei ole devalvaatiovuotta. Alkuvuosi on
    1953–2020.
  - Devalvaation jälkeen alkavat ikkunat ovat siis mukana. Jos etu kului niissä, lumejakauma
    madaltuu ja T1:stä tulee helpompi läpäistä. T2 mittaa kulumista suoraan.
- **Testisuure:** tapahtumien keskiarvo verrattuna 20 000 samankokoisen satunnaisen lumejoukon
  keskiarvoon (siemenluku 1).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Kesto | Viennin BKT-osuuden log-muutos t0 → t0 + 5, viiden tapahtuman keskiarvo, lumeikkunat k = 5 | Tukee: > 0 ja suurempi kuin 95 %:ssa lumejoukoista. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Kuluminen | Log-muutos t0 + 2 → t0 + 5, viiden tapahtuman keskiarvo, lumeikkunat k = 3 | Tukee: ≥ 0, eli etu ei kulunut. Kumoaa: < 0 ja pienempi kuin 95 %:ssa lumejoukoista, eli etu kului poikkeuksellisen nopeasti. Muuten: ei ratkea, eli etu kului jonkin verran mutta tavanomaisen vaihtelun rajoissa |

## H24b: tulos

- **Laskettu:** 27.11.2026.
- **T1 Kesto: tukee.** Viennin BKT-osuus oli viiden vuoden päästä keskimäärin 15,4 % korkeampi kuin
  devalvaatiovuonna.
  - Tämä on suurempi kuin 99 %:ssa lumejoukoista (40 lumeikkunaa, mediaani +1,6 %).
- **T2 Kuluminen: ei ratkea.** Vuodesta t0 + 2 vuoteen t0 + 5 muutos oli keskimäärin −0,8 %.
  - Tämä on tavallista vaihtelua (persentiili 40 %, 48 lumeikkunaa).

  | Tapahtuma | Muutos t0 → t0 + 5 | Muutos t0 + 2 → t0 + 5 |
  |---|---|---|
  | 1957 | −0 % | −5 % |
  | 1967 | +29 % | +6 % |
  | 1977 | +7 % | −3 % |
  | 1982 | −13 % | −15 % |
  | 1991 | +71 % | +16 % |

- **Tila:** ehdokas. Tukeva testi on yksi asetelma.
- **Jälkikäteinen herkkyystarkistus** (ei rekisteröity, ei vaikuta tilaan): ilman vuotta 1991
  viiden vuoden muutos on +4,6 % (persentiili 71 %).
  - Kestotulos nojaa siis pääosin vuoteen 1991. Vain vuosien 1967 ja 1991 etu säilyi selvästi.
  - Vuosien 1957 ja 1982 etu hävisi viidessä vuodessa. Vuoden 1982 jälkeiseen jaksoon osui myös
    idänkaupan supistuminen öljyn hinnan laskiessa 1986, mitä ei ole testattu.
- **Tulkinta:** kahden vuoden vaikutus (H24) oli johdonmukainen. Kesto vaihteli tapauksittain, eikä
  aineisto riitä erottamaan devalvaatiokierrettä muista syistä.

## H24c. Inflaatio ja palkat söivät devalvaation edun

- **Kirjattu:** 27.11.2026, ennen laskentaa. Jatkoa H24b:lle.
- **Väite:** devalvaation vientietu kului niissä tapauksissa, joissa hinnat ja palkat nousivat
  devalvaation jälkeen nopeimmin (devalvaatiokierre).
  - H24b:ssä etu säilyi 1967 ja 1991 mutta hävisi 1957 ja 1982.
- **Aineisto:**
  - Elinkustannusindeksi, vuosikeskiarvot (StatFin 11xp, 1939–).
  - Nimellinen palkkaindeksi (Turso: JST-makrohistoria, wage, 1870–2020).
  - Kulumisen mittari on H24b:n T2-suure, eli viennin BKT-osuuden log-muutos t0 + 2 → t0 + 5.
- **Altiste:**
  - Hintojen log-muutos t0 → t0 + 3 (T1).
  - Palkkojen log-muutos t0 → t0 + 3 (T2).
- **Menetelmä:** Spearmanin järjestyskorrelaatio viiden tapahtuman välillä (1957, 1967, 1977, 1982,
  1991). Yksisuuntainen tarkka p lasketaan kaikista 120 järjestyksestä.
  - Viidellä tapauksella p ≤ 0,05 vaatii rho ≤ −0,9.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Inflaatio t0 → t0 + 3 vs. kuluminen | Tukee: rho ≤ −0,9 (p ≤ 0,05). Kumoaa: rho ≥ 0. Muuten: ei ratkea |
| T2 Annos | Palkkojen nousu t0 → t0 + 3 vs. kuluminen | Sama sääntö |

- **Rajaus:**
  - Kotimaista inflaatiota ja palkkoja ei verrata kauppakumppaneiden vastaaviin, koska
    kauppakumppanien sarjoja ei ole aineistossa. 1970-luvun inflaatio oli korkeaa kaikkialla, joten
    mittari on karkea.
  - Viidellä havainnolla testi on hyvin heikko. Tulos voi korkeintaan nostaa hypoteesin
    ehdokkaaksi.

## H24c: tulos

- **Laskettu:** 27.11.2026.

  | Tapahtuma | Hinnat t0 → t0 + 3 | Palkat t0 → t0 + 3 | Kuluminen t0 + 2 → t0 + 5 |
  |---|---|---|---|
  | 1957 | +14 % | +16 % | −5 % |
  | 1967 | +14 % | +29 % | +6 % |
  | 1977 | +29 % | +33 % | −3 % |
  | 1982 | +23 % | +31 % | −15 % |
  | 1991 | +6 % | +4 % | +16 % |

- **T1 Inflaatio: ei ratkea.** rho = −0,70 (tarkka p = 0,12, n = 5). Suunta oli ennustettu, mutta
  rajaa −0,9 ei saavutettu.
- **T2 Palkat: ei ratkea.** rho = −0,50 (p = 0,23).
- **Tila:** oletus.
- **Tulkinta:**
  - Ääripäät sopivat kierreselitykseen:
    - Vuonna 1991 hinnat (+6 %) ja palkat (+4 %) nousivat vähiten, ja etu kasvoi eniten.
    - Vuonna 1982 hinnat ja palkat nousivat nopeasti, ja etu kului eniten.
  - Vuosi 1967 ei sovi palkkaselitykseen: palkat nousivat 29 %, mutta etu säilyi.
  - Viisi tapausta ei riitä erottamaan kierrettä muista syistä, kuten idänkaupasta tai
    maailmankaupan suhdanteista.

## H24d. Reaalinen valuuttakurssi ratkaisi vientiedun keston

- **Kirjattu:** 27.11.2026, ennen laskentaa. Jatkoa H24c:lle.
  - H24c:n mittari oli kotimainen inflaatio ilman vertailua kauppakumppaneihin. Tämä testi käyttää
    reaalista efektiivistä valuuttakurssia.
- **Väite:** devalvaation vientietu säilyi niin kauan kuin reaalinen valuuttakurssi pysyi
  heikentyneenä. Kun Suomen hinnat kurottivat kauppakumppaneiden hintojen edelle, eli reaalinen
  kurssi vahvistui, etu kului.
- **Aineisto:** Global Macro Database, julkaisu 2026_09 (Müller ym.).
  - Lähde: gmd-releases.s3.ap-southeast-2.amazonaws.com, distribute/GMD_2026_09.dta.
  - Suomen REER: reaalinen efektiivinen valuuttakurssi, jossa nousu tarkoittaa vahvistumista.
  - Viennin osuus BKT:sta on edelleen StatFin 15ai -sarjasta, kuten H24:ssä.
  - GMD ketjuttaa useita lähteitä, eikä tämän testin yhteydessä ole tarkistettu, miten REER on
    muodostettu ennen vuotta 1960.
- **Tapahtumat:** 1957, 1967, 1977, 1982, 1991. Spearmanin tarkka yksisuuntainen p, kuten H24c:ssä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | REER:n log-muutos t0 + 2 → t0 + 5 (reaalinen vahvistuminen) vs. viennin osuuden kuluminen t0 + 2 → t0 + 5 | Tukee: rho ≤ −0,9. Kumoaa: rho ≥ 0. Muuten: ei ratkea |
| T2 Annos | REER:n log-muutos t0 − 1 → t0 + 5 (jäljelle jäänyt reaalinen heikkeneminen) vs. viennin osuuden muutos t0 → t0 + 5 | Tukee: rho ≤ −0,9. Kumoaa: rho ≥ 0. Muuten: ei ratkea |
| T3 Ajoitus | Kaikki vuodet 1951–2020: REER:n log-vuosimuutos → viennin osuuden log-vuosimuutos, viive 1–2 v. Rajaus 5–95 %, AR(1)-suodatus, Šidák | Tukee: r < 0 ja p < 0,05. Kumoaa: r ≥ 0. Muuten: ei ratkea |

- **Kuvaileva tarkistus** (ei testi): REER:n muutos t0 − 1 → t0 + 1 kertoo, heikkenikö reaalinen
  kurssi ylipäätään kussakin devalvaatiossa.

## H24d: tulos

- **Laskettu:** 27.11.2026.

  | Tapahtuma | REER t0−1 → t0+1 | REER t0+2 → t0+5 | REER t0−1 → t0+5 | Vienti t0 → t0+5 | Kuluminen t0+2 → t0+5 |
  |---|---|---|---|---|---|
  | 1957 | +2 % | +3 % | +6 % | −0 % | −5 % |
  | 1967 | −16 % | −6 % | −22 % | +29 % | +6 % |
  | 1977 | −18 % | +10 % | −19 % | +7 % | −3 % |
  | 1982 | −0 % | +3 % | +6 % | −13 % | −15 % |
  | 1991 | −17 % | +11 % | −22 % | +71 % | +16 % |

- **T1 Kuluminen: kumoaa.** rho = +0,40 (p = 0,78).
  - Reaalisen kurssin vahvistuminen vuosina 2–5 ei liittynyt viennin edun kulumiseen.
  - Vuosina 1991 ja 1977 kurssi vahvistui eniten, mutta etu kului vähän tai jopa kasvoi.
- **T2 Kokonais: tukee.** rho = −1,00 (tarkka p = 0,008).
  - Mitä enemmän reaalista heikkenemistä jäi jäljelle viiden vuoden päähän, sitä enemmän viennin
    osuus kasvoi. Järjestys oli täydellinen.
- **T3 Vuosittain: ei ratkea.** r = −0,24 (viive 2 v, p = 0,10, n = 67). Suunta oli ennustettu.
- **Kuvaileva tarkistus:**
  - Vuosien 1957 ja 1982 devalvaatiot eivät heikentäneet reaalista efektiivistä kurssia juuri
    lainkaan (+2 % ja −0 %).
  - Muut kolme heikensivät sitä 16–18 %.
- **Tila:** kumottu. Sääntö: vahva asetelma (annos, T1) kumoaa.
  - Väitteen mekanismi eli kuluminen reaalisen vahvistumisen kautta ei saanut tukea.
- **Tulkinta** (ei testattu, uusi hypoteesi vaatii oman kirjauksen):
  - Ratkaisevaa näyttää olleen se, heikensikö devalvaatio reaalista kurssia alun perin, eikä se,
    kuinka paljon kurssi myöhemmin vahvistui.
  - Vuosien 1957 ja 1982 nimellinen devalvaatio ei muuttunut reaaliseksi. Syy voi olla
    kauppakumppanien samanaikaiset devalvaatiot (Ruotsi 1982) tai GMD:n REER-sarjan muodostus ennen
    vuotta 1960.
  - Tämä selittäisi myös, miksi juuri näiden kahden tapauksen etu hävisi.
  - Selitys on muotoiltu tämän aineiston perusteella, joten se pitää testata muulla aineistolla,
    esimerkiksi muiden maiden devalvaatioilla.

## H24e. Devalvaatio lisää vientiä vain, jos se heikentää reaalista kurssia

- **Kirjattu:** 27.11.2026, ennen laskentaa.
  - Väite muotoiltiin H24d:n tuloksesta Suomen aineistolla. Siksi se testataan muiden maiden
    tapauksilla, ja Suomi jätetään pois.
- **Väite:** nimellinen devalvaatio kasvattaa viennin osuutta taloudesta vain siinä määrin kuin se
  heikentää reaalista efektiivistä valuuttakurssia. Devalvaatio, joka ei muutu reaaliseksi, ei lisää
  vientiä.
- **Aineisto:** Global Macro Database 2026_09.
  - CurrencyCrisis-merkintä, REER, exports_GDP ja infl.
- **Tapahtumat:**
  - Valuuttakriisin ensimmäinen vuosi t0 1960–2015: merkintä on 1, edellisenä vuonna 0, eikä
    merkintää ole viiteen edeltävään vuoteen.
  - Kaikki maat paitsi Suomi.
  - REER ja exports_GDP on saatavilla vuosilta t0 − 1 … t0 + 5.
  - Inflaatio on alle 25 % jokaisena vuonna t0 − 1 … t0 + 5. Tämä rajaa pois korkean inflaation
    tapaukset, joissa vertailu Suomeen ei ole mielekäs.
  - Tämän rajauksen jälkeen tapahtumia on 78–80; lopullinen määrä kirjataan tuloksen yhteydessä.
- **Mittarit:**
  - x = REER:n log-muutos t0 − 1 → t0 + 5 (jäljelle jäänyt reaalinen muutos).
  - y = viennin BKT-osuuden log-muutos t0 → t0 + 5.
  - i = REER:n log-muutos t0 − 1 → t0 + 1 (välitön reaalinen muutos).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Spearmanin rho(x, y) tapahtumien yli. Yksisuuntainen permutaatio-p, 10 000 permutaatiota, siemenluku 1 | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0. Muuten: ei ratkea |
| T2 Täsmällisyys ("vain jos") | Reaalinen ryhmä: i ≤ log 0,90. Pelkästään nimellinen ryhmä: i > log 0,95. Väliin jäävät jätetään pois. Verrataan y:n mediaaneja; yksisuuntainen permutaatiotesti ryhmämerkinnöillä, 10 000 permutaatiota | Tukee: reaalisen ryhmän mediaani on suurempi ja p < 0,05. Kumoaa: reaalisen ryhmän mediaani on enintään nimellisen ryhmän mediaani. Muuten: ei ratkea |

- **Rajaus:**
  - Valuuttakriisimerkintä perustuu kurssin heikkenemiseen suhteessa Yhdysvaltain dollariin. Siksi
    osa tapahtumista on dollarin vahvistumista eikä oman valuutan devalvaatiota. Tällaiset tapaukset
    näkyvät pieninä REER-muutoksina, joten ne kuuluvat testin vertailuryhmään.

## H24e: tulos

- **Laskettu:** 27.11.2026.
- **Aineisto rajausten jälkeen:** 78 valuuttakriisiä 60 maassa, Suomi pois lukien.
- **T1 Annos: tukee.** rho = −0,31 (permutaatio-p = 0,003).
  - Mitä enemmän reaalista heikkenemistä jäi viiden vuoden päähän, sitä enemmän viennin BKT-osuus
    kasvoi.
  - Suomen viiden tapauksen järjestys (H24d) toistui siis muiden maiden aineistossa. Yhteys on
    kuitenkin paljon heikompi kuin Suomen täydellinen järjestys.
- **T2 Täsmällisyys ("vain jos"): ei ratkea.**
  - Viennin osuuden mediaanimuutos oli +9,4 % niissä tapauksissa, joissa reaalinen kurssi heikkeni
    vähintään 10 % (n = 46).
  - Vertailuryhmässä, jossa reaalinen heikkeneminen oli alle 5 % (n = 16), mediaanimuutos oli +8,3 %
    (p = 0,41).
  - Vientiosuus kasvoi siis tyypillisesti myös silloin, kun reaalinen kurssi ei heikentynyt.
- **Tila:** ehdokas. Yksi asetelma tukee.
- **Tulkinta:**
  - Annos–vaste-yhteys on yleinen: suurempi reaalinen heikkeneminen tarkoittaa suurempaa
    vientiosuuden kasvua.
  - Väitteen jyrkkä muoto ei saanut tukea: ei voida sanoa, että devalvaatio auttaisi *vain*
    reaalisen heikkenemisen kautta.
  - Valuuttakriisin jälkeen vientiosuus kasvoi tyypillisesti myös muista syistä, esimerkiksi koska
    kotimainen kysyntä ja tuonti supistuivat kriisissä ja BKT laski.
  - Suomen 1957- ja 1982-tapausten ilman reaalista heikkenemistä ei siis tarvitse olla yleinen sääntö.

## H24f. Kriisin jälkeen vienti kasvoi, eikä vain BKT supistunut

- **Kirjattu:** 27.11.2026, ennen laskentaa. Jatkoa H24e:lle.
  - H24e:ssä viennin osuus kasvoi kriisin jälkeen myös ilman reaalista heikkenemistä. Yksi selitys
    on, että osuus kasvoi vain siksi, että BKT supistui.
- **Väite:** valuuttakriisin jälkeinen viennin BKT-osuuden nousu johtui pääosin viennin kasvusta
  eikä BKT:n heikosta kehityksestä.
- **Hajotelma:**
  - Viennin osuuden log-muutos = E − G.
  - E = log-muutos luvussa vienti / BKT-deflaattori, eli viennin arvo kotimaisina hyödykkeinä.
  - G = reaalisen BKT:n log-muutos (rGDP).
  - Jakso on t0 → t0 + 5.
- **Aineisto:** Global Macro Database 2026_09 (exports, deflator, rGDP, CurrencyCrisis, infl).
  - Tapahtumat ovat samat kuin H24e:ssä: 78 kriisiä, ei Suomea.
- **Normaali taso:**
  - Kullekin maalle lasketaan saman maan tavallisten viiden vuoden jaksojen E:n ja G:n mediaanit.
  - Tavallisen jakson alkuvuosi s on 1960–2015, jaksolla s − 1 … s + 5 ei ole kriisimerkintää,
    kaikki sarjat ovat saatavilla, ja inflaatio on alle 25 %.
  - Tapahtuma otetaan mukaan, jos maalla on vähintään 5 tavallista jaksoa.
  - Poikkeamat ovat E_dev = E − maan normaali E ja G_dev = G − maan normaali G.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | E_dev tapahtumien yli: kasvoiko vienti tavallista enemmän? Merkkitesti, yksisuuntainen | Tukee: mediaani > 0 ja p < 0,05. Kumoaa: mediaani ≤ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | E_dev + G_dev tapahtumien yli: ylittikö viennin lisäkasvu BKT:n vajeen? Merkkitesti | Tukee: mediaani > 0 ja p < 0,05. Kumoaa: mediaani ≤ 0, eli BKT:n vaje oli vähintään yhtä suuri. Muuten: ei ratkea |

- **Rajaus:**
  - BKT-deflaattorilla deflatoitu vienti sisältää myös vientihintojen nousun suhteessa kotimaisiin
    hintoihin, mikä on devalvaation välitön hintavaikutus. Se ei siis ole puhdas määrämittari.
  - Tulosta luetaan muodossa: kasvoiko viennin arvo kotimaisina hyödykkeinä tavallista enemmän.

## H24f: tulos

- **Laskettu:** 27.11.2026.
- **Aineisto:** 74 kriisiä. H24e:n 78 tapahtumasta neljä putosi pois, koska maalla oli alle 5
  tavallista jaksoa tai sarjat puuttuivat.
- **T1 Vienti: ei ratkea.**
  - Viennin arvo (BKT-deflaattorilla) kasvoi viidessä vuodessa maan tavallista enemmän 44/74
    tapauksessa.
  - Mediaanipoikkeama oli +6,1 % (merkkitesti p = 0,065).
- **T2 Hajotelma: ei ratkea.**
  - Viennin lisäkasvu ylitti BKT:n vajeen 42/74 tapauksessa, mediaani +4,1 % (p = 0,15).
  - Reaalisen BKT:n mediaanipoikkeama oli −0,2 %, eli BKT kasvoi viidessä vuodessa lähes
    tavalliseen tapaan.
- **Tila:** oletus.
- **Tulkinta:**
  - Kilpaileva selitys ei saanut tukea: viennin osuuden nousu ei johtunut BKT:n supistumisesta,
    koska BKT kasvoi viidessä vuodessa tyypillisesti normaalisti.
  - Väitteen oma osa, eli viennin tavallista suurempi kasvu, oli ennustetun suuntainen mutta jäi
    merkkitestissä niukasti merkitsevyyden alle (44/74).
  - Kirjattu ehto ei täyttynyt, joten väite jää oletukseksi.

## H25. Euro poisti Suomen korkopreemion

- **Kirjattu:** 27.11.2026, ennen laskentaa. Uusi teema: mitä euro merkitsi Suomelle.
- **Väite:** euroon sitoutuminen poisti Suomen pitkien korkojen preemion Saksaan nähden enemmän kuin
  omavaluuttaisissa maissa tapahtunut yleinen korkojen lähentyminen.
  - Suomi liittyi ERM:ään lokakuussa 1996 ja EMU:hun 1.1.1999.
- **Aineisto:** Global Macro Database 2026_09, pitkä korko (ltrate).
- **Mittari:** korkoero Saksaan, eli maan pitkä korko miinus Saksan pitkä korko (%-yks.).
  - Muutos = keskiarvo 1999–2007 miinus keskiarvo 1990–1995.
- **Vertailumaat:** omavaluuttaiset maat, joilla korkosarja on saatavilla 1990–2007.
  - Australia, Kanada, Sveitsi, Iso-Britannia, Japani, Norja, Uusi-Seelanti, Ruotsi ja
    Yhdysvallat; Islannin sarja puuttuu.
  - Tanska jätetään pois, koska se on sidottu euroon.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Suomen korkoeron muutos verrattuna vertailumaihin | Tukee: Suomen korkoero pieneni enemmän kuin yhdenkään vertailumaan. Kumoaa: Suomen pieneneminen on enintään vertailumaiden mediaani. Muuten: ei ratkea |
| T2 Täsmällisyys | Ruotsi, jolla oli samanlainen 1990-luvun kriisi mutta joka jäi euron ulkopuolelle. Suomen korkoero 1999–2007 miinus Ruotsin korkoero 1999–2007 | Tukee: < 0, eli Suomen korko oli lähempänä Saksaa. Kumoaa: ≥ 0. Muuten: ei ratkea |

- **Rajaus:**
  - Suomen 1990–1995 korkoero sisälsi laman ja pankkikriisin riskilisän, joka olisi voinut
    pienentyä ilman euroakin. T2 vertaa siksi Ruotsiin, jossa oli samanlainen kriisi.
  - Testi ei kerro, oliko korkojen lasku Suomelle hyvä vai huono asia.

## H25b. Ilman omaa valuuttaa sopeutuminen finanssikriisiin oli raskaampaa

- **Kirjattu:** 27.11.2026, ennen laskentaa.
- **Väite:**
  - Finanssikriisissä omavaluuttaisten maiden reaaliset valuuttakurssit heikkenivät ja helpottivat
    sopeutumista.
  - Euromaissa näin ei käynyt, ja niiden kasvu jäi heikommaksi.
- **Aineisto:** Global Macro Database 2026_09 (REER ja rGDP_pc).
- **Ryhmät:**
  - Euromaat vuoden 2001 kokoonpanossa ilman Suomea: Itävalta, Belgia, Saksa, Espanja, Ranska,
    Kreikka, Irlanti, Italia, Luxemburg, Alankomaat ja Portugali (11).
  - Omavaluuttaiset maat: Australia, Kanada, Sveitsi, Iso-Britannia, Islanti, Japani, Norja,
    Uusi-Seelanti, Ruotsi ja Yhdysvallat (10).
  - Tanska (sidottu euroon) ja Suomi esitetään erikseen, eikä niitä lasketa kumpaankaan ryhmään.
- **Menetelmä:** ryhmämediaanien ero. Yksisuuntainen permutaatiotesti ryhmämerkinnöillä, 10 000
  permutaatiota, siemenluku 1.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | REER:n log-muutos 2007 → 2009: heikkenivätkö omavaluuttaisten maiden kurssit enemmän? | Tukee: omavaluuttaisten mediaani < euromaiden mediaani ja p < 0,05. Kumoaa: omavaluuttaisten mediaani ≥ euromaiden mediaani. Muuten: ei ratkea |
| T2 Luonnollinen koe | Reaalisen BKT:n per asukas log-muutos 2007 → 2015 | Tukee: euromaiden mediaani < omavaluuttaisten mediaani ja p < 0,05. Kumoaa: euromaiden mediaani ≥ omavaluuttaisten mediaani. Muuten: ei ratkea |
| T3 Annos | Kaikki 21 maata: REER:n muutos 2007 → 2009 vs. BKT per asukas 2007 → 2015. Spearman, yksisuuntainen permutaatio-p | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:** Suomen ja Tanskan sijainti kummassakin mittarissa.
- **Rajaus:**
  - Euromaiden kasvua heikensi myös vuosien 2010–2012 velkakriisi, joka liittyy euroon mutta ei
    pelkästään valuuttakurssiin.
  - Kumpikaan testi ei erottele näitä kahta mekanismia.

## H25: tulos

- **Laskettu:** 27.11.2026.
- **T1 Korkoero: tukee.** Suomen korkoero Saksaan pieneni 2,86 %-yks. (2,99 → 0,12), enemmän kuin
  yhdenkään vertailumaan.

  | Maa | Korkoeron muutos |
  |---|---|
  | Suomi | −2,86 |
  | Ruotsi | −2,60 |
  | Iso-Britannia | −1,08 |
  | Australia | −0,80 |
  | Kanada | −0,50 |
  | Japani | −0,35 |
  | Norja | −0,29 |
  | Uusi-Seelanti | +0,58 |
  | Sveitsi | +0,59 |
  | Yhdysvallat | +0,89 |

- **T2 Ruotsi: tukee.** Korkoero 1999–2007 oli Suomella 0,12 ja Ruotsilla 0,26 %-yks.; ero −0,13.
- **Tila:** tuettu. Kaksi asetelmaa tukee, ja niistä yksi on vahva.
- **Tulkinta (suuruus):**
  - Euron ulkopuolelle jäänyt Ruotsi, jolla oli samanlainen kriisi, sai lähes saman korkojen
    lähentymisen (−2,60) ilman euroa.
  - Suurin osa Suomen korkopreemion poistumisesta oli siis 1990-luvun kriisin riskilisän
    purkautumista.
  - Euron oma osuus Ruotsiin verrattuna on noin 0,1–0,3 %-yks.
  - Säännön mukaan väite on tuettu, mutta vaikutus on pieni.

## H25b: tulos

- **Laskettu:** 27.11.2026.
- **T1 Reaalikurssi: tukee.** Reaalikurssin muutos 2007 → 2009:
  - Omavaluuttaisten maiden mediaani −6,1 %, euromaiden +1,7 % (p = 0,002).
  - Suomi +2,6 % ja Tanska +4,0 %.
  - Suurimmat heikkenemiset: Islanti −37 %, Iso-Britannia −22 %, Uusi-Seelanti −14 %, Ruotsi −12 %.
- **T2 Kasvu: ei ratkea.** BKT asukasta kohden 2007 → 2015:
  - Euromaiden mediaani +0,8 %, omavaluuttaisten +3,6 % (p = 0,06).
  - Suomi −7,9 %, kolmanneksi heikoin 23 maasta (Kreikka −25 %, Italia −10 %). Tanska −1,9 %.
- **T3 Annos: ei ratkea.** rho = −0,31 (p = 0,09, 21 maata).
  - Suunta oli ennustettu: kurssin heikkeneminen ja parempi kasvu kulkivat yhdessä.
  - Islanti ja Iso-Britannia heikensivät kurssiaan eniten mutta kasvoivat vain keskinkertaisesti.
- **Tila:** ehdokas. Yksi asetelma tukee.
- **Tulkinta:**
  - Mekanismin ensimmäinen osa toteutui selvästi: omavaluuttaisten maiden kurssit joustivat ja
    euromaiden eivät.
  - Kasvuero oli ennustetun suuntainen (noin 3 %-yks.) mutta jäi niukasti kirjatun rajan alle.
  - Euromaiden sisällä hajonta oli suurta: Irlanti +23 % ja Saksa +7 %, Kreikka −25 %.
  - Suomen heikkoa kehitystä selittävät myös muut tekijät, kuten Nokian ja metsäteollisuuden
    rakennemuutos sekä Venäjän kaupan supistuminen. Niitä ei ole testattu.

## H25c. Yhteinen ohjauskorko paisutti asuntohintoja siellä, missä se oli liian matala

- **Kirjattu:** 27.11.2026, ennen laskentaa. Jatkoa H25:lle.
- **Väite:** euroalueen yhteinen nimellinen korko tarkoitti nopean inflaation maissa matalaa
  reaalikorkoa. Matala reaalikorko kiihdytti asuntojen reaalihintojen nousua 1999–2007.
  - Suomessa reaalikorko oli matalampi kuin omaa korkoaan päättäneessä Ruotsissa.
- **Aineisto:** Global Macro Database 2026_09.
  - Lyhyt korko (strate), inflaatio (infl) ja asuntojen reaalihintaindeksi (rHPI).
- **Mittarit:**
  - Reaalikorko = strate − infl, keskiarvo 1999–2007.
  - Asuntojen reaalihinnan log-muutos 1998 → 2007.
- **Maat:** euromaat vuoden 2001 kokoonpanossa Suomi mukaan lukien (12).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Euromaat: reaalikorko vs. asuntojen reaalihinnan muutos. Spearman, yksisuuntainen permutaatio-p (10 000, siemen 1) | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Suomi verrattuna Ruotsiin | Edellytys: Suomen reaalikorko oli matalampi kuin Ruotsin. Jos edellytys ei täyty, tulos on "ei ratkea". Tukee: Suomen asuntojen reaalihinnat nousivat enemmän kuin Ruotsin. Kumoaa: ne nousivat enintään yhtä paljon |

- **Rajaus:** luotonantoa ei ole Global Macro Databasessa, joten väitteen luotto-osa jää testaamatta.

## H25d. Heikompi kasvu johtui valuutasta eikä vain velkakriisistä

- **Kirjattu:** 27.11.2026, ennen laskentaa. Jatkoa H25b:lle.
- **Väite:** myös ne euromaat, joihin velkakriisi ei osunut, kasvoivat 2007–2015 hitaammin kuin
  omavaluuttaiset maat.
  - Jos vain velkakriisimaat jäivät jälkeen, valuuttamekanismi ei selitä H25b:n eroa.
- **Ydinmaiden määritelmä** (sääntö kirjataan ennen tuloksia):
  - Euromaa kuuluu ydinmaihin, jos sen pitkän koron ero Saksaan ei ylittänyt 1,5 %-yks. minään
    vuonna 2010–2012.
  - Saksa kuuluu ydinmaihin määritelmän mukaan.
  - Suomi ei kuulu ydinryhmään, vaan se esitetään erikseen.
- **Aineisto:** Global Macro Database 2026_09 (ltrate, rGDP_pc).
- **Vertailuryhmä:** samat 10 omavaluuttaista maata kuin H25b:ssä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | BKT asukasta kohden, log-muutos 2007 → 2015: ydineuromaat vs. omavaluuttaiset. Ryhmämediaanien ero, yksisuuntainen permutaatiotesti (10 000, siemen 1) | Tukee: ydinmaiden mediaani < omavaluuttaisten mediaani ja p < 0,05. Kumoaa: ydinmaiden mediaani ≥ omavaluuttaisten mediaani. Muuten: ei ratkea |

- **Kuvaileva:** velkakriisimaiden mediaani ja Suomen sijainti.

## H25c: tulos

- **Laskettu:** 27.11.2026.
- **T1 Annos: tukee.** rho = −0,50 (permutaatio-p = 0,047, 12 euromaata).
  - Matalan reaalikoron maissa asuntojen reaalihinnat nousivat enemmän.

  | Maa | Reaalikorko 1999–2007 | Asuntojen reaalihinnat 1998 → 2007 |
  |---|---|---|
  | Irlanti | −0,25 % | +79 % |
  | Espanja | 0,08 % | +115 % |
  | Portugali | 0,28 % | −1 % |
  | Luxemburg | 0,50 % | +75 % |
  | Alankomaat | 0,80 % | +59 % |
  | Italia | 0,87 % | +38 % |
  | Kreikka | 0,96 % | +65 % |
  | Belgia | 1,00 % | +63 % |
  | Ranska | 1,29 % | +104 % |
  | Itävalta | 1,47 % | −4 % |
  | Saksa | 1,65 % | −16 % |
  | Suomi | 1,66 % | +44 % |

- **T2 Ruotsi: kumoaa.**
  - Edellytys täyttyi niukasti: Suomen reaalikorko oli 1,66 % ja Ruotsin 1,74 %.
  - Asuntojen reaalihinnat kuitenkin nousivat Suomessa vähemmän (+44 %) kuin Ruotsissa (+94 %).
- **Tila:** ristiriita. Vahva asetelma tukee, ja yksi heikko testi kumoaa.
- **Tulkinta:**
  - Euroalueen tasolla yhteinen korko näyttää paisuttaneen asuntohintoja matalan reaalikoron maissa
    (Irlanti ja Espanja).
  - Suomi ei kuulunut niihin: sen reaalikorko oli euromaiden korkein, koska inflaatio oli hidasta.
  - Väitteen Suomea koskeva osa kumoutui. Euro ei tehnyt Suomen rahapolitiikasta poikkeuksellisen
    kevyttä.

## H25d: tulos

- **Laskettu:** 27.11.2026.
- **Ydinmaat säännön mukaan** (pitkän koron ero Saksaan enintään 1,5 %-yks. 2010–2012): Itävalta,
  Saksa, Ranska, Luxemburg ja Alankomaat.
  - Belgia jäi ulos niukasti (1,62).
  - Suomen suurin ero oli 0,40, joten Suomi olisi kuulunut ydinmaihin.
- **T1 Luonnollinen koe: ei ratkea.** BKT asukasta kohden 2007 → 2015:
  - Ydinmaiden mediaani +0,9 %, omavaluuttaisten +3,6 % (p = 0,15).
  - Ennustettu suunta, mutta viidellä ydinmaalla ero ei ole merkitsevä.
- **Kuvaileva:**
  - Velkakriisimaiden mediaani oli −4,5 %.
  - Suomi (−7,9 %) jäi velkakriisimaiden mediaaninkin alle, vaikka sen korot eivät nousseet.
- **Tila:** oletus.
- **Tulkinta:**
  - Ydineuromaatkin kasvoivat hitaammin kuin omavaluuttaiset, mikä sopii valuuttamekanismiin. Ero
    jäi kuitenkin tilastollisesti avoimeksi.
  - Suomen poikkeuksellisen heikkoa kehitystä ei selitä velkakriisi. Valuuttamekanismi ja Suomen omat
    rakenteelliset shokit (Nokia, metsäteollisuus, Venäjä) jäävät tällä aineistolla erottamatta.

## H26. Nokia ja paperi selittävät suurimman osan Suomen kasvuerosta 2007–2015

- **Kirjattu:** 29.11.2026, ennen laskentaa. Uusi teema: mikä vei Suomelta kasvua ja mikä vaikeutti
  sen palautumista. Teema jatkaa H25b:tä ja H25d:tä, joissa valuuttamekanismia ja Suomen omia
  iskuja ei voitu erottaa.
- **Periaate:** iskut ja sopeutumiskanava testataan erikseen. Eurolle ei anneta osuutta
  kasvutappiosta, koska vertailu ei pysty sitä osoittamaan. Sen merkitys arvioidaan kanavana ja
  viiveenä (H26e).
- **Väite:** elektroniikkateollisuuden (Nokia, TOL C26) ja paperiteollisuuden (C17) arvonlisän
  supistuminen selittää suoraan yli puolet Suomen kasvuerosta Ruotsiin.
  - Ruotsi on vertailumaa, koska siellä oli samat alat (Ericsson ja metsäteollisuus) mutta oma valuutta.
- **Aineisto:** Eurostat nama_10_a64, bruttoarvonlisä (B1G).
  - Ketjutetut volyymit: CLV15_MEUR.
  - Käyvät hinnat: CP_MEUR.
  - Toimialat: TOTAL, C26 ja C17.
- **Laskelma (kirjanpito):**
  - Ammatillisen osuuden painot: s_i = toimialan i arvonlisän osuus kokonaisarvonlisästä
    käyvin hinnoin vuonna 2007.
  - Kasvut: g_i = V_i,loppu / V_i,2007 − 1 volyymeista; G = koko talouden vastaava.
  - Muun talouden kasvu: R = (G − Σ s_i g_i) / (1 − Σ s_i).
  - Kokonaisero = G_FI − G_vertailu; muun talouden ero = R_FI − R_vertailu.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Suomi vs. Ruotsi 2007 → 2015 | Tukee: kokonaisero < 0 ja \|muun talouden ero\| < 0,5 × \|kokonaisero\|. Kumoaa: muun talouden ero ≤ kokonaisero, eli ero ei pienene. Muuten: ei ratkea. Jos kokonaisero ≥ 0: ei ratkea |
| T2 Toisto | Sama Suomi vs. ydineuromaiden (H25d:n sääntö: Itävalta, Saksa, Ranska, Luxemburg, Alankomaat) mediaani 2007 → 2015, mediaani lasketaan erikseen G:stä ja R:stä | Kuten T1 |

- **Kuvaileva:** sama laskelma vuoteen 2019 ja Tanskaan; alojen osuudet ja kasvut maittain.
- **Rajaus:**
  - Kirjanpito kertoo suoran osuuden, ei kerrannaisvaikutuksia alihankintaan tai kysyntään. Niitä
    testaa H26c.
  - Nokian tutkimus- ja ohjelmistotyö kuuluu palvelutoimialoille, eikä sitä lasketa.
  - Metsäteollisuudesta mukana on vain paperi (C17), ei sahat (C16).
  - Ketjutetut volyymit eivät ole tarkasti summautuvia, ja C26:n hintaindeksi voi heilahtaa.
    Tulokset on luettava suuruusluokkina.

## H26b. Työpaikat vähenivät eniten seutukunnissa, joissa Nokia ja paperi olivat suuria

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Aineisto:** Tilastokeskus StatFin 115h, alueella työssäkäyvät (työpaikat) toimialan mukaan,
  seutukunnat vuoden 2026 aluejaolla (PxWeb-aggregointi _Seutukunnat 2026, 69 seutukuntaa).
- **Altistus:** toimialojen 17 ja 26 työpaikkojen osuus kaikista työpaikoista vuonna 2007.
- **Menetelmä:** Spearmanin korrelaatio, yksisuuntainen permutaatio-p, 10 000 permutaatiota,
  siemenluku 1.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Altistus vs. kaikkien työpaikkojen log-muutos 2007 → 2015 | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:** kymmenen altistuneinta seutukuntaa ja niiden muutokset; työpaikkoja painottava
  regressio herkkyystarkasteluna.

## H26c. Isku levisi iskualueiden muihin työpaikkoihin

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Väite:** iskualueilla vähenivät myös muut kuin paperin ja elektroniikan työpaikat
  (alihankinta, palvelut, kysyntä).
- **Aineisto ja altistus:** kuten H26b.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Altistus vs. muiden kuin toimialojen 17 ja 26 työpaikkojen log-muutos 2007 → 2015 | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0, eli muut työt korvasivat menetystä vähintään yhtä paljon kuin muualla. Muuten: ei ratkea |

## H26d. Palautuminen oli hitaampaa iskualueilla

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Aineisto ja altistus:** kuten H26b.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Altistus vs. kaikkien työpaikkojen log-muutos 2015 → 2019 | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:** sama 2019 → 2024.
- **Rajaus:** jos iskualueiden työpaikat vähenivät vielä 2015 jälkeen, hitaus voi olla iskun
  jatkumista eikä vain palautumisen hitautta.

## H26e. Suomi sopeutui määrien kautta, koska kustannustaso joustti vasta myöhään

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Väite:**
  - Omalla valuutalla kustannustaso suhteessa kauppakumppaneihin laskee nopeasti kurssin kautta.
  - Euroalueella sama vaatii palkkamalttia ja kestää. Sillä välin joustavat vienti ja työllisyys.
- **Aineisto:**
  - Eurostat ert_eff_ic_a, yksikkötyökustannuksilla laskettu reaalinen efektiivinen
    valuuttakurssi (REER_IC37_ULCT, I15). Lasku = kilpailukyvyn paraneminen.
  - Eurostat nama_10_gdp, tavaroiden ja palvelujen vienti volyymina (P6, CLV15_MEUR).
- **Maat:** Suomi, Ruotsi; kuvailevasti Tanska ja ydineuromaat (kuten H26).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kustannuskurssin log-muutos 2007 → 2009 | Tukee: Ruotsi < −5 % ja Suomi > 0. Kumoaa: Suomen muutos ≤ Ruotsin muutos. Muuten: ei ratkea |
| T2 Ajoitus | Ensimmäinen vuosi, jona Suomen kustannuskurssi on vähintään 5 % alle vuosien 2008–2014 huippunsa (τc) | Tukee: τc ≥ 2015 tai ei koskaan vuoteen 2024 mennessä. Kumoaa: τc ≤ 2012. Muuten: ei ratkea |
| T3 Ajoitus | Ensimmäinen vuosi, jona Suomen viennin volyymi ylittää vuoden 2008 tason (τx), verrattuna τc:hen | Tukee: τx ≥ τc. Kumoaa: τx ≤ τc − 2. Muuten: ei ratkea. Jos τc:tä ei ole tai vienti ei palaa vuoteen 2024 mennessä: ei ratkea |

- **Kuvaileva:** kustannuskurssi ja viennin volyymi 2005–2024 kaikille maille.
- **Rajaus:**
  - Kaikki kolme ovat heikkoja asetelmia: ne kertovat sopeutumisen järjestyksen, eivät sitä,
    kuinka paljon kasvua euro maksoi.
  - Viennin palautumiseen vaikuttavat myös kysyntä, Venäjän pakotteet ja yksittäiset hankkeet.

## H26–H26e: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h26()`).
- **Kirjoitusvirheet kirjauksessa** (sääntöihin ei muutosta):
  - H26:n "Ammatillisen osuuden painot" tarkoittaa toimialojen painoja.
  - H26e:n otsikossa "joustti" tarkoittaa "jousti".
- **Tulkinta H26e:n T2:ssa, tehty laskennan yhteydessä:**
  - Kirjauksessa τc on ensimmäinen vuosi, jona kurssi on vähintään 5 % alle vuosien 2008–2014
    huippunsa.
  - Laskennassa vuosi haettiin huipun jälkeen, koska testi koskee kustannustason joustamista
    huipusta. Suomen huippu oli 2014 (103,2).
  - Kirjaimellisesti luettuna myös huippua edeltävä vuosi kelpaa. Silloin τc = 2008 (96,4), T2
    kumoaa ja H26e:n tila olisi ristiriitainen. Molemmat luennat näytetään.

## H26: tulos

- **T1 Ruotsi: ei ratkea.** Arvonlisän kasvu 2007 → 2015:
  - Suomi −6,4 %, Ruotsi +11,5 %; ero −17,9 %-yks.
  - Ilman elektroniikkaa ja paperia: Suomi −2,1 %, Ruotsi +12,4 %; ero −14,5 %-yks.
  - Alat selittävät suoraan noin viidenneksen erosta. Raja oli puolet.
- **T2 Ydinmaat: ei ratkea.** Kokonaisero −12,3 %-yks., ilman aloja −7,9 %-yks. Alat selittävät
  noin kolmanneksen.
- **Kuvaileva:**
  - Elektroniikan osuus Suomen arvonlisästä oli 2007 6,8 %, ja sen volyymi supistui vuoteen 2015
    mennessä 57 %. Ruotsissa osuus oli 1,4 % ja supistuminen 34 %.
  - Paperin osuus oli Suomessa 2,4 % (−24 %) ja Ruotsissa 1,3 % (−9 %).
  - Vuoteen 2019: kokonaisero Ruotsiin −19,4 %-yks., ilman aloja −15,3 %-yks.
- **Tila:** oletus.
- **Tulkinta:**
  - Nokian ja paperin suora menetys oli suuri, noin 4,5 % Suomen arvonlisästä.
  - Silti suurin osa erosta Ruotsiin syntyi muualla taloudessa.

## H26b, H26c ja H26d: tulokset

- **H26b T1 Annos: ei ratkea.** 69 seutukuntaa, työpaikkojen muutos 2007 → 2015:
  rho = −0,20 (p = 0,054).
  - Suunta oli ennustettu, mutta raja jäi niukasti saavuttamatta.
  - Työpaikoilla painotettuna 10 %-yks. suurempi altistus vastasi noin 7 % suurempaa menetystä.
  - Altistuneimmat: Salo 19 % (työpaikat −27 %), Jämsä 16 % (−16 %), Imatra 12 % (−14 %).
  - Oulu (8 %) on poikkeus: työpaikat lisääntyivät (+2 %).
  - Seutukuntien mediaani oli −10,4 %.
- **H26c T1 Annos: ei ratkea.** Muut työpaikat 2007 → 2015: rho = −0,06 (p = 0,31).
  - Kymmenestä altistuneimmasta seutukunnasta yhdeksässä (kaikissa paitsi Oulussa) muutkin
    työpaikat vähenivät 11–18 %. Seutukuntien mediaani oli −10,5 %, joten ero on pieni, eikä
    yhteys näy kaikkien seutukuntien joukossa.
- **H26d T1 Annos: ei ratkea.** Työpaikat 2015 → 2019: rho = −0,01 (p = 0,45). Kuvaileva
  2019 → 2024: rho = +0,01.
- **Tila:** kaikki kolme oletuksia.
- **Tulkinta:**
  - Isku näkyy selvästi muutamassa seutukunnassa, mutta toimialarakenne ei selitä alue-eroja
    koko maassa.
  - Myöskään palautuminen 2015 jälkeen ei riippunut altistuksesta.
  - Tämä on samaa kuin 1990-luvun lamassa (H2): heikkous oli laajaa eikä vain iskualueiden.

## H26e: tulos

- **T1 Täsmällisyys: tukee.** Kustannuskurssi 2007 → 2009: Suomi +10,6 %, Ruotsi −7,7 %.
- **T2 Ajoitus: tukee** huipun jälkeen luettuna: τc = 2017. Kirjaimellisesti luettuna kumoaa
  (τc = 2008).
- **T3 Ajoitus: tukee.** Suomen viennin volyymi ylitti vuoden 2008 tason vasta 2019, kaksi vuotta
  kustannuskäänteen jälkeen.
- **Kuvaileva:**
  - Ruotsin vienti palasi vuoden 2008 tasolle jo 2011.
  - Vuonna 2024 Ruotsin vienti oli 57 % ja Suomen 8 % vuoden 2008 yläpuolella.
- **Tila:** ehdokas (kaikki asetelmat heikkoja). Kirjaimellisella luennalla: ristiriitainen.
- **Tulkinta:**
  - Sopeutumisen järjestys sopii väitteeseen: Suomen kustannustaso nousi kriisissä, kun Ruotsin
    laski, ja kääntyi vasta kilpailukykysopimuksen vuosina. Vienti palasi sen jälkeen.
  - Järjestys ei kerro, kuinka paljon kasvua euro maksoi.

## H27. Muun talouden kasvuero Ruotsiin syntyi muussa teollisuudessa

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H26:lle: Nokia ja paperi selittivät noin
  viidenneksen Suomen kasvuerosta Ruotsiin. Missä loput syntyi?
- **Väite:** muun talouden ero syntyi pääosin muussa teollisuudessa ja energiassa, eli vientialoilla,
  joihin kustannustaso (H26e) ja vientikysyntä osuvat suoraan.
- **Aineisto:** Eurostat nama_10_a10 ja nama_10_a64, bruttoarvonlisä (B1G), CLV15_MEUR ja CP_MEUR,
  Suomi ja Ruotsi.
- **Laskelma (kirjanpito):**
  - Toimialan i kontribuutio maan kasvuun: k_i = s_i × g_i. Tässä s_i on alan osuus arvonlisästä
    käyvin hinnoin 2007 ja g_i volyymin kasvu 2007 → loppuvuosi.
  - Toimialat: A, B–E, F, G–I, J, K, L, M–N, O–Q ja R–U. B–E:stä erotetaan C17 ja C26, joten
    "muu teollisuus ja energia" = k(B–E) − k(C17) − k(C26).
  - Kontribuutioero: Δ_i = k_i(Suomi) − k_i(Ruotsi).
  - Muun talouden ero = kaikkien Δ_i:n summa ilman C17:ää ja C26:ta.
  - Jäännös (ketjutuksen summautumattomuus) = kokonaisero − kaikkien Δ_i:n summa. Se raportoidaan
    erikseen.
  - Ryhmän osuus = ryhmän Δ:iden summa / muun talouden ero.
- **Ryhmät:**
  - Muu teollisuus ja energia: B–E ilman C17:ää ja C26:ta.
  - Kotimarkkina-alat: F, G–I, L, O–Q ja R–U.
  - Muut palvelut: J, K ja M–N.
  - Alkutuotanto: A.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Muun teollisuuden ja energian osuus muun talouden erosta 2007 → 2015 | Tukee: osuus ≥ 50 %. Kumoaa: osuus < 25 %. Muuten: ei ratkea. Jos muun talouden ero ≥ 0: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

## H27b. Muun talouden kasvuero syntyi kotimarkkina-aloilla

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys H27:lle: ero syntyi kotimaisesta
  kysynnästä riippuvilla aloilla (rakentaminen, kauppa ja kuljetus, kiinteistöt, julkiset palvelut,
  muut palvelut).
- **Aineisto ja laskelma:** kuten H27; ryhmä = kotimarkkina-alat.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kotimarkkina-alojen osuus muun talouden erosta 2007 → 2015 | Tukee: osuus ≥ 50 %. Kumoaa: osuus < 25 %. Muuten: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

- **Kuvaileva:** kaikkien toimialojen Δ_i, osuudet ja kasvut molemmissa maissa.
- **Rajaus:**
  - Nokian tutkimus- ja ohjelmistotyö kuuluu ryhmään "muut palvelut" (J, M–N), joten osa sen
    erosta voi olla Nokiaa.
  - Kirjanpito kertoo, missä ero näkyy, ei miksi. Kotimarkkina-alojen heikkous voi olla
    vientialojen iskun kerrannaisvaikutusta.
  - H27 ja H27b voivat molemmat jäädä ilman tukea, jos ero jakautuu tasaisesti.

## H27 ja H27b: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h27()`).
- **Lähtöluvut:**
  - Kokonaisero Ruotsiin 2007 → 2015 oli −17,9 %-yks. Siitä muun talouden ero −14,4 ja jäännös
    +0,4 %-yks.
  - Vuoteen 2019 kokonaisero oli −19,4, muun talouden ero −16,1 ja jäännös +0,8.
- **Kontribuutioerot 2007 → 2015** (%-yks., Suomi miinus Ruotsi):

  | Toimiala | Suomi | Ruotsi | Ero |
  |---|---|---|---|
  | Kauppa, kuljetus, majoitus (G–I) | −1,1 | +3,3 | −4,4 |
  | Elektroniikka (C26) | −3,9 | −0,5 | −3,4 |
  | Informaatio ja viestintä (J) | +1,5 | +4,1 | −2,6 |
  | Asiantuntija- ja hallintopalvelut (M–N) | +0,1 | +2,3 | −2,2 |
  | Muu teollisuus ja energia | −2,4 | −0,8 | −1,7 |
  | Julkinen hallinto, koulutus, terveys (O–Q) | −0,5 | +1,0 | −1,5 |
  | Rahoitus (K) | −0,1 | +1,0 | −1,2 |
  | Rakentaminen (F) | −0,6 | 0,0 | −0,6 |
  | Paperi (C17) | −0,6 | −0,1 | −0,5 |
  | Muut (R–U, L, A) | | | −0,2 |

- **H27 T1: kumoaa.** Muun teollisuuden ja energian osuus muun talouden erosta oli 11 %.
- **H27 T2: kumoaa.** Vuoteen 2019 osuus oli 2 %.
- **H27: kumottu**, koska kaksi testiä kumoaa.
- **H27b T1: ei ratkea.** Kotimarkkina-alojen osuus 2015 oli 47 %, eli raja jäi niukasti
  saavuttamatta.
- **H27b T2: tukee.** Vuoteen 2019 osuus oli 51 %.
- **H27b: ehdokas.**
- **Kuvaileva:**
  - Muiden palvelujen (J, K, M–N) osuus oli 41 % (2015) ja 50 % (2019).
  - Suurin yksittäinen ero oli kaupassa, kuljetuksessa ja majoituksessa: −4,4 %-yks. (2015) ja
    −5,4 (2019).
- **Tulkinta:**
  - Ero ei syntynyt muussa vientiteollisuudessa. Muu teollisuus kehittyi Suomessa heikosti, mutta
    se selittää erosta vain pienen osan.
  - Ero syntyi palveluissa, ja se on puoliksi kotimarkkina-aloja ja puoliksi informaatio-,
    asiantuntija- ja rahoituspalveluja.
  - Informaatio- ja asiantuntijapalveluissa ero voi osin olla Nokian ohjelmisto- ja
    tutkimustyötä (rajaus).
  - Kaupassa ja kuljetuksessa ero voi osin seurata viennin ja teollisuuden heikkoutta.
  - Kirjanpito ei erota kysynnän heikkoutta ja vientialojen kerrannaisvaikutusta.

## H28. Palvelujen kasvuero Ruotsiin seurasi viennin heikkoutta

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H27b:lle: palvelujen ero Ruotsiin näkyi sekä
  kotimarkkina-aloilla että informaatio- ja asiantuntijapalveluissa. Oliko se viennin
  kerrannaisvaikutusta vai kotimaisen kysynnän heikkoutta?
- **Väite:** palvelujen kasvuero Ruotsiin syntyi pääosin siitä, että vienti, joka käyttää
  palveluja välituotteina, kasvoi Suomessa heikosti.
- **Aineisto:**
  - Panos–tuotostaulukot vuodelta 2015 kotimaisille virroille (DOM), kansallisessa valuutassa:
    Suomi naio_10_cp1750 (toimiala × toimiala), Ruotsi naio_10_cp1700 (tuote × tuote). Ruotsin
    taulukot alkavat vasta 2015, joten aikasarjaa ei voi käyttää.
  - Loppukäytön volyymit: nama_10_gdp, CLV15_MNAC. Erät: vienti P6, kotitaloudet ja
    voittoa tavoittelemattomat yhteisöt P31_S14 ja P31_S15, julkinen kulutus P3_S13,
    kiinteät investoinnit P51G sekä varastot P52 ja P53.
- **Menetelmä (kysyntäpuolen hajotelma):**
  - Leontief: A = välituotekäyttö / tuotos; L = (I − A)⁻¹; arvonlisäkerroin v_j = B1G_j / P1_j.
  - Palvelujen arvonlisäkerroin erälle k: m_k = palvelutoimialojen (G–T) v'·L·f_k / f_k:n
    kokonaismäärä vuonna 2015. Tässä f_k on erän kotimainen toimitus tuotteittain tai
    toimialoittain.
  - Palvelujen arvonlisän muutos, jonka erä k synnyttää: m_k × (f_k,loppu − f_k,2007), vuoden 2015
    hinnoin. Tulos suhteutetaan koko arvonlisään 2007 (CLV15), jolloin yksikkö on sama kuin
    H27:ssä (%-yks.).
  - Ero = Suomi − Ruotsi erittäin. Viennin osuus = viennin ero / kaikkien erien erojen summa.
  - Malli olettaa vuoden 2015 rakenteen koko jaksolle.
  - Ennustettua palvelujen eroa verrataan H27:n toteutuneeseen palvelujen eroon (G–T), ja
    sovite raportoidaan.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Viennin osuus ennustetusta palvelujen erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos ennustettu ero ≥ 0: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

## H28b. Palvelujen kasvuero Ruotsiin seurasi kotimaisen kysynnän heikkoutta

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys H28:lle.
- **Väite:** palvelujen ero syntyi pääosin kotimaisesta kysynnästä, eli kotitalouksien ja
  julkisesta kulutuksesta, investoinneista ja varastoista.
- **Aineisto ja menetelmä:** kuten H28; osuus = kotimaisten erien erojen summa / kaikkien erien
  erojen summa.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kotimaisen kysynnän osuus 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

- **Kuvaileva:**
  - Erät erikseen: kotitaloudet, julkinen kulutus, investoinnit.
  - Herkkyys: Suomen kertoimet vuoden 2010 taulukosta.
  - Nokia-tarkistus: H27:n J- ja M–N-erojen jako A64-tason toimialoihin (J58–J63, M69–M75, N77–N82)
    nama_10_a64:stä. Siitä näkyy, osuuko ero tutkimukseen ja kehitykseen (M72) ja ohjelmointiin
    (J62–J63).
- **Rajaus:**
  - Kiinteät kertoimet eivät huomioi rakenteen muutosta.
  - Suomen ja Ruotsin taulukot ovat eri tyyppiä (toimiala- ja tuotepohjainen). Herkkyystarkastelu
    ja sovite kertovat, kuinka paljon tämä vaikuttaa.
  - Kotimainen kysyntä voi itsekin heiketä viennin takia (tulot ja työllisyys). Hajotelma kertoo
    välittömän kanavan, ei koko kerrannaisketjua.

## H28 ja H28b: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h28()`).
- **Poikkeama kirjauksesta:** varastojen muutoksille (P52, P53) ei julkaista volyymisarjaa
  (CLV15_MNAC), joten ne jäivät pois. Erät ovat vienti, kotitaloudet (P31_S14 ja P31_S15),
  julkinen kulutus ja kiinteät investoinnit.
- **Palvelujen arvonlisäkertoimet 2015** (palvelujen arvonlisää euroa kohden loppukäyttöä):

  | Erä | Suomi | Ruotsi |
  |---|---|---|
  | Vienti | 0,23 | 0,33 |
  | Kotitaloudet | 0,44 | 0,44 |
  | Julkinen kulutus | 0,36 | 0,44 |
  | Investoinnit | 0,09 | 0,24 |

- **Loppukäytön volyymit 2007 → 2015:**
  - Vienti: Suomi −7,9 %, Ruotsi +12,8 %.
  - Kotitaloudet: Suomi +6,9 %, Ruotsi +18,8 %.
  - Julkinen kulutus: Suomi +5,8 %, Ruotsi +12,5 %.
  - Investoinnit: Suomi −11,6 %, Ruotsi +10,2 %.
- **Hajotelma 2007 → 2015:**
  - Ennustettu palvelujen ero Ruotsiin −7,4 %-yks.
  - Vienti −2,8 (38 %).
  - Kotimainen kysyntä −4,6 (62 %): kotitaloudet −2,6, julkinen −1,1, investoinnit −0,9.
- **Hajotelma 2007 → 2019:**
  - Ennustettu ero −10,2 %-yks.
  - Vienti −4,2 (41 %).
  - Kotimainen kysyntä −6,0 (59 %): kotitaloudet −3,5, julkinen −1,2, investoinnit −1,3.
- **Sovite:**
  - Toteutunut palvelujen (G–T) ero oli H27:ssä −12,1 (2015) ja −15,4 (2019).
  - Malli tavoittaa siitä noin 61 % (2015) ja 66 % (2019).
  - Loput syntyi palvelujen omasta tuottavuudesta tai rakenteen muutoksesta, joita kiinteät
    kertoimet eivät näe.
- **Herkkyys:** Suomen vuoden 2010 kertoimilla viennin osuus on 37 % (2015) ja 42 % (2019).
- **H28 T1 ja T2: ei ratkea** (38 % ja 41 %). **Tila:** oletus.
- **H28b T1: tukee** (62 %). **T2: tukee** (59 %). **Tila:** ehdokas (molemmat asetelmat
  heikkoja tai keskitasoisia).
- **Nokia-tarkistus** (kontribuutio arvonlisän kasvuun 2007 → 2015, %-yks.):
  - Ohjelmointi ja tietopalvelut (J62–J63): Suomi +0,3, Ruotsi +3,2, ero −2,9. Tämä vastaa koko
    J-alan erosta (−2,6).
  - Tutkimus ja kehitys (M72): Ruotsin luku puuttuu. Suomessa +0,1.
  - Muut A64-alat jäävät −0,4…+0,3 välille.
  - Informaatioalan ero ei siis näy Nokian tutkimuksessa, vaan siinä, että Ruotsin
    ohjelmisto- ja IT-palvelut kasvoivat voimakkaasti ja Suomen eivät.
- **Tulkinta:**
  - Noin kuusi kymmenestä ennustetusta palvelujen erosta tuli kotimaisesta kysynnästä, eniten
    kotitalouksien kulutuksesta, ja noin neljä kymmenestä viennistä.
  - Kotitalouksien kulutuksen heikkous voi itsekin johtua viennin romahduksesta (tulot ja
    työllisyys). Hajotelma kertoo välittömän kanavan, ei koko ketjua.

## H29. Kulutus kasvoi hitaasti, koska käytettävissä olevat tulot kasvoivat hitaasti

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H28b:lle: kotitalouksien kulutus kasvoi
  2007–2015 Suomessa noin 7 % ja Ruotsissa noin 19 %. Miksi?
- **Väite:** ero johtui pääosin reaalisten käytettävissä olevien tulojen hitaasta kasvusta, ei
  säästämisasteen noususta.
- **Aineisto:**
  - Eurostat nasa_10_nf_tr, kotitaloudet ja voittoa tavoittelemattomat yhteisöt (S14_S15),
    käyvin hinnoin kansallisessa valuutassa: P3 (kulutus) ja B8G (säästö).
  - Deflaattori: kotitalouksien kulutuksen hintaindeksi nama_10_gdp (P31_S14, PD15_NAC).
- **Määritelmät:**
  - Tulot Y = P3 + B8G, eli käytettävissä olevat tulot oikaistuna eläkeoikeuksien muutoksella, jotta
    C/Y ja säästämisaste ovat yhteensopivat.
  - Hajotelma: Δln C = Δln(Y / P) + Δln(C / Y). Kulutus deflatoidaan samalla indeksillä.
  - Ero = Suomi − Ruotsi.
  - Tulojen osuus = tulojen ero / kulutuksen ero; säästämisen osuus = Δln(C/Y):n ero / kulutuksen
    ero.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Tulojen osuus kulutuksen erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos kulutuksen ero ≥ 0: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

## H29b. Kulutus kasvoi hitaasti, koska kotitaloudet säästivät enemmän

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys H29:lle (varovaisuus,
  velkaantuminen).
- **Aineisto ja hajotelma:** kuten H29; osuus = Δln(C/Y):n ero / kulutuksen ero.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Säästämisen osuus kulutuksen erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

## H29c. Tulot kasvoivat hitaasti, koska palkkasumma kasvoi hitaasti

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Väite:** reaalisten käytettävissä olevien tulojen ero Ruotsiin johtui pääosin palkkasummasta,
  ei verotuksesta, tulonsiirroista tai omaisuustuloista.
- **Aineisto:** nasa_10_nf_tr, S14_S15, erät:
  - palkat (D1, saadut)
  - toimintaylijäämä ja sekatulo (B2A3G)
  - omaisuustulot netto (D4 saadut − maksetut)
  - sosiaalietuudet netto (D62)
  - sosiaaliturvamaksut netto (D61)
  - tuloverot (D5, maksetut, miinusmerkkisenä)
  - muut tulonsiirrot netto (D7).
- **Menetelmä:**
  - Erän i kontribuutio = (X_i,loppu / P_loppu − X_i,2007 / P_2007) / (B6G_2007 / P_2007).
  - Ero = Suomi − Ruotsi; palkkojen osuus = palkkojen ero / kaikkien erien erojen summa.
  - Jäännös (B6G:n muutos − erien summa) raportoidaan erikseen.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Palkkasumman osuus tuloerosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos tuloero ≥ 0: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

- **Kuvaileva:**
  - Palkkasumman jako palkansaajien määrään (nama_10_pe, SAL_DC) ja reaalipalkkaan palkansaajaa
    kohden.
  - Säästämisaste.
  - Kotitalouksien velka suhteessa tuloihin (nasa_10_f_bs, F4, velat).
- **Rajaus:**
  - Kirjanpito kertoo, mistä tuloerä koostui, ei miksi.
  - Palkkasumman heikkous voi seurata vientiä ja kustannustasoa (H26e) tai julkisen sektorin
    työllisyyttä.
  - Asuntojen hintojen varallisuusvaikutusta ei testata.

## H29, H29b ja H29c: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h29()`).
- **Kulutus, tulot ja säästäminen:**

  | | Suomi 2007 → 2015 | Ruotsi 2007 → 2015 | Suomi 2007 → 2019 | Ruotsi 2007 → 2019 |
  |---|---|---|---|---|
  | Reaalinen kulutus | +5,9 % | +18,5 % | +10,0 % | +27,5 % |
  | Reaalitulot (P3 + B8G) | +7,7 % | +24,0 % | +15,3 % | +38,9 % |
  | Säästämisaste | 6,7 → 8,2 % | 9,6 → 13,7 % | 6,7 → 11,0 % | 9,6 → 17,0 % |

- **H29 T1 ja T2: tukee.** Tulojen osuus kulutuksen erosta oli 126 % (2015) ja 125 % (2019). Yli
  100 % tarkoittaa, että Ruotsin säästämisaste nousi enemmän kuin Suomen: säästäminen kavensi
  kulutuksen eroa.
- **H29b T1 ja T2: kumoaa.** Säästämisen osuus oli −26 % ja −25 %.
- **H29c T1 ja T2: tukee.** Reaaliset käytettävissä olevat tulot (B6G) kasvoivat 2007 → 2015
  Suomessa 7,9 % ja Ruotsissa 25,0 % (ero −17,1 %-yks.; jäännös 0,0). Erien erot, %-yks.:
  - palkat −19,3 (113 %)
  - omaisuustulot −7,2
  - muut tulonsiirrot −1,2
  - sosiaalietuudet +1,1
  - yrittäjätulo ja toimintaylijäämä +2,5
  - tuloverot +2,7
  - sosiaaliturvamaksut +4,4.
- **Vuoteen 2019:** tuloero −22,0 %-yks.; palkat −27,9 (127 %), omaisuustulot −9,4.
- **Tila:**
  - H29: ehdokas.
  - H29b: kumottu.
  - H29c: ehdokas (asetelmat heikko ja keskitasoinen).
- **Kuvaileva:**
  - Palkansaajat 2007 → 2015: Suomi −0,7 %, Ruotsi +7,4 %.
  - Reaalipalkka palkansaajaa kohden: Suomi +1,5 %, Ruotsi +12,0 %.
  - Palkkasumman log-erosta noin 44 % on palkansaajien määrää ja 56 % palkkaa (2015). Vuoteen
    2019 osuudet ovat 42 % ja 58 %.
  - Velka suhteessa käytettävissä oleviin tuloihin: Suomi 95 % (2007) → 108 % (2015), Ruotsi
    139 % → 164 %. Suomessa ei tapahtunut velkojen vähentämistä, ja Ruotsin velka oli suurempi
    ja kasvoi nopeammin.
- **Tulkinta:**
  - Suomen kotitaloudet eivät kuluttaneet vähemmän varovaisuuttaan tai velkojensa takia, vaan
    koska niiden tulot kasvoivat hitaasti.
  - Tulot kasvoivat hitaasti, koska palkkasumma polki paikallaan. Palkansaajia ei tullut lisää, ja
    reaalipalkka palkansaajaa kohden nousi kahdeksassa vuodessa vain 1,5 %.
  - Verotus ja tulonsiirrot pikemminkin tasoittivat eroa kuin kasvattivat sitä.
  - Omaisuustulojen ero on toiseksi suurin. Se liittyy osin Ruotsin asuntovarallisuuteen ja
    korkoihin, eikä sitä ole tutkittu.

## H30. Reaalipalkat polkivat paikallaan, koska tuottavuus ei kasvanut

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H29c:lle: reaalipalkka palkansaajaa kohden nousi
  2007–2015 Suomessa 1,5 % ja Ruotsissa 12 %.
- **Väite:** ero johtui pääosin työn tuottavuuden hitaasta kasvusta.
- **Aineisto:** Eurostat, molemmat maat kansallisessa valuutassa.
  - nama_10_gdp: BKT volyymina (B1GQ, CLV15_MNAC), BKT:n hintaindeksi (B1GQ, PD15_NAC),
    palkansaajakorvaukset (D1, CP_MNAC), BKT käyvin hinnoin (B1GQ, CP_MNAC) ja kotitalouksien
    kulutuksen hintaindeksi (P31_S14, PD15_NAC).
  - nama_10_pe: työlliset (EMP_DC) ja palkansaajat (SAL_DC), henkilöitä.
- **Identiteetti** (palkka palkansaajaa kohden kulutushinnoin):
  - ln(W / Pc) = ln(Y / E) + ln(D1 / (Py·Y)) + ln(Py / Pc) + ln(E / S).
  - W = D1 / S; Y = BKT:n volyymi; Py = BKT:n hintaindeksi; Pc = kulutuksen hintaindeksi;
    E = työlliset; S = palkansaajat.
  - Osat: tuottavuus, palkkojen osuus BKT:sta, hintakiila ja työllisten rakenne.
  - Muutokset 2007 → loppuvuosi log-eroina; ero = Suomi − Ruotsi. Osan osuus = osan ero /
    reaalipalkan ero.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Tuottavuuden osuus reaalipalkan erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos reaalipalkan ero ≥ 0: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

## H30b. Reaalipalkat jäivät jälkeen tuottavuudesta (palkkamaltti)

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys: kustannuskilpailukyvyn
  palauttaminen pakotti palkat jäämään tuottavuuden kehityksestä, jolloin palkkojen osuus BKT:sta
  laski Suomessa suhteessa Ruotsiin.
- **Aineisto ja identiteetti:** kuten H30; osa = palkkojen osuus BKT:sta.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Palkkaosuuden osuus reaalipalkan erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %, mukaan lukien negatiivinen osuus eli palkkaosuus nousi Suomessa suhteessa Ruotsiin. Muuten: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

## H30c. Kuluttajahinnat nousivat tuottajahintoja nopeammin (hintakiila)

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys: sama palkka osti Suomessa
  vähemmän, koska kulutuksen hinnat nousivat BKT:n hintoja nopeammin. Syynä voi olla
  vaihtosuhteen heikkeneminen (Nokian ja paperin vientihinnat) tai kulutusverojen korotukset.
- **Aineisto ja identiteetti:** kuten H30; osa = ln(Py / Pc).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Hintakiilan osuus reaalipalkan erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

- **Kuvaileva:**
  - Vaihtosuhde eli viennin ja tuonnin hintaindeksien suhde (P6 ja P7, PD15_NAC).
  - Tehdyt työtunnit työllistä kohden (nama_10_a10_e, EMP_DC, THS_HW, TOTAL).
  - Tuottavuuden muutos ilman elektroniikkaa ja paperia H26:n kirjanpidolla.
- **Rajaus:**
  - Identiteetti kertoo, mistä osista ero koostuu, ei syy-yhteyttä.
  - Tuottavuuden hidas kasvu voi itsekin seurata kysynnän heikkoutta (vajaakäyttö).

## H30, H30b ja H30c: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h30()`).
- **Reaalipalkka palkansaajaa kohden (D1 / palkansaajat / kulutuksen hintaindeksi):**
  - Suomi +1,6 % ja Ruotsi +12,4 % (2007 → 2015); ero −10,1 log-%-yks.
  - Suomi +1,6 % ja Ruotsi +17,0 % (2007 → 2019); ero −14,1.
- **Osat** (log-%-yks., Suomi miinus Ruotsi; suluissa osuus reaalipalkan erosta):

  | Osa | 2007 → 2015 | 2007 → 2019 |
  |---|---|---|
  | Tuottavuus (BKT / työllinen) | −9,2 (92 %) | −7,6 (54 %) |
  | Hintakiila (BKT-hinnat / kulutushinnat) | −4,2 (42 %) | −5,1 (36 %) |
  | Palkkojen osuus BKT:sta | +1,6 (−16 %) | −3,3 (23 %) |
  | Työllisten rakenne | +1,8 (−18 %) | +1,9 (−14 %) |

- **Maittain 2007 → 2015:**
  - Tuottavuus: Suomi −4,5 %, Ruotsi +4,7 %.
  - Hintakiila: Suomi −0,5 %, Ruotsi +3,7 %.
  - Palkkaosuus: Suomi +6,3 %, Ruotsi +4,6 %.
- **H30 T1 ja T2: tukee.** **Tila:** ehdokas.
- **H30b T1: kumoaa** (palkkaosuus nousi Suomessa enemmän kuin Ruotsissa). **T2: kumoaa** (23 %).
  **Tila:** kumottu.
- **H30c T1 ja T2: ei ratkea** (42 % ja 36 %). **Tila:** oletus.
- **Kuvaileva:**
  - Vaihtosuhde 2007 → 2015: Suomi −0,8 %, Ruotsi +1,5 %. Vuoteen 2019: −1,4 % ja +0,7 %.
  - Tehdyt tunnit työllistä kohden 2007 → 2015: Suomi −3,2 %, Ruotsi +0,4 %. Noin 3,6 %-yks.
    Suomen tuottavuuden erosta työllistä kohden on lyhentyneitä työtunteja, joten ero tuntia kohden
    on pienempi (noin −5,6).
  - Arvonlisän tuottavuus työllistä kohden 2007 → 2015: Suomi −6,3 %, ilman elektroniikkaa ja
    paperia −3,2 %. Ruotsi +4,9 % ja +5,4 %.
    - Nokia ja paperi selittävät noin neljänneksen tuottavuuserosta.
    - Vuoteen 2019 Suomen tuottavuus ilman niitä oli +0,1 %, Ruotsin +7,0 %.
- **Tulkinta:**
  - Reaalipalkat eivät jääneet jälkeen palkkamaltin takia. Palkkojen osuus BKT:sta nousi Suomessa
    2015 asti, mikä sopii H26e:n havaintoon kustannustason noususta. Osuus laski vasta
    kilpailukykysopimuksen jälkeen.
  - Pääsyy on tuottavuus: tuotos työllistä kohden laski Suomessa, kun se nousi Ruotsissa. Tämä
    näkyy myös ilman Nokiaa ja paperia, ja osa siitä on lyhentyneitä työtunteja.
  - Toinen tekijä on hintakiila. Ruotsissa BKT:n hinnat nousivat kulutushintoja nopeammin, joten
    sama tuotos osti enemmän kulutusta. Suomessa näin ei käynyt.
  - Tuottavuuden lasku voi itsekin seurata kysynnän heikkoutta. Identiteetti ei erota syytä ja
    seurausta.

## H31. Tuottavuus laski, koska kapasiteettia oli vajaakäytössä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H30:lle: ilman elektroniikkaa ja paperia
  Suomen arvonlisä työllistä kohden muuttui 2007–2015 −3,2 %, kun Ruotsissa se muuttui +5,4 %.
- **Väite:** tuottavuus laski, koska kysyntä oli heikkoa ja yritykset pitivät työvoimaa ja
  kapasiteettia vajaakäytössä.
- **Aineisto:** Eurostat ei_bsin_q_r2, teollisuuden kapasiteetin käyttöaste (BS-ICU-PC,
  kausitasoitettu), neljännesvuodet.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | (keskiarvo 2012Q1–2015Q4 − keskiarvo 2000Q1–2007Q4), Suomi miinus Ruotsi | Tukee: ≤ −3 %-yks. Kumoaa: ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:** käyttöaste 2000–2024 molemmissa maissa.
- **Jo tiedossa, ei testi:** H30:n kuvailevan osan mukaan Suomen tuottavuus ilman elektroniikkaa ja
  paperia kasvoi 2015–2019 enemmän (noin +3 %) kuin Ruotsin (noin +1,5 %). Se sopii
  vajaakäyttöön, mutta koska se nähtiin ennen kirjausta, sitä ei lasketa testiksi.

## H31b. Tuottavuus laski, koska investoinnit jäivät jälkeen

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Väite:** tuottavuuserosta Ruotsiin pääosa johtui pääoman kasvusta työllistä kohden.
- **Aineisto:**
  - nama_10_nfa_st: kiinteä nettopääomakanta (N11N, CLV15_MNAC), koko talous miinus C17 ja C26.
  - nama_10_a64 ja nama_10_a64_e: arvonlisä ja työlliset, koko talous miinus C17 ja C26.
  - nama_10_gdp ja nama_10_a64: palkkaosuus.
- **Menetelmä (kasvulaskenta):**
  - Δln(Y/L) = α·Δln(K/L) + kokonaistuottavuus (jäännös).
  - Y = arvonlisä ilman C17:ää ja C26:ta, kuten H26. L = työlliset ilman niitä. K = pääomakanta
    ilman niitä.
  - α = 1 − D1 / B1G koko taloudelle, alku- ja loppuvuoden keskiarvo, maittain.
  - Pääoman osuus = α·Δln(K/L):n ero / Δln(Y/L):n ero (Suomi − Ruotsi).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Pääoman osuus tuottavuuserosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos tuottavuusero ≥ 0: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

## H31c. Tuottavuus laski, koska työ siirtyi matalan tuottavuuden aloille

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys: toimialojen sisällä tuottavuus
  ei heikentynyt, vaan työ siirtyi teollisuudesta palveluihin, joiden tuottavuuden taso on
  matalampi.
- **Aineisto:**
  - nama_10_a10 ja nama_10_a10_e: arvonlisä (CLV15_MNAC) ja työlliset.
  - Toimialat: A, B–E ilman C17:ää ja C26:ta, F, G–I, J, K, L, M–N, O–Q, R–U.
  - B–E:n osuus saadaan vähentämällä C17 ja C26 (nama_10_a64 ja nama_10_a64_e).
- **Menetelmä (shift-share):**
  - Tuottavuus P = Σ Y_i / Σ L_i.
  - ΔP = Σ s_i,0·ΔP_i (sisäinen) + Σ Δs_i·P_i,0 (siirtymä) + Σ Δs_i·ΔP_i (yhteisvaikutus).
    Tässä s_i on alan työllisosuus.
  - Osat suhteutetaan P_0:aan (%). Siirtymän osuus = (siirtymä + yhteisvaikutus):n ero /
    ΔP-eron summa.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Siirtymän osuus tuottavuuserosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos ero ≥ 0: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

- **Kuvaileva:** sisäinen muutos toimialoittain (ΔP_i molemmissa maissa) ja työtunnit.
- **Rajaus:**
  - Ketjutetut volyymit eivät summaudu tarkasti, joten jäännös raportoidaan.
  - Kiinteistöalan (L) tuottavuuteen sisältyy laskennallinen asuntojen vuokra. Ala on mukana,
    mutta sen vaikutus näytetään erikseen.
  - Kasvulaskennan α ei huomioi yrittäjien työtuloa, joten pääoman osuus voi olla yliarvioitu
    molemmissa maissa samalla tavalla.

## H31, H31b ja H31c: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h31()`).
- **H31 T1: ei ratkea.** Teollisuuden kapasiteetin käyttöaste:
  - Suomi 84,4 % (2000–2007) → 78,8 % (2012–2015), muutos −5,6 %-yks.
  - Ruotsi 85,3 % → 81,0 %, muutos −4,4.
  - Ero −1,2 %-yks.; raja oli −3. Vajaakäyttöä oli molemmissa maissa, Suomessa hieman enemmän.
  - Kuvaileva: 2016–2019 Suomen käyttöaste nousi 82–84 prosenttiin ja Ruotsin 85–88 prosenttiin.
    Vuonna 2024 Suomessa se oli 74,6 % ja Ruotsissa 83,2 %.
  - **Tila:** oletus.
- **H31b T1 ja T2: kumoaa.** Kasvulaskenta ilman elektroniikkaa ja paperia:

  | | Suomi 2007 → 2015 | Ruotsi 2007 → 2015 |
  |---|---|---|
  | Tuottavuus (Δln, %) | −3,2 | +5,2 |
  | Pääoma työllistä kohden (Δln, %) | +10,5 | +11,0 |
  | α | 0,46 | 0,48 |
  | Pääoman syveneminen (α·Δln K/L) | +4,8 | +5,2 |
  | Kokonaistuottavuus (jäännös) | −8,0 | 0,0 |

  - Pääoman osuus tuottavuuserosta oli 5 % (2015) ja 8 % (2019). Kokonaistuottavuuden osuus oli
    95 % ja 92 %.
  - **Tila:** kumottu.
- **H31c T1 ja T2: kumoaa.** Shift-share, 10 toimialaa ilman elektroniikkaa ja paperia:
  - 2007 → 2015: tuottavuus Suomi −4,2 %, Ruotsi +4,5 %; ero −8,7 %-yks. Siitä toimialojen
    sisäinen −9,8 ja siirtymä +1,1 (−13 %).
  - 2007 → 2019: ero −7,2; sisäinen −7,4 ja siirtymä +0,2 (−3 %).
  - **Tila:** kumottu.
- **Kuvaileva:** toimialojen sisäisen muutoksen ero 2007 → 2015 (Suomi − Ruotsi, %-yks. koko
  tuottavuudesta):
  - muu teollisuus ja energia −2,9
  - kauppa, kuljetus, majoitus −2,1
  - julkinen hallinto, koulutus, terveys −1,6
  - informaatio −1,6
  - asiantuntija- ja hallintopalvelut −1,5
  - rahoitus −1,2
  - rakentaminen +0,6
  - alkutuotanto +0,7.
- **Tulkinta:**
  - Tuottavuuden lasku ei johtunut investointien puutteesta: pääomaa työllistä kohden tuli
    Suomessa lähes yhtä paljon kuin Ruotsissa.
  - Se ei myöskään johtunut siitä, että työ siirtyi matalan tuottavuuden aloille.
  - Lasku tapahtui toimialojen sisällä, ja se näkyy kokonaistuottavuutena eli samalla työllä ja
    pääomalla saatiin vähemmän tuotosta. Ero on laaja: lähes kaikilla aloilla Suomi jäi Ruotsista.
  - Vajaakäyttö sopii osaan tästä, koska käyttöaste oli Suomessa hieman Ruotsia matalampi ja
    tuottavuus elpyi 2015–2019. Kirjattu raja jäi kuitenkin saavuttamatta.
  - Julkisen sektorin (O–Q) tuotos mitataan osin panosten perusteella, joten sen tuottavuuden muutos
    on epävarma.
  - Kokonaistuottavuus on jäännös: se kertoo, mitä työ ja pääoma eivät selitä, ei sitä, mikä sen
    aiheutti.

## Korjaus H28:aan ja H28b:hen (29.11.2026)

- **Virhe:** panos–tuotostaulukon lukufunktio (`io_matrix`) hylkäsi yksikirjaimiset
  toimialakoodit. Laskennasta jäivät pois kaivostoiminta (B), energia (D), rakentaminen (F),
  majoitus ja ravitsemus (I), julkinen hallinto (O), koulutus (P) ja kotitaloudet työnantajina (T).
  - Ne puuttuivat sekä Leontief-matriisista että palvelujen (G–T) summasta, vaikka kirjauksen
    mukaan mukana piti olla kaikki palvelutoimialat.
  - Virhe löytyi H32:n valmistelussa, kun koodeja verrattiin A64-luokitukseen.
- **Korjattu laskenta**, samat säännöt:

  | Erä | Suomi | Ruotsi |
  |---|---|---|
  | Vienti | 0,26 | 0,35 |
  | Kotitaloudet | 0,50 | 0,51 |
  | Julkinen kulutus | 0,78 | 0,81 |
  | Investoinnit | 0,22 | 0,33 |

  (Palvelujen arvonlisäkertoimet 2015.)
  - 2007 → 2015: ennustettu palvelujen ero −9,5 %-yks. Vienti −3,1 (32 %); kotimainen kysyntä
    −6,4 (68 %): kotitaloudet −3,1, julkinen −1,8, investoinnit −1,6.
  - 2007 → 2019: ero −12,0. Vienti −4,4 (36 %); kotimainen −7,7 (64 %): kotitaloudet −4,2,
    julkinen −1,8, investoinnit −1,6.
  - Sovite toteutuneeseen palvelujen eroon (−12,1 ja −15,4): 79 % ja 78 % (aiemmin 61 % ja 66 %).
  - Herkkyys, Suomen vuoden 2010 kertoimet: viennin osuus 31 % ja 37 %.
- **Testitulokset ja tilat eivät muutu:**
  - H28 T1 ja T2: ei ratkea (32 % ja 36 %); oletus.
  - H28b T1 ja T2: tukee (68 % ja 64 %); ehdokas.
- **Tulkinta korjattuna:** kotimaisen kysynnän osuus on suurempi kuin ensimmäisessä laskennassa
  (noin kaksi kolmasosaa), ja julkisen kulutuksen ja investointien osuudet kasvoivat, kun
  rakentaminen ja julkiset palvelut ovat mukana.
- Nokia-tarkistus (A64-tilinpito) ei käyttänyt taulukkoa, joten se ei muutu.

## H32. Toimialojen tuottavuus seurasi niiden kysyntää

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H31:lle: tuottavuus laski toimialojen sisällä
  lähes kaikilla aloilla. Väite: se laski eniten siellä, missä kysyntä heikkeni eniten
  (vajaakäyttö, työvoiman pitäminen).
- **Ongelma ja ratkaisu:**
  - Toimialan oma tuotos ei kelpaa kysynnän mittariksi, koska tuottavuus = tuotos / työ.
  - Kysyntä mitataan altistuksena: D_i = Σ_k e_ik · g_k.
  - e_ik = toimialan i tuotoksen osuus, joka (suoraan ja välillisesti) palvelee loppukäytön erää k
    vuoden 2015 kotimaisessa panos–tuotostaulukossa: (L·f_k)_i / Σ_k (L·f_k)_i.
  - Erät: vienti, kotitaloudet (S14 ja S15), julkinen kulutus ja kiinteät investoinnit.
  - g_k = erän koko maan volyymin kasvu 2007 → loppuvuosi (nama_10_gdp, CLV15_MNAC).
  - Taulukot kuten H28:ssa (korjattu `io_matrix`).
- **Tuottavuus:** ΔlnP_i = Δln B1G (nama_10_a64, CLV15_MNAC) − Δln työlliset (nama_10_a64_e,
  EMP_DC, henkilöt).
- **Toimialat:**
  - Panos–tuotostaulukon toimialat yhdistettyinä A64-koodeihin.
  - Pois jätetään elektroniikka (C26) ja paperi (C17), koska ne ovat itse isku.
  - Pois jätetään myös kiinteistöala (L68A ja L68B, laskennallinen vuokra) sekä julkinen hallinto,
    koulutus ja terveys- ja sosiaalipalvelut (O84, P85, Q86 ja Q87–Q88), joiden tuotos mitataan
    osin panoksilla.
  - Pois jätetään lisäksi kotitaloudet työnantajina (T, U) ja alat, joilta puuttuu tieto.
- **Menetelmä:** Spearman, yksisuuntainen permutaatio-p, 10 000 permutaatiota, siemenluku 1.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Suomen toimialat: D_i vs. ΔlnP_i 2007 → 2015 | Tukee: rho > 0 ja p < 0,05. Kumoaa: rho ≤ 0. Muuten: ei ratkea |
| T2 Toisto | Ruotsin toimialat: sama | Kuten T1 |
| T3 Annos | Erot toimialoittain: (D_i Suomi − D_i Ruotsi) vs. (ΔlnP_i Suomi − ΔlnP_i Ruotsi) | Kuten T1 |

- **Kuvaileva:**
  - Sama vuoteen 2019.
  - T3:n painotettu (Suomen työlliset 2007) PNS-kulmakerroin.
  - Laskelma siitä, kuinka suuren osan työllisillä painotetusta toimialojen tuottavuuserosta
    kysyntäaltistuksen ero ennustaa.
- **Rajaus:**
  - Altistus vaihtelee lähinnä vientisuuntautuneisuuden mukaan. Vientialojen tuottavuuteen
    vaikuttavat myös muut vientiä koskevat tekijät (hinnat, kustannuskilpailukyky, kilpailu), joita
    altistus ei erota kysynnästä.
  - Vuoden 2015 rakenne oletetaan koko jaksolle.

## H32: tulos

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h32()`). 49 toimialaa molemmissa maissa.
- **Erien volyymikasvu 2007 → 2015:**
  - Suomi: vienti −7,9 %, kotitaloudet +6,0 %, julkinen +5,8 %, investoinnit −11,6 %.
  - Ruotsi: vienti +12,8 %, kotitaloudet +18,1 %, julkinen +12,5 %, investoinnit +10,2 %.
- **T1 Annos (Suomi): kumoaa.** rho = −0,07 (p = 0,69).
- **T2 Toisto (Ruotsi): kumoaa.** rho = −0,02 (p = 0,55).
- **T3 Annos (erot): kumoaa.** rho = −0,10 (p = 0,74).
  - Työllisillä painotettu kulmakerroin on −1,62 eli väärän suuntainen.
  - Työllisillä painotettu toimialojen tuottavuusero oli −6,3 log-%-yks.
- **Tila:** kumottu.
- **Kuvaileva:**
  - Vuoteen 2019: Suomi rho = +0,20 (p = 0,08), Ruotsi +0,15 (p = 0,15), erot +0,01 (p = 0,47).
  - Jälkikäteinen kuvaileva vertailu, ei testi: tuottavuuden mediaanimuutos 2007 → 2015 toimialoilla,
    joiden tuotoksesta vähintään puolet palvelee vientiä:
    - Suomi −6,4 % (14 alaa), Ruotsi +6,8 % (17 alaa).
    - Alle viidenneksen vientiä palvelevilla aloilla Suomi −8,2 % (15) ja Ruotsi −9,2 % (10).
    - Ero Ruotsiin syntyi siis vientialoilla. Kotimarkkinapalveluissa tuottavuus työllistä kohden
      laski molemmissa maissa yhtä paljon.
- **Tulkinta:**
  - Toimialojen tuottavuuden muutos ei seurannut niiden kysyntäaltistusta kummassakaan maassa,
    eikä maiden välinen ero toimialoittain seurannut altistusten eroa.
  - Vajaakäyttö ei siis selitä toimialojen tuottavuuden laskua sillä tavalla, että heikoimman
    kysynnän alat olisivat menettäneet eniten.
  - Vientialojen heikkous Ruotsiin verrattuna liittyy vientiin, mutta se näkyy alakohtaisena eikä
    kysyntäaltistuksen mukaisena. Siihen voivat vaikuttaa kustannuskilpailukyky (H26e),
    vientihinnat ja alakohtaiset iskut.
  - Altistus vaihtelee lähinnä vientisuuntautuneisuuden mukaan, joten testi on karkea.

## H33. Vientihintojen lasku heikensi vientialojen tuottavuutta

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H32:lle: ero Ruotsiin syntyi vientialoilla
  (jälkikäteinen kuvaileva havainto).
- **Väite:** alat, joiden hinnat laskivat suhteessa muuhun talouteen (esimerkiksi paperi, metallit
  ja koneet), menettivät tuottavuutta. Syynä voi olla kapasiteetin sulkeminen, investointien
  lykkääminen tai heikompi tuotevalikoima.
- **Aineisto:**
  - nama_10_a64: B1G käyvin hinnoin (CP_MNAC) ja volyymina (CLV15_MNAC).
  - nama_10_a64_e: työlliset (EMP_DC).
  - nama_10_gdp: BKT:n hintaindeksi (B1GQ, PD15_NAC).
- **Mittarit:**
  - Alan arvonlisän hintaindeksi = CP / CLV.
  - Suhteellinen hinta r_i = Δln(alan hintaindeksi) − Δln(BKT:n hintaindeksi), 2007 → 2015.
  - Tuottavuus ΔlnP_i kuten H32:ssa.
- **Toimialat:** samat 49 kuin H32:ssa.
- **Vientialat:** H32:n mukaan ne, joiden tuotoksesta vähintään 50 % palvelee vientiä Suomen
  taulukossa.
- **Menetelmä:** Spearman, yksisuuntainen permutaatio-p, 10 000 permutaatiota, siemenluku 1.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Suomen toimialat: r_i vs. ΔlnP_i | Tukee: rho > 0 ja p < 0,05. Kumoaa: rho ≤ 0. Muuten: ei ratkea |
| T2 Annos | Erot toimialoittain: (r_i Suomi − r_i Ruotsi) vs. (ΔlnP_i Suomi − ΔlnP_i Ruotsi) | Kuten T1 |
| T3 Täsmällisyys | Vientialat, Suomen työllisillä 2007 painotettu keskiarvo: r Suomi − r Ruotsi | Tukee: < 0, eli Suomen vientialojen suhteelliset hinnat laskivat enemmän. Kumoaa: ≥ 0 |

## H33b. Kustannusten nousu siirtyi hintoihin ja vei vientimäärät

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys H33:lle ja jatkoa H26e:lle:
  Suomen kustannustaso nousi 2007–2009.
- **Väite:** suomalaiset vientialat nostivat hintojaan kustannusten mukana, menettivät määriä ja
  pitivät työvoimaa, joten volyymilla mitattu tuottavuus laski siellä, missä suhteellinen hinta
  nousi.
- **Aineisto ja mittarit:** kuten H33.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Suomen toimialat: r_i vs. ΔlnP_i | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0. Muuten: ei ratkea |
| T2 Annos | Erot toimialoittain, kuten H33:n T2 | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0. Muuten: ei ratkea |
| T3 Täsmällisyys | Vientialojen painotettu r Suomi − r Ruotsi | Tukee: > 0. Kumoaa: ≤ 0 |

- **Kuvaileva:**
  - Vientialoilla volyymituottavuuden ja suhteellisen hinnan erot sekä niiden summa (arvon
    tuottavuus suhteessa BKT:n hintoihin).
  - Sama vuoteen 2019.
- **Rajaus:**
  - Jakoharha: jos alan nimellinen arvonlisä mitataan oikein mutta hintaindeksi virheellisesti,
    virhe painaa volyymia ja hintaa vastakkaisiin suuntiin. Se tuottaa negatiivista korrelaatiota
    ja suosii H33b:tä. Tulosta luetaan sen tiedon kanssa.
  - Arvonlisän hintaindeksi sisältää myös panosten hinnat (kaksoisdeflatointi), joten se ei ole
    puhdas vientihinta.
  - Ruotsin hinnat ovat kruunuissa. Suhteellinen hinta vertaa alaa oman maan BKT:n hintoihin, joten
    valuutan muutos vaikuttaa vain alojen välisten erojen kautta.

## H33 ja H33b: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h33()`). 49 toimialaa; vientialoja 14
  (A02, B, C13–C15, C16, C19, C22, C24, C25, C27, C28, C29, C30, H50 ja H51).
- **Annos-testit 2007 → 2015** (suhteellisen hinnan muutos vs. volyymituottavuuden muutos):
  - Suomen toimialat: rho = −0,64.
  - Erot Suomi − Ruotsi: rho = −0,46.
  - H33:n T1 ja T2: kumoaa. H33b:n T1 ja T2: tukee (p < 0,001).
- **Vientialat, Suomen työllisillä painotettu** (log-%-yks., 2007 → 2015):

  | | Suomi | Ruotsi |
  |---|---|---|
  | Suhteellinen hinta | −5,8 | +3,6 |
  | Volyymituottavuus | −8,2 | −0,8 |
  | Arvon tuottavuus (summa) | −14,0 | +2,9 |

  - Hintaero −9,5. H33:n T3: tukee. H33b:n T3: kumoaa.
  - Vuoteen 2019: hinnat Suomi −9,7 ja Ruotsi +0,8; volyymituottavuus −2,7 ja +3,9; arvon
    tuottavuus −12,4 ja +4,7.
- **Tila sääntöjen mukaan:**
  - H33: kumottu, koska vahva asetelma kumoaa.
  - H33b: ristiriitainen (kaksi vahvaa tukea samalla asetelmatyypillä ja yksi heikko kumoava).
- **Tulkinta:**
  - Annos-testien voimakas negatiivinen korrelaatio ei kerro kustannusten siirtymisestä hintoihin.
    Se on tavallinen toimialojen välinen kuvio: aloilla, joilla tuottavuus kasvaa nopeasti, hinnat
    laskevat suhteessa muihin (esimerkiksi televiestintä: hinta −60, tuottavuus +70).
  - Lisäksi jakoharha, joka kirjattiin rajaukseen etukäteen, tuottaa samaa negatiivista
    korrelaatiota. Annos-testit eivät siksi erottele hypoteeseja, vaikka ne ratkaisevat tilat
    kirjattujen sääntöjen mukaan.
  - Ratkaiseva havainto on vientialojen taso. Suomen vientialoilla sekä suhteelliset hinnat että
    volyymituottavuus laskivat, kun Ruotsissa hinnat nousivat ja tuottavuus pysyi lähes ennallaan.
  - Suomalaiset vientialat eivät siirtäneet kustannuksia hintoihin, mikä on H33b:n mekanismi. Ne
    menettivät sekä hintaa että määrää.
  - Ruotsin vientialojen hintojen nousu kruunuissa sopii kruunun heikkenemiseen 2008–2009 (H26e).
    Oma valuutta nosti viejien kotivaluuttahintoja suhteessa muuhun talouteen, kun Suomessa sama
    mekanismi puuttui. Tätä ei testattu erikseen.

## H34. Kruunun heikkeneminen selittää vientialojen hintaeron Ruotsiin

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H33:lle: vientialojen suhteellinen hinta muuttui
  2007–2015 Suomessa −5,8 ja Ruotsissa +3,6 log-%-yks.
- **Väite:** vähintään puolet Ruotsin ja Suomen vientialojen hintaerosta selittyy sillä, että
  kruunu kellui (heikkeni 2008–2009) eikä Suomella ollut omaa valuuttaa.
- **Aineisto:**
  - nama_10_a64: B1G käyvin hinnoin ja volyymina.
  - nama_10_gdp: BKT:n hintaindeksi.
  - ert_eff_ic_a: nimellinen efektiivinen valuuttakurssi NEER_IC37 (I15; nousu = vahvistuminen).
  - Maat: Suomi, Ruotsi ja Tanska.
- **Vientialojen hintasarja:** samat 14 alaa kuin H33.
  - Vuosimuutos: Δln r_t = Σ_i w_i,t−1 · [Δln(alan hintaindeksi_i,t) − Δln(BKT:n hintaindeksi_t)].
  - w = alan osuus näiden alojen arvonlisästä käyvin hinnoin edellisenä vuonna, maittain.
  - Sarja 2001–2019.
- **Menetelmä T1:**
  - Ruotsin vuosimuutokset 2001–2019: PNS Δln r_t = a + β · Δln NEER_t.
  - Kruunun osuus = β · Δln NEER(2007 → 2015) / (r_Ruotsi − r_Suomi, 2007 → 2015). Hintaero
    lasketaan tällä sarjalla.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kruunun osuus hintaerosta läpimenokertoimella | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos β ≥ 0 eli kruunun heikkeneminen ei nosta hintoja: kumoaa |
| T2 Toisto | Tanska (kruunu sidottu euroon): vientialojen r 2007 → 2015 samalla alajoukolla ja Tanskan omilla painoilla | Tukee: Tanska on lähempänä Suomea kuin Ruotsia. Kumoaa: Tanska on lähempänä Ruotsia |

- **Kuvaileva:**
  - NEER 2000–2024 kaikille kolmelle.
  - Vientialojen hintasarjat.
  - Kruunun vaikutus erikseen vuosille 2008–2009.
- **Rajaus:**
  - Läpimenokerroin on keskimääräinen. Se ei erota kruunun omaa vaikutusta muista samanaikaisista
    iskuista.
  - Tanskan vientialarakenne poikkeaa Suomesta ja Ruotsista; vertailu koskee samaa toimialajoukkoa.
  - Tanskan kruunu on sidottu, mutta Tanskan palkat ja hinnat joustavat eri tavalla kuin Suomen.

## H34: tulos

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h34()`).
- **Vientialojen hintasarja** (arvonlisäpainot, maittain), muutos 2007 → 2015:
  - Suomi −7,2, Ruotsi +6,8 ja Tanska −21,7 log-%-yks.
  - Hintaero Ruotsi − Suomi 14,0 log-%-yks.
  - Tämä sarja eroaa H33:n Suomen työllisillä painotetusta keskiarvosta (−5,8 ja +3,6), koska
    painot ovat kunkin maan omia ja vuosittain päivittyviä.
- **T1 Täsmällisyys: kumoaa.** Läpimenokerroin:
  - β = −0,34 (keskivirhe 0,15), eli 1 %:n kruunun heikkeneminen nosti Ruotsin vientialojen
    suhteellista hintaa noin 0,34 %-yks.
  - NEER muuttui 2007 → 2015 vain −2,3 %. Kruunu heikkeni 2007 → 2009 10,5 %, mutta vahvistui taas
    2010–2013.
  - Kruunun vaikutus 2007 → 2015 oli +0,8 %-yks. eli 6 % hintaerosta. Vuosina 2007–2009 vaikutus oli
    +3,5 %-yks.
- **T2 Toisto: tukee.** Tanska (−21,7) on lähempänä Suomea (−7,2) kuin Ruotsia (+6,8).
- **Tila:** ristiriitainen (keskitason tuki ja heikko kumoava).
- **Jälkikäteinen kuvaileva tarkistus, ei testi:**
  - Tanskan vientialoihin kuuluvat Pohjanmeren öljy ja kaasu (B), öljynjalostus (C19) ja vesiliikenne
    (H50, Maersk), joiden hinnat heilahtelivat voimakkaasti.
  - Ilman B:tä ja C19:ää muutokset olivat Suomi −6,9, Ruotsi +6,2 ja Tanska −23,6; kruunun osuus 8 %.
  - Kun myös H50 jätetään pois: Suomi −7,1, Ruotsi +7,2 ja Tanska −7,2; kruunun osuus 7 %.
- **Tulkinta:**
  - Kruunun kurssin muutos selittää vain pienen osan hintaerosta, koska kruunu palasi vuoteen 2015
    mennessä lähes vuoden 2007 tasolle. Heikkeneminen 2008–2009 nosti Ruotsin vientialojen hintoja
    hetkellisesti noin 3,5 %-yks.
  - Silti euroon sidottu Tanska kulki samoilla toimialoilla täsmälleen kuten Suomi, kun öljy, kaasu,
    jalostus ja merenkulku jätetään pois. Ruotsi erkani kummastakin.
  - Ero näyttää siis liittyvän Ruotsiin itseensä tai sen kelluvaan valuuttaan laajemmin kuin
    kurssitason kautta. Mahdollisia kanavia ovat rahapolitiikka, hinnoittelu ja kruunun vahvistumisen
    hidas vaikutus. Tätä ei ole testattu.
  - Tanska-vertailun tulos lepää jälkikäteisellä rajauksella, joten se on uusi hypoteesi eikä tulos.

## H35. Vientialojen hinnat kehittyivät kiinteän kurssin maissa heikommin kuin kelluvan kurssin maissa

- **Kirjattu:** 29.11.2026, ennen laskentaa ja ennen kuin yhdenkään testimaan lukuja on katsottu.
  Hypoteesi syntyi H34:n jälkikäteisestä havainnosta: Suomi ja Tanska, molemmat kiinteän kurssin
  maita, kulkivat samoilla vientialoilla samaa polkua, ja Ruotsi erkani niistä.
- **Väite:** samoilla vientialoilla suhteelliset hinnat kehittyivät 2007–2015 heikommin maissa,
  joiden valuutta oli kiinteä euroon, kuin maissa, joiden valuutta kellui.
- **Toimialat:** H34:n jälkikäteisen rajauksen 11 alaa: A02, C13–C15, C16, C22, C24, C25, C27,
  C28, C29, C30 ja H51.
- **Maat** (Suomi, Ruotsi ja Tanska jätetään pois, koska hypoteesi syntyi niistä):
  - Kiinteä euroon koko jakson 2007–2015: Itävalta, Belgia, Saksa, Viro, Kreikka, Espanja,
    Ranska, Irlanti, Italia, Liettua, Luxemburg, Latvia, Malta, Alankomaat, Portugali, Slovenia,
    Kypros ja Bulgaria (valuuttakatekäytäntö).
  - Kelluva: Iso-Britannia, Puola, Tšekki, Unkari, Romania, Norja ja Islanti.
  - Pois jätetään:
    - Slovakia (keskikurssin revalvaatiot 2007–2008)
    - Kroatia (ohjattu kellunta)
    - Sveitsi (minimikurssi 2011–2015).
  - Maa on mukana, jos sillä on tiedot vähintään kuudesta alasta koko jaksolta 2007–2015.
- **Mittari:** vientialojen suhteellisen hinnan muutos 2007 → 2015, laskettuna kuten H34.
  - Vuosittain ketjutettu, painoina edellisen vuoden arvonlisäosuudet niiden alojen kesken, joilla
    tiedot ovat koko jaksolta.
  - Suhteellinen hinta = alan arvonlisän hintaindeksi miinus BKT:n hintaindeksi (log).
- **Menetelmä:** ryhmämediaanien ero, yksisuuntainen permutaatiotesti ryhmämerkinnöillä,
  10 000 permutaatiota, siemenluku 1.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto | Kelluvien mediaani − kiinteiden mediaani, suhteellinen hinta 2007 → 2015 | Tukee: > 0 ja p < 0,05. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Annos | Kaikki testimaat: NEER_IC37:n log-muutos 2007 → 2009 vs. suhteellinen hinta 2007 → 2015, Spearman, yksisuuntainen permutaatio-p | Tukee: rho < 0 ja p < 0,05 (heikentynyt valuutta, korkeampi hinta). Kumoaa: rho ≥ 0. Muuten: ei ratkea |
| T3 Täsmällisyys | Arvon tuottavuus (suhteellinen hinta + volyymituottavuus, työllisillä 2007 painotettu kuten H33) vientialoilla: kelluvien mediaani − kiinteiden mediaani 2007 → 2015 | Tukee: > 0 ja p < 0,05. Kumoaa: ≤ 0. Muuten: ei ratkea |

- **Kuvaileva:**
  - Maittain lukuina; Suomi, Ruotsi ja Tanska näytetään vertailuna.
  - Sama 2007 → 2019. Liettua, Latvia ja Viro liittyivät euroon 2011–2015, mutta olivat sidottuja
    jo ennen.
- **Rajaus:**
  - Kelluvat maat ovat pääosin Keski- ja Itä-Euroopan nousevia talouksia, joiden hintakehitys
    eroaa myös muista syistä (kiinniotto).
  - Ryhmät ovat pieniä (seitsemän kelluvaa).
  - Tulos kertoo kurssijärjestelmän ja hintojen yhteydestä, ei syy-yhteydestä.

## H35: tulos

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h35()`).
- **Aineistosääntö karsi:**
  - Iso-Britannian (ei toimialatietoja Eurostatissa).
  - Luxemburgin (2 alaa) ja Maltan (1 ala).
  - Testissä on 16 kiinteän ja 6 kelluvan kurssin maata. Islannilta puuttuu NEER, joten T2:ssa maita
    on 21.
- **T1 Toisto: kumoaa.** Vientialojen suhteellinen hinta 2007 → 2015:
  - Kelluvat mediaani −4,7, kiinteät −0,9 log-%-yks.; ero −3,8 (p = 0,72). Suunta on päinvastainen
    kuin väitteessä.
  - Vuoteen 2019 ero oli −15,4 (kelluvat −19,9, kiinteät −4,4).
- **T2 Annos: ei ratkea.** Valuutan muutos 2007 → 2009 vs. hinta 2007 → 2015: rho = −0,10
  (p = 0,35, 21 maata).
- **T3 Täsmällisyys: tukee.** Vientialojen arvon tuottavuus 2007 → 2015:
  - Kelluvat mediaani +30,4, kiinteät +6,8 log-%-yks.; ero +23,5 (p = 0,002).
  - Ero syntyi volyymituottavuudesta (Puola, Romania, Unkari, Islanti, Tšekki), ei hinnoista. Se
    sopii etukäteen kirjattuun rajaukseen: kelluvan kurssin maat ovat pääosin nousevia talouksia,
    jotka ottivat tuottavuudessa kiinni.
- **Tila:** ristiriitainen (keskitason kumoava ja heikko tukeva).
- **Kuvaileva:**
  - Vertailumaat 2007 → 2015, suhteellinen hinta: Suomi −7,1, Tanska −7,2, Ruotsi +7,2.
  - Arvon tuottavuus: Suomi −12,7, Tanska +10,0, Ruotsi +14,1.
  - Suomen vientialojen arvon tuottavuus heikkeni kolmanneksi eniten 25 maasta; vain Kypros (−16,4)
    ja Kreikka (−16,1) jäivät heikommiksi.
- **Tulkinta:**
  - H34:n jälkikäteinen havainto ei yleistynyt. Kelluvan kurssin maissa vientialojen hinnat eivät
    kehittyneet paremmin kuin kiinteän kurssin maissa, vaan pikemminkin heikommin.
  - Ruotsin vientialojen hintojen nousu on Ruotsin oma piirre eikä kelluvan kurssin yleinen seuraus.
  - Suomi ja Tanska kulkivat samaa hintapolkua, mutta Tanskan vientialojen arvon tuottavuus kasvoi.
    Suomen ongelma oli siis volyymituottavuus eikä kiinteä kurssi sellaisenaan.
  - Tämä palauttaa ketjun H31–H32:n kysymykseen: miksi Suomen vientialojen tuottavuus heikkeni,
    kun samoilla aloilla ja samalla kurssijärjestelmällä Tanskassa näin ei käynyt.

## H36. Suomen ja Tanskan vientialojen ero syntyi alarakenteesta

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H35:lle: vientialojen arvon tuottavuus muuttui
  2007–2015 Suomessa −12,7 ja Tanskassa +10,0 log-%-yks., vaikka hinnat kehittyivät samoin.
- **Väite:** ero johtui siitä, että Suomen vientialat painottuivat aloille, joilla kaikkialla meni
  huonosti (esimerkiksi metallit ja koneet). Samojen alojen sisällä Suomi ei jäänyt Tanskasta.
- **Aineisto:**
  - H35:n 11 vientialaa: A02, C13–C15, C16, C22, C24, C25, C27, C28, C29, C30 ja H51.
  - nama_10_a64: arvonlisä käyvin hinnoin ja volyymina.
  - nama_10_a64_e: työlliset.
  - nama_10_gdp: BKT:n hintaindeksi.
- **Mittarit alalle i, 2007 → loppuvuosi:**
  - v_i = suhteellinen hinta + volyymituottavuus, kuten H33 ja H35.
  - w_i = alan osuus maan näiden alojen työllisistä 2007.
- **Hajotelma:**
  - Ero = Σ w_i,FI · v_i,FI − Σ w_i,DK · v_i,DK.
  - Ero = Σ w_i,FI · (v_i,FI − v_i,DK) [alojen sisäinen] + Σ (w_i,FI − w_i,DK) · v_i,DK
    [rakenne].
  - Mukana ovat alat, joilla on tiedot molemmista maista.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Rakenneosan osuus erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos ero ≥ 0: ei ratkea |
| T2 Toisto | Sama 2007 → 2019 | Kuten T1 |

## H36b. Suomen ja Tanskan vientialojen ero syntyi samojen alojen sisällä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys H36:lle.
- **Aineisto ja hajotelma:** kuten H36; osuus = alojen sisäinen osa / ero.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Alojen sisäisen osan osuus erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |
| T2 Toisto | Kuinka monella alalla v_i,FI < v_i,DK 2007 → 2015 (merkkitesti) | Tukee: vähintään 9 alalla 11:stä (yksisuuntainen binomi-p < 0,05). Kumoaa: enintään 5. Muuten: ei ratkea. Jos aloja on alle 11, raja skaalataan binomi-p:llä |

## H36c. Tanska sopeutui vähentämällä työvoimaa, Suomi pitämällä sen

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Väite:** volyymituottavuuden ero samoilla aloilla johtui pääosin työllisyyden erilaisesta
  sopeutumisesta (Tanskassa työpaikat vähenivät enemmän), ei tuotannon määrästä.
- **Hajotelma:**
  - Volyymituottavuuden ero alalla i: (Δln Y_FI − Δln Y_DK) − (Δln L_FI − Δln L_DK).
  - Työllisyysosa = −(Δln L_FI − Δln L_DK).
  - Painoina Suomen työllisosuudet 2007.
  - Osuus = työllisyysosan painotettu summa / volyymituottavuuden eron painotettu summa.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Työllisyysosan osuus volyymituottavuuden erosta 2007 → 2015 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos volyymituottavuuden ero ≥ 0: ei ratkea |

- **Kuvaileva:**
  - Alakohtainen taulukko molemmista maista: suhteellinen hinta, volyymituottavuus, tuotos,
    työlliset ja työllisosuus.
  - Tunnit työllistä kohden, jos tiedot ovat saatavilla (nama_10_a64_e, THS_HW).
- **Rajaus:**
  - Tanskan vientialat ovat pieniä. Muutama yritys voi heiluttaa alan lukuja.
  - Hajotelma ei kerro, miksi työllisyys tai tuotanto sopeutui eri tavoin.

## H36, H36b ja H36c: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h36()`). Kaikki 11 alaa olivat saatavilla
  molemmista maista.
- **H36 T1 ja T2: kumoaa.** Vientialojen arvon tuottavuuden ero Suomi − Tanska:
  - 2007 → 2015: −22,7 log-%-yks.; rakenne −2,6 (11 %) ja alojen sisäinen −20,1 (89 %).
  - 2007 → 2019: −33,7; rakenne −4,0 (12 %) ja alojen sisäinen −29,7 (88 %).
  - **Tila:** kumottu.
- **H36b T1: tukee** (89 %). **T2: tukee.** Suomi jäi Tanskasta 10 alalla 11:stä (binomi-p =
  0,006); ainoa poikkeus oli metsätalous (A02).
  - **Tila:** ehdokas (molemmat asetelmat heikko tai keskitasoinen).
- **H36c T1: tukee.** Volyymituottavuuden ero Suomen painoilla 2007 → 2015 oli −17,7 log-%-yks.
  - Siitä työllisyyden erilainen sopeutuminen −13,3 (75 %) ja tuotannon määrä −4,4.
  - **Tila:** ehdokas.
- **Kuvaileva** (Suomen painoilla, 11 alaa, 2007 → 2015):
  - Tuotos: Suomi −24,6, Tanska −20,2 log-%.
  - Työlliset: Suomi −17,4, Tanska −30,7.
  - Tunnit työllistä kohden: Suomi −4,2, Tanska +2,0.
  - Suurimmat alat:
    - Koneet (C28): tuotos Suomi −16, Tanska −19; työlliset −10 ja −31.
    - Metallituotteet (C25): tuotos −39 ja −16; työlliset −16 ja −23.
- **Tulkinta:**
  - Ero ei johtunut alarakenteesta. Samoilla aloilla Suomen vientialojen arvon tuottavuus jäi
    Tanskasta lähes kaikkialla.
  - Tuotanto supistui molemmissa maissa suunnilleen yhtä paljon. Tanskassa työllisiä väheni
    selvästi enemmän, ja tunnit työllistä kohden pysyivät ennallaan.
  - Suomessa työllisiä väheni vähemmän ja työtunnit työllistä kohden vähenivät. Se sopii
    lomautuksiin ja työvoiman pitämiseen, mutta sitä ei testattu suoraan.
  - Suomen vientialojen tuottavuuden lasku oli siis pääosin sopeutumisen tapa: sama
    tuotannon pudotus jaettiin useammalle työlliselle.
  - Tämä ei kerro, kumpi tapa oli parempi työntekijöille tai taloudelle. Työllisyyden
    säilyttäminen on myös hyöty, eikä kumpaakaan arvioida tässä.

## H37. Suomen teollisuus piti työvoimansa lomautusten avulla

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H36c:lle: Suomen vientialoilla tunnit työllistä
  kohden vähenivät ja työllisiä väheni vähemmän kuin Tanskassa.
- **Aineistorajoite:** institutionaalisia vertailutietoja (OECD:n irtisanomissuojaindeksi,
  Eurostatin LMP-menot lyhennetystä työajasta) ei saatu tästä ympäristöstä. Siksi testataan
  mekanismia Suomen aineistolla (H37) ja eron pysyvyyttä (H37b).
- **Väite:** teollisuuden työtuntien vaihtelu työllistä kohden kulki lomautusten kautta.
- **Aineisto:**
  - StatFin 12tj: lomautetut ja lyhennetyllä työviikolla olevat työnhakijat kuukauden lopussa
    ammattiryhmittäin, koko maa.
  - Teollisuuden ammattiryhmät: AML 2010 -koodit, jotka alkavat 72, 73, 74, 75, 81 tai 82
    (rakennus 71 ja kuljetus 83 eivät ole mukana).
  - Kokoaikaisvastine = lomautetut + 0,5 × lyhennetyllä työviikolla olevat; vuosikeskiarvo
    kuukausista.
  - nama_10_a64_e: teollisuuden (C) työlliset ja tehdyt tunnit.
- **Mittarit vuosittain 2009–2019:**
  - Lomautusaste = kokoaikaisvastine / teollisuuden työlliset.
  - Tunnit työllistä kohden = tunnit / työlliset.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Ajoitus | Spearman, lomautusaste vs. tunnit työllistä kohden, 11 vuotta, yksisuuntainen permutaatio-p | Tukee: rho < 0 ja p < 0,05. Kumoaa: rho ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:** lomautusasteen ja tuntien vuosisarjat; kokoaikaisvastineen osuus työtuntien
  vähenemästä 2008 → 2009 ei ole laskettavissa, koska sarja alkaa 2009.

## H37b. Ero oli pysyvä piirre eikä vain kriisin aikainen

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Väite:** jos ero syntyi instituutioista (irtisanomisen ja lomauttamisen säännöt,
  työttömyysturva), se näkyy myös tavallisina vuosina. Jos se syntyi yritysten odotuksista
  finanssikriisissä, se rajoittuu kriisivuosiin.
- **Aineisto:** nama_10_a64 ja nama_10_a64_e, teollisuus (C): arvonlisän volyymi (CLV15_MNAC),
  työlliset (EMP_DC) ja tunnit (THS_HW); Suomi, Tanska ja Ruotsi, vuosimuutokset 2001–2019.
- **Menetelmä:**
  - PNS maittain: Δln työlliset_t = a + β · Δln tuotos_t, ja Δln tunnit työllistä kohden_t =
    c + γ · Δln tuotos_t.
  - Sama ilman vuosia 2009 ja 2010 (tavalliset vuodet).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Työllisyyden jousto ilman vuosia 2009–2010 | Tukee: β_Tanska > β_Suomi ja β_Ruotsi > β_Suomi. Kumoaa: β_Tanska ≤ β_Suomi. Muuten: ei ratkea |
| T2 Toisto | Tuntien jousto ilman vuosia 2009–2010 | Tukee: γ_Suomi > γ_Tanska ja γ_Suomi > γ_Ruotsi. Kumoaa: γ_Suomi ≤ γ_Tanska. Muuten: ei ratkea |

- **Kuvaileva:**
  - Joustot kaikilta vuosilta 2001–2019 keskivirheineen.
  - Ruotsi otti lyhennetyn työajan tuen käyttöön vasta 2014. Tämä on taustatieto, jota ei ole
    testattu.
- **Rajaus:**
  - Joustot eivät kerro, mikä instituutio eron aiheutti.
  - 17–19 vuosihavaintoa antavat epätarkkoja estimaatteja, joten eroja luetaan suuntina.

## H37 ja H37b: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h37()`).
- **H37 T1 Ajoitus: kumoaa.** rho = +0,08 (p = 0,61, 11 vuotta).
  - Teollisuuden ammattiryhmien lomautusaste (kokoaikaisvastine / teollisuuden työlliset):
    3,1 % (2009), 1,3 % (2011–2012), 2,6 % (2015) ja 1,0–1,1 % (2018–2019).
  - Kokoaikaisvastine: 12 100 (2009), 4 600 (2011), 8 800 (2015) ja 3 800 (2019).
  - Tunnit työllistä kohden: 1 552 (2009), 1 587 (2011), 1 544 (2015) ja 1 542 (2019).
  - **Tila:** oletus (yksi heikko kumoava).
  - Kuvaileva: vuosina 2009–2011 tunnit nousivat lomautusten vähentyessä, mikä sopii
    mekanismiin. Sen jälkeen tunnit pysyivät matalina, vaikka lomautukset vähenivät 2016–2019.
    Tuntien pitkä lasku ei siis seurannut lomautuksia vuosi vuodelta.
- **H37b T1 Täsmällisyys: tukee.** Teollisuuden työllisyyden jousto tuotokseen tavallisina vuosina
  (2001–2019 ilman 2009–2010, 17 vuotta):
  - Suomi 0,01 (keskivirhe 0,08), Tanska 0,28 (0,14), Ruotsi 0,03 (0,13).
  - Kaikki vuodet: Suomi 0,20, Tanska 0,59, Ruotsi 0,17.
- **H37b T2 Toisto: kumoaa.** Tuntien jousto tavallisina vuosina: Suomi 0,05, Tanska 0,17,
  Ruotsi 0,07.
- **Tila:** ristiriitainen (heikko tuki ja keskitason kumoava).
- **Tulkinta:**
  - Tanskan teollisuuden työpanos reagoi tuotannon muutoksiin enemmän kuin Suomen myös tavallisina
    vuosina, sekä työllisinä että tunteina.
  - Suomi ei siis korvannut työllisyyden joustoa tuntien joustolla. Suomen teollisuuden työpanos
    yksinkertaisesti reagoi tuotantoon vähän.
  - Ruotsi oli tavallisina vuosina lähellä Suomea. Ero Tanskaan on Tanskan piirre, joka sopii
    joustoturvaan (helppo irtisanoa, kattava työttömyysturva). Instituutiota ei kuitenkaan
    testattu.
  - Lomautukset selittävät tuntien vaihtelun kriisin alussa, mutta eivät tuntien pitkää laskua.
  - Estimaatit ovat epätarkkoja (keskivirheet 0,08–0,14), joten erot ovat suuntia.

## H38. Teollisuuden työtunnit vähenivät, koska osa-aikatyö yleistyi

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H37:lle: Suomen teollisuuden tunnit työllistä
  kohden laskivat 1 587:stä (2011) 1 542:een (2019), eikä lasku seurannut lomautuksia.
- **Aineisto** (teollisuus C, Suomi):
  - nama_10_a64_e: tehdyt tunnit (THS_HW) ja työlliset (THS_PER), EMP_DC.
  - Eurostat LFS:
    - lfsa_ewhan2: todelliset viikkotunnit niillä, jotka olivat töissä viitekaudella.
    - lfsa_ewhun2: tavanomaiset viikkotunnit.
    - Molemmista kaikki työlliset (EMP), kokoaikaiset (FT) ja osa-aikaiset (PT), ikä 15+,
      molemmat sukupuolet.
  - lfsq_epgan2: osa-aikaisten osuus (PT / TOTAL), neljännesvuosien keskiarvo, ikä 15+.
- **Hajotelma**, muutos alkuvuodesta loppuvuoteen:
  - Δln(vuositunnit / työllinen) = Δln W + Δln A.
    - A = todelliset viikkotunnit töissä olleilla.
    - W = vuositunnit / A, eli työssä vietetyt viikot. W:n lasku tarkoittaa enemmän kokonaisia
      poissaoloviikkoja: lomat, sairaudet, kokoaikaiset lomautukset ja perhevapaat.
  - A = (1 − s)·A_FT + s·A_PT. ΔA jaetaan osiin:
    - osa-aikaistuminen: Δs·(A_PT,0 − A_FT,0)
    - kokoaikaisten tavanomaiset tunnit: (1 − s_0)·ΔU_FT
    - kokoaikaisten osaviikon poissaolot ja ylityöt: (1 − s_0)·Δ(A_FT − U_FT)
    - jäännös: osa-aikaisten tunnit ja yhteisvaikutus.
  - Osat muunnetaan log-asteikolle kertomalla osuudella ΔA:sta ja Δln A:lla.
- **Osuudet:** osan osuus Δln(vuositunnit / työllinen):sta.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Osa-aikaistumisen osuus 2011 → 2019 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos tunnit eivät laskeneet: ei ratkea |
| T2 Toisto | Sama 2008 → 2015 | Kuten T1 |

## H38b. Teollisuuden työtunnit vähenivät, koska kokonaisia poissaoloviikkoja tuli lisää

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys: lomat, sairauspoissaolot,
  kokoaikaiset lomautukset ja perhevapaat.
- **Aineisto ja hajotelma:** kuten H38; osa = Δln W.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Poissaoloviikkojen osuus 2011 → 2019 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |
| T2 Toisto | Sama 2008 → 2015 | Kuten T1 |

## H38c. Teollisuuden työtunnit vähenivät, koska kokoaikaisten sopimuksen mukainen työaika lyheni

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys.
- **Aineisto ja hajotelma:** kuten H38; osa = kokoaikaisten tavanomaiset tunnit.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kokoaikaisten tavanomaisten tuntien osuus 2011 → 2019 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |
| T2 Toisto | Sama 2008 → 2015 | Kuten T1 |

- **Kuvaileva:**
  - Sama hajotelma Tanskalle ja Ruotsille.
  - Osaviikon poissaolojen ja ylitöiden osa sekä jäännös.
- **Rajaus:**
  - Kansantalouden tilinpidon tunnit perustuvat Suomessa osin samaan työvoimatutkimukseen, joten
    W on johdettu suure eikä itsenäinen mittaus.
  - Hajotelma kertoo, missä muodossa tunnit vähenivät, ei miksi.

## H38, H38b ja H38c: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h38()`).
- **Suomen teollisuuden vuositunnit työllistä kohden:** 1 587 → 1 542 (2011 → 2019, −2,9 log-%) ja
  1 603 → 1 544 (2008 → 2015, −3,8 log-%).
- **Osat 2011 → 2019** (log-%-yks.; suluissa osuus):
  - poissaoloviikot −1,81 (63 %)
  - osa-aikaistuminen −0,33 (12 %)
  - kokoaikaisten sopimustunnit −0,25 (9 %)
  - osaviikon poissaolot ja ylityöt 0,00
  - jäännös −0,47.
- **Osat 2008 → 2015:**
  - poissaoloviikot −1,91 (51 %)
  - osa-aikaistuminen −0,47 (13 %)
  - sopimustunnit −0,25 (7 %)
  - osaviikon poissaolot ja ylityöt −1,00
  - jäännös −0,12.
- **Lähtöarvot:**
  - Työssä vietetyt viikot (vuositunnit / todelliset viikkotunnit): 41,8 → 41,0 (2011 → 2019).
  - Osa-aikaisten osuus: 5,4 → 6,1 %.
  - Kokoaikaisten tavanomaiset viikkotunnit: 40,4 → 40,3.
- **Tulokset ja tilat:**
  - H38 T1 ja T2: kumoaa. Tila: kumottu.
  - H38b T1 ja T2: tukee. Tila: ehdokas.
  - H38c T1 ja T2: kumoaa. Tila: kumottu.
- **Kuvaileva:**
  - Tanska 2011 → 2019: tunnit −4,0 log-%, pääosin osaviikon poissaoloista ja ylitöiden
    vähenemisestä (−3,19). Kokoaikaisten todelliset viikkotunnit laskivat 39,3:sta 37,7:ään.
    Työssä vietetyt viikot lisääntyivät (+0,64).
  - Ruotsi 2011 → 2019: tunnit −4,0 log-%; poissaoloviikot −2,38, osaviikon osat −1,71.
  - Maiden viikkomäärät eivät ole vertailukelpoisia tasoina (Ruotsi noin 48 ja Suomi noin 41
    viikkoa), koska tuntien laskentatapa eroaa. Muutokset ovat vertailukelpoisempia.
- **Tulkinta:**
  - Suomen teollisuuden tunnit vähenivät pääosin siksi, että kokonaisia poissaoloviikkoja tuli
    lisää: noin 0,8 työviikkoa vähemmän vuodessa työllistä kohden 2011–2019.
  - Osa-aikatyö ja sopimuksen mukainen työaika selittävät vähän.
  - Aineisto ei kerro, mitä poissaolot olivat: lomia, sairauspoissaoloja, perhevapaita vai
    kokoaikaisia lomautuksia.
    - H37:n mukaan lomautukset vähenivät 2016–2019, joten ne eivät todennäköisesti selitä koko
      kehitystä.
    - Ikääntyvä työvoima kerryttää työehtosopimusten mukaan pidempiä lomia ja sairastaa
      enemmän, mutta tätä ei testattu.
  - Euroopan työvoimatutkimuksen viikkotunnit on julkaistu 0,1 tunnin tarkkuudella, joten pienet
    osat ovat epätarkkoja.

## H39. Poissaoloviikot lisääntyivät, koska lomat pitenivät

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H38b:lle: Suomen teollisuuden tunnit
  vähenivät 2011–2019 pääosin kokonaisten poissaoloviikkojen vuoksi.
- **Aineistorajoite:** poissaolon syy on saatavilla vain kaikille työllisille, ei toimialoittain.
  Testi koskee siksi koko taloutta. Tulos kertoo, mitä poissaolot yleisesti olivat, ei
  välttämättä teollisuudessa.
- **Aineisto:**
  - Eurostat lfsi_abs_q_h: koko viitekauden viikon poissa olleet työlliset syyn mukaan
    (TOTAL, LAYOFF, HOL, ILL_DIS_OWN, OTH), 20–64-vuotiaat, kausitasoittamaton, tuhansia,
    2006–2020.
  - Työlliset: lfsq_egan (20–64, TOTAL).
- **Mittari:** poissaoloaste = poissa olleet / työlliset, neljännesvuosien keskiarvo vuosittain;
  syittäin.
- **Hajotelma:** Δ poissaoloaste = Σ syiden Δ. Syyn osuus = syyn Δ / kokonais-Δ.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Lomien (HOL) osuus poissaoloasteen kasvusta 2011 → 2019 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos poissaoloaste ei kasvanut: ei ratkea |
| T2 Toisto | Sama 2008 → 2015 | Kuten T1 |

## H39b. Poissaoloviikot lisääntyivät, koska sairauspoissaolot lisääntyivät

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys (esimerkiksi ikääntyminen).
- **Aineisto ja hajotelma:** kuten H39; syy = ILL_DIS_OWN.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Sairauden osuus 2011 → 2019 | Kuten H39 |
| T2 Toisto | Sama 2008 → 2015 | Kuten H39 |

## H39c. Poissaoloviikot lisääntyivät, koska kokoaikaiset lomautukset lisääntyivät

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys.
- **Aineisto ja hajotelma:** kuten H39; syy = LAYOFF.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Lomautusten osuus 2011 → 2019 | Kuten H39 |
| T2 Toisto | Sama 2008 → 2015 | Kuten H39 |

- **Kuvaileva:**
  - Muut syyt (OTH, johon kuuluvat muun muassa perhevapaat ja koulutus).
  - Vuosisarjat 2006–2020.
  - Tanska ja Ruotsi samalla hajotelmalla.
- **Rajaus:**
  - Koko talous eikä teollisuus.
  - Mittari laskee vain koko viikon poissaolot.
  - Kausitasoittamattomien neljännesten keskiarvo tasoittaa lomakauden.

## H39, H39b ja H39c: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h39()`).
- **Lähtöehto ei täyttynyt.** Koko viikon poissa olleiden osuus kaikista 20–64-vuotiaista
  työllisistä ei kasvanut vaan laski:
  - 14,82 → 13,59 % (2011 → 2019).
  - 14,55 → 13,97 % (2008 → 2015).
- **Kaikki kuusi testiä: ei ratkea** (kirjauksen mukaan, kun poissaoloaste ei kasvanut).
  **Tilat:** oletus.
- **Syiden muutokset Suomessa 2011 → 2019** (%-yks.): lomat −0,70, sairaus −0,42,
  lomautukset +0,08 ja muut −0,20.
- **2008 → 2015:** lomat +0,27, sairaus −0,67, lomautukset +0,13 ja muut −0,30.
- **Vertailu 2011 → 2019:** Tanska −1,66 (lomat −1,11) ja Ruotsi +0,85 (lomat +0,45).
- **Jälkikäteinen kuvaileva tarkistus, ei testi:** H38:n johdettu viikkomittari (kansantalouden
  tilinpidon vuositunnit / työvoimatutkimuksen todelliset viikkotunnit) Suomessa:
  - Koko talous: 45,1 (2008), 44,9 (2011), 45,0 (2015) ja 44,9 (2019) eli vakaa.
  - Teollisuus: 41,7, 41,8, 41,0 ja 41,0 eli lasku.
- **Tulkinta:**
  - Koko taloudessa kokonaisia poissaoloviikkoja ei tullut lisää, vaan niitä tuli vähemmän: lomia
    ja sairauspoissaoloja oli vähemmän.
  - H38b:n havaitsema työssä vietettyjen viikkojen väheneminen rajoittuu teollisuuteen. Sen syy ei
    selviä koko talouden poissaolotilastosta.
  - Mahdollisia selityksiä:
    - teollisuuden omat poissaolot, kuten lomautukset, joita lfsi_abs_q_h ei erittele toimialoittain
    - kansantalouden tilinpidon teollisuuden tuntien laskentatavan muutos.
  - H38b:n tulkinta poissaoloviikkoina on siksi epävarma. Se on kirjattu H38:n rajaukseen johdettuna
    suureena.

## H40. Teollisuuden tuntien lasku 2011–2019 on kansantalouden tilinpidon laskentatavan tulos

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H38b:lle ja H39:lle: johdettu viikkomittari laski
  teollisuudessa mutta ei koko taloudessa, eikä koko talouden poissaolotilasto selittänyt laskua.
- **Väite:** teollisuuden vuositunnit työllistä kohden laskivat kansantalouden tilinpidossa
  (Eurostat nama_10_a64_e, joka vastaa Tilastokeskuksen tilinpitoa) enemmän kuin Tilastokeskuksen
  työvoimatutkimuksessa. Ero johtuu laskentatavasta eikä työajasta.
- **Aineisto:**
  - Kansantalouden tilinpito: nama_10_a64_e, C ja TOTAL, EMP_DC, THS_HW / THS_PER.
  - Työvoimatutkimus: StatFin 13at, tehty vuosityöaika työllistä kohti (vuosityoaika_tyol),
    toimiala C ja Yhteensä, kaikki sektorit. Mittari sisältää poissaolot ja on tilinpidosta
    riippumaton vertailukohta.
- **Mittari:** Δln(tunnit työllistä kohden) 2011 → 2019 kummastakin lähteestä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Teollisuus: työvoimatutkimuksen muutos suhteessa tilinpidon muutokseen | Tukee: työvoimatutkimuksen muutos on alle puolet tilinpidon muutoksesta (tai eri suuntaan). Kumoaa: vähintään 75 %. Muuten: ei ratkea |
| T2 Täsmällisyys | Koko talous: lähteiden ero, kontrolli | Tukee: lähteiden muutokset eroavat alle 1 %-yks., eli ero rajoittuu teollisuuteen. Kumoaa: ero on vähintään yhtä suuri kuin teollisuudessa. Muuten: ei ratkea |

- **Kuvaileva:**
  - Molempien lähteiden vuosisarjat 2009–2024.
  - Tilastokeskuksen julkiset menetelmäkuvaukset ja revisiotiedotteet tuntien laskennasta. Ne
    haetaan ja raportoidaan lähteineen, mutta niitä ei pisteytetä testiksi.
- **Rajaus:**
  - Tilinpidon tunnit perustuvat Suomessa pääosin työvoimatutkimukseen, mutta niitä oikaistaan
    muilla lähteillä.
  - Ero voi johtua myös otantavaihtelusta, koska teollisuus on työvoimatutkimuksessa pienempi
    joukko kuin koko talous.

## H40: tulos

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h40()`).
- **T1 Teollisuus: tukee.** Vuositunnit työllistä kohden 2011 → 2019:
  - Kansantalouden tilinpito: 1 587 → 1 542 (−2,9 log-%).
  - Työvoimatutkimus (StatFin 13at): 1 701 → 1 734 (+1,9 log-%).
  - Lähteet liikkuivat eri suuntiin (suhde −0,67). Tasoero oli 114–218 tuntia vuodessa (2011–2019).
- **T2 Koko talous, kontrolli: ei ratkea.**
  - Tilinpito: 1 630 → 1 586 (−2,8 log-%).
  - Työvoimatutkimus: 1 635 → 1 624 (−0,7 log-%).
  - Lähteiden ero 2,1 %-yks. (teollisuudessa 4,8). Lähteet eroavat myös koko taloudessa, mutta
    vähemmän, ja niiden tasot ovat lähellä toisiaan.
- **Tila:** ehdokas.
- **Kuvaileva, asiakirjat:**
  - Tilastokeskuksen menetelmäkuvauksia ei voitu lukea tästä ympäristöstä, koska stat.fi ei ole
    sallittu osoite.
  - Hakukoneen tiivistelmän mukaan tilinpidon työtuntien keskeinen lähde on työvoimatutkimus.
    Teollisuuden tunnit ja työlliset tulevat kuitenkin teollisuuden rakennetilastosta
    (yrityskysely), ja kaikilla toimialoilla huomioidaan palkkasumman ja ansiotason kehitys.
  - Tätä ei ole tarkistettu alkuperäisestä asiakirjasta (Suomen kansantalouden tilinpito,
    menetelmäkuvaus 2022). Se on siksi ehdokasselitys eroille, ei todettu tosiasia.
- **Tulkinta:**
  - Teollisuuden tuntien lasku 2011–2019 näkyy vain kansantalouden tilinpidossa.
    Työvoimatutkimuksessa teollisuuden työlliset tekivät vuonna 2019 enemmän tunteja kuin 2011.
  - Ero on suurempi kuin koko taloudessa. Se sopii siihen, että teollisuuden tilinpitotunnit
    lasketaan eri lähteestä, mutta tämä on vahvistettava menetelmäkuvauksesta.

## Huomautus H36c:hen, H37:ään ja H38–H38c:hen (29.11.2026, H40:n perusteella)

- Nämä käyttivät teollisuuden tunteja kansantalouden tilinpidosta (nama_10_a64_e):
  - H36c:n kuvaileva osa: tunnit työllistä kohden, Suomi −4,2 ja Tanska +2,0.
  - H37: tunnit työllistä kohden vs. lomautukset.
  - H38–H38c: hajotelma.
- H40:n mukaan Suomen teollisuuden tuntien lasku 2011–2019 ei näy työvoimatutkimuksessa. Kirjatut
  testitulokset ja tilat säilyvät, koska ne laskettiin kirjatulla aineistolla. Niiden tulkinta
  muuttuu:
  - **H38b:** "kokonaisia poissaoloviikkoja tuli lisää" on todennäköisemmin tilinpidon ja
    työvoimatutkimuksen erilaisten lähteiden ero kuin todellinen muutos poissaoloissa. Tätä tukee
    myös H39: koko talouden poissaolot vähenivät.
  - **H37:** tunnit, joiden pitkää laskua lomautukset eivät selittäneet, eivät välttämättä
    laskeneet lainkaan.
  - **H36c:** päätulos (työllisten erilainen sopeutuminen, 75 %) perustuu työllisiin eikä tunteihin,
    joten se ei muutu. Vain kuvaileva tuntiero on epävarma.
  - **H30, H31 ja H32:** tuottavuus laskettiin työllistä kohden eikä tuntia kohden, joten niihin
    tämä ei vaikuta. H30:n kuvaileva huomio lyhentyneistä työtunneista (−3,2 %) perustuu
    tilinpitoon ja on epävarma.

## H41. Suomen teollisuuden työtunnit vähenivät Tanskaa enemmän myös työvoimatutkimuksessa

- **Kirjattu:** 29.11.2026, ennen laskentaa. H36c:n kuvaileva osa toistetaan työvoimatutkimuksen
  tunneilla, koska H40:n mukaan tilinpidon teollisuuden tunnit eivät vastaa työvoimatutkimusta.
  - H36c:n kuvailevan osan luvut (tilinpito, 11 vientialaa, 2007 → 2015): tunnit työllistä kohden
    Suomi −4,2 % ja Tanska +2,0 %.
- **Väite:** Suomen teollisuuden työllisten tunnit vähenivät 2007–2015 Tanskaa enemmän myös
  työvoimatutkimuksessa.
- **Aineistorajoite:** Eurostatin työvoimatutkimuksen tuntitaulut ovat vertailukelpoisina molemmista
  maista vain toimialaluokan tasolla. Siksi vertailu koskee koko teollisuutta (C) eikä 11 vientialaa.
- **Aineisto:** Eurostat lfsa_ewhan2 (todelliset viikkotunnit töissä olleilla) ja lfsa_ewhun2
  (tavanomaiset viikkotunnit). Kaikki työlliset (EMP), kaikki työaikamuodot (TOTAL), ikä 15+,
  molemmat sukupuolet, teollisuus C.
- **Mittari:** Δln viikkotunnit 2007 → 2015, Suomi − Tanska.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Todelliset viikkotunnit | Tukee: ero < −1 log-%-yks. Kumoaa: ero ≥ 0. Muuten: ei ratkea |
| T2 Toisto | Tavanomaiset viikkotunnit | Kuten T1 |

- **Kuvaileva:**
  - Sama vuosille 2007 → 2019.
  - Suomen työvoimatutkimuksen vuositunnit teollisuudessa (StatFin 13at, 2009 → 2015).
  - Tilinpidon teollisuuden (C) tunnit työllistä kohden molemmissa maissa samalle jaksolle.
- **Rajaus:**
  - Viikkotunnit eivät sisällä kokonaisia poissaoloviikkoja. Tanskan vuositunteja työvoimatutkimuksesta
    ei ole tässä saatavilla.
  - Eurostatin viikkotunnit on julkaistu 0,1 tunnin tarkkuudella.

## H41: tulos

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h41()`).
- **Poikkeama kirjauksesta:** Eurostatin työvoimatutkimuksen toimialoittaiset tunnit (NACE Rev. 2)
  alkavat vasta 2008. Vertailu tehtiin siksi vuosille 2008 → 2015 eikä 2007 → 2015. Tilinpidon
  vertailuluvut lasketaan samalle jaksolle.
- **T1 Täsmällisyys, todelliset viikkotunnit: tukee.**
  - Suomi 38,4 → 37,7 (−1,8 log-%), Tanska 36,6 → 36,9 (+0,8); ero −2,7 log-%-yks.
- **T2 Toisto, tavanomaiset viikkotunnit: ei ratkea.**
  - Suomi 39,4 → 39,1 (−0,8), Tanska 36,1 → 36,1 (0,0); ero −0,8.
- **Tila:** ehdokas.
- **Kuvaileva:**
  - Tilinpito, teollisuus (C), 2008 → 2015: Suomi −3,7 ja Tanska +3,0 log-% (ero −6,7).
    Vuosille 2007 → 2015: −5,1 ja +2,3.
  - Vuoteen 2019 työvoimatutkimuksen ero oli +0,1 sekä todellisissa että tavanomaisissa tunneissa.
    Molemmat maat olivat 2019 lähes samassa suhteessa vuoteen 2008.
  - Suomen työvoimatutkimuksen vuositunnit (13at) 2009 → 2015: +6,2 log-%. Vuosi 2009 oli kuitenkin
    kriisin pohja eikä vertailukelpoinen lähtökohta.
- **Tulkinta:**
  - Työvoimatutkimus vahvistaa H36c:n kuvailevan havainnon suunnan kriisijaksolla: Suomen
    teollisuuden työllisten viikkotunnit vähenivät 2008–2015 Tanskaan verrattuna.
  - Ero on kuitenkin noin 40 % tilinpidon erosta, ja se hävisi vuoteen 2019 mennessä.
  - Suomessa todelliset tunnit laskivat tavanomaisia enemmän (todellisten ja tavanomaisten erotus
    kasvoi 1,0:sta 1,4 tuntiin). Se sopii lyhennettyyn työviikkoon ja osittaisiin lomautuksiin, mutta
    sitä ei testattu.
  - H36c:n päätulos ei muutu, koska se perustuu työllisten määrään.
  - Kokonaisuutena: tuotannon supistuessa Suomen teollisuus piti työllisiä ja lyhensi hieman heidän
    viikkotuntejaan. Tanska vähensi työllisiä. Tuntien pitkää, vuoteen 2019 jatkunutta laskua
    työvoimatutkimus ei vahvista.

## H42. Tuottavuuden kasvu ei enää välity palkkoihin kuten ennen

- **Kirjattu:** 29.11.2026, ennen laskentaa. Uusi teema "Kasvun harha": tekstiaihion väitteiden
  testaus.
- **Väite:** Suomessa tuottavuuden ja reaalipalkkojen ero on kasvanut vuoden 2000 jälkeen
  nopeammin kuin sitä ennen, ja palkkojen osuus taloudesta on laskenut.
- **Aineisto:**
  - nama_10_gdp: D1 (CP_MNAC), B1GQ (CLV15_MNAC ja CP_MNAC), BKT:n hintaindeksi (B1GQ, PD15_NAC)
    ja kulutuksen hintaindeksi (P31_S14, PD15_NAC).
  - nama_10_pe: EMP_DC ja SAL_DC.
  - Suomi 1980–2024; Ruotsi ja Tanska 2000–2024.
- **Mittarit:**
  - Tuottavuus P = BKT:n volyymi / työlliset.
  - Reaalipalkka W = D1 / palkansaajat / kulutuksen hintaindeksi.
  - Ero g = ln P − ln W.
  - Oikaistu palkkaosuus = D1 / BKT (käyvin hinnoin) × työlliset / palkansaajat.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Suomi: g:n keskimääräinen vuosimuutos 2000–2024 miinus 1980–2000 | Tukee: > +0,25 %-yks. vuodessa. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Suomi: oikaistun palkkaosuuden muutos 2000 → 2024 | Tukee: ≤ −2 %-yks. Kumoaa: ≥ 0. Muuten: ei ratkea |
| T3 Toisto | Ruotsi ja Tanska: g:n keskimääräinen vuosimuutos 2000–2024 | Tukee: > 0 molemmissa. Kumoaa: ≤ 0 molemmissa. Muuten: ei ratkea |

- **Kuvaileva:**
  - g jaettuna H30:n osiin (palkkaosuus, hintakiila ja työllisten rakenne) jaksoittain.
  - Palkkaosuus vuosittain.
  - Jaksot 2000–2007, 2007–2015 ja 2015–2024.

## H42b. BKT:n kasvu välittyy kotitalouksien tuloihin heikommin kuin ennen

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Väite:** kotitalouksien reaalitulot asukasta kohden kasvavat vuoden 2000 jälkeen BKT:ta
  asukasta kohden hitaammin, ja ero on suurempi kuin ennen vuotta 2000.
- **Aineisto:**
  - nasa_10_nf_tr: B6G (S14_S15, saadut, CP_MNAC).
  - nama_10_gdp: kulutuksen hintaindeksi ja BKT:n volyymi.
  - nama_10_pe: väkiluku (POP_NC).
- **Mittari:** d = Δln(kotitalouksien reaalitulot / asukas) − Δln(reaalinen BKT / asukas), vuosittain.
  Kotitalouksien tulot deflatoidaan kulutuksen hintaindeksillä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Suomi: d:n keskiarvo 2000–2024 miinus 1980–2000 | Tukee: < −0,25 %-yks. vuodessa. Kumoaa: ≥ 0. Muuten: ei ratkea |
| T2 Toisto | Ruotsi ja Tanska: d:n keskiarvo 2000–2024 | Tukee: < 0 molemmissa. Kumoaa: ≥ 0 molemmissa. Muuten: ei ratkea |

- **Kuvaileva:** kertymät jaksoittain; Suomen 2007–2015, jolloin BKT supistui.

## H42c. Paperi- ja selluteollisuudessa tuotos työllistä kohden on moninkertaistunut, ja rahoitusala tarvitsee vähemmän työntekijöitä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Aihion väite: "vastaavan kokoluokan sellutehtaat
  työllistivät aikanaan moninkertaisesti enemmän", ja palveluissa automaatio muuttaa sen,
  tarvitaanko työntekijää.
- **Aineisto:** nama_10_a64 (B1G, CLV15_MNAC) ja nama_10_a64_e (EMP_DC), Suomi 1980–2024.
  - Paperi (C17, sisältää sellun).
  - Rahoituspalvelut (K64).
- **Mittari:** arvonlisän volyymi työllistä kohden. Tämä ei ole tonnimäärä; tonnit eivät ole
  avoimessa aineistossa.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | C17: tuotos työllistä kohden 2024 / 1980 | Tukee: ≥ 3. Kumoaa: < 2. Muuten: ei ratkea |
| T2 Toisto | K64: tuotos työllistä kohden 2024 / 1980 ja työlliset 2024 / 1980 | Tukee: suhde ≥ 2 ja työlliset ≤ 0,8. Kumoaa: työlliset ≥ 1,0. Muuten: ei ratkea |

- **Kuvaileva:**
  - Koko talouden tuotos työllistä kohden samalla jaksolla.
  - Työlliset ja tuotos vuosikymmenittäin.
- **Rajaus:**
  - Kansantalouden tilinpidon toimialaluvut 1980-luvulta ovat takautuvasti laskettuja (TOL 2008).
  - Volyymin muutos sisältää myös tuotevalikoiman muutokset.
  - Testit eivät kerro, minne työntekijät siirtyivät.

## H42, H42b ja H42c: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h42()`).
- **H42 T1: kumoaa.** Tuottavuuden ja reaalipalkan ero kasvoi Suomessa keskimäärin +0,67 %-yks.
  vuodessa 1980–2000 ja −0,07 vuodessa 2000–2024. Muutos −0,73; ero ei siis kasvanut vuoden 2000
  jälkeen.
- **H42 T2: kumoaa.** Oikaistu palkkaosuus:
  - 63,1 % (1980), 65,5 % (1991, lamahuippu), 52,9 % (2000) ja 53,8 % (2024).
  - Muutos 2000 → 2024 +0,9 %-yks.
- **H42 T3: kumoaa.** Vuodet 2000–2024: Ruotsi −0,46 ja Tanska −0,25 %-yks. vuodessa. Kummassakaan
  ero ei kasvanut.
- **H42: kumottu.**
- **Jaksot Suomessa** (g:n vuosimuutos, %-yks.):

  | Jakso | g yhteensä | Palkkaosuuden osuus |
  |---|---|---|
  | 1980–2000 | +0,67 | +0,58 |
  | 2000–2007 | +0,34 | +0,15 |
  | 2007–2015 | −0,78 | −0,76 |
  | 2015–2024 | +0,24 | +0,08 |

- **H42b T1: kumoaa.** Kotitalouksien reaalitulojen ja BKT:n (asukasta kohden) kasvuero oli −0,21
  %-yks. vuodessa 1980–2000 ja +0,47 vuodessa 2000–2024.
  - Kertymät 2000 → 2024: kotitaloudet +29,3 ja BKT +17,9 log-%.
  - 1980 → 2000: +41,6 ja +45,9.
  - 2007 → 2015: +4,1 ja −8,3.
- **H42b T2: kumoaa.** Vuodet 2000–2024: Ruotsi +0,79 ja Tanska +0,56 %-yks. vuodessa.
- **H42b: kumottu.**
- **H42c T1: tukee.** Paperi ja sellu (C17) 1980 → 2024:
  - Tuotos työllistä kohden 3,8-kertainen.
  - Tuotos 1,15-kertainen ja työlliset 57 000 → 18 000 (0,31-kertaiset).
  - Huippu oli 2007: tuotos 2,36-kertainen vuoteen 1980 nähden. Sen jälkeen tuotos ja työlliset
    vähenivät molemmat.
  - Koko talous: 1,9-kertainen.
- **H42c T2: tukee.** Rahoituspalvelut (K64): tuotos työllistä kohden 4,0-kertainen ja työlliset
  45 000 → 27 000 (0,60-kertaiset). Suurin pudotus oli 1990–2000 (54 000 → 28 000).
- **H42c: ehdokas.**
- **Tulkinta:**
  - Aihion yleinen väite, että tuottavuuden kasvu ei enää välity palkkoihin ja kotitalouksiin, ei
    pidä Suomessa vuoden 2000 jälkeen, eikä Ruotsissa tai Tanskassa.
  - Irtautuminen tapahtui 1980- ja 1990-luvuilla: palkkaosuus laski noin kymmenen
    prosenttiyksikköä, pääosin laman jälkeen 1993–2000. Sen jälkeen se on pysynyt noin 53 %:ssa.
  - Vuoden 2000 jälkeen kotitalouksien reaalitulot ovat kasvaneet BKT:ta nopeammin kaikissa
    kolmessa maassa. Suomessa ne kasvoivat 2007–2015, vaikka BKT supistui, osin tulonsiirtojen
    ja verotuksen ansiosta (H29c).
  - Yksittäisillä aloilla aihion kuva pitää: paperi- ja selluteollisuus ja rahoitusala tuottavat
    saman tai suuremman tuotoksen murto-osalla työntekijöistä.
  - Koko taloudessa työlliset kuitenkin lisääntyivät (1980–2024 +16 %), joten alojen menetykset
    korvautuivat muualla. Tämä ei kerro, kuka korvaavat työt sai.
  - Kotitalouksien tulot ovat keskiarvoja. Jakaumaa (mediaani, pienituloiset) ei testattu.

## H43. Talouden kasvu kulkee tavalliselle kotitaloudelle heikommin kuin ennen

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H42b:lle, jossa kotitalouksien keskimääräiset
  tulot kasvoivat 2000–2024 BKT:ta nopeammin. Testataan, pätikö sama tavalliselle eli
  mediaanikotitaloudelle.
- **Aineisto:** StatFin 11x3, käytettävissä olevat rahatulot (ml. myyntivoitot, kokonaisaineisto,
  SL1TJKT), kulutusyksikköä kohden. Tunnusluvut: keskiarvo, mediaani (P50), P10, P90, Gini ja
  S80/S20. Vuosittain 1987–2024.
- **Mittari:** m = Δln(mediaani) − Δln(keskiarvo). Testit perustuvat suhteisiin, joten hintojen
  deflatointi ei vaikuta niihin.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | m:n vuosikeskiarvo 2000–2024 miinus 1987–2000 | Tukee: < −0,1 %-yks. vuodessa. Kumoaa: ≥ 0. Muuten: ei ratkea |

## H43b. Pienituloisimpien tulot ovat jääneet tavallisista jälkeen

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Aineisto:** kuten H43.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Δln(P10) − Δln(P50), 2000 → 2024 | Tukee: ≤ −5 log-%-yks. Kumoaa: ≥ 0. Muuten: ei ratkea |
| T2 Toisto | Sama 2007 → 2024 | Kuten T1 |

## H43c. Tuloerot ovat kasvaneet vuoden 2000 jälkeen

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Aineisto:** kuten H43.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Gini 2024 − Gini 2000 | Tukee: ≥ +1 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Toisto | S80/S20 2024 − S80/S20 2000 | Tukee: ≥ +0,2. Kumoaa: ≤ 0. Muuten: ei ratkea |

- **Kuvaileva:**
  - P10:n, mediaanin, keskiarvon ja P90:n kehitys jaksoittain 1987–2000, 2000–2007, 2007–2015 ja
    2015–2024.
  - Reaalisena, jos taulukko ei jo ole kiinteähintainen; deflatoidaan kansantalouden tilinpidon
    kulutuksen hintaindeksillä (P31_S14).
  - Gini vuodesta 1966.
- **Rajaus:**
  - Myyntivoitot heiluttavat ylimpiä tuloja ja Giniä vuodesta toiseen; vertailuvuodet ovat kiinteät.
  - Rahatuloihin ei sisälly julkisten palvelujen arvoa.

## H43, H43b ja H43c: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h43()`).
- **Poikkeamat ja tulkinnat kirjauksesta:**
  - Kokonaisaineiston (SL1TJKT) keskiarvo, mediaani ja kymmenykset alkavat vasta 1995, joten H43:n
    jaksovertailu laskettiin samasta tulokäsitteestä otosaineistosta (SL1). Se päättyy 2023, joten
    jaksot ovat 1987–2000 ja 2000–2023. H43b ja H43c laskettiin kirjatusti kokonaisaineistosta.
  - Taulukko 11x3 on jo kiinteähintainen. Ensimmäinen ajo deflatoi sen kulutuksen hintaindeksillä
    toiseen kertaan, jolloin kaikkien kymmenysten reaalitulot näyttivät laskevan vuosina 2000–2024
    (mediaani −16 %). Kuvailevat reaaliluvut ovat siksi taulukon omia log-muutoksia. Kaksoisdeflatoitu
    luku on näkyvissä datassa vertailuna. Testit perustuvat suhteisiin, joten tämä ei vaikuta niihin.
- **H43 T1: kumoaa.** Mediaanin ja keskiarvon kasvuero:
  - −0,72 %-yks. vuodessa 1987–2000 ja +0,05 vuodessa 2000–2023.
  - Mediaanin suhde keskiarvoon: 0,961 (1987), 0,875 (2000) ja 0,885 (2023).
  - **Tila:** oletus (yksi heikko kumoava).
- **H43b T1: tukee.** P10/P50: 0,574 (2000) → 0,544 (2024), eli −5,4 log-%-yks.
- **H43b T2: kumoaa.** 2007 → 2024: +1,6. P10/P50 oli 0,535 (2007) ja 0,565 (2015).
  - **Tila:** ristiriitainen.
- **H43c T1: kumoaa.** Gini 28,4 (2000) → 28,4 (2024); 20,3 (1987) ja 22,2 (1995).
- **H43c T2: tukee.** S80/S20 4,00 → 4,20 (+0,20, tasan rajalla).
  - **Tila:** ristiriitainen.
- **Kuvaileva, reaalituloja kulutusyksikköä kohden** (log-muutos, %):

  | Jakso | P10 | Mediaani | Keskiarvo | P90 |
  |---|---|---|---|---|
  | 1987–2000 (otos) | +8,6 | +11,0 | +20,4 | +22,2 |
  | 1995–2000 | +1,6 | +11,0 | +17,0 | +18,2 |
  | 2000–2007 | +12,6 | +19,6 | +19,3 | +22,2 |
  | 2007–2015 | +10,5 | +5,1 | +3,4 | +3,5 |
  | 2015–2024 | −0,1 | +3,6 | +4,0 | +4,7 |
  | 2000–2024 | +23,0 | +28,3 | +26,7 | +30,4 |

- **Tulkinta:**
  - Tavallisen kotitalouden asema suhteessa keskiarvoon heikkeni 1987–2000, kun Gini nousi 20:sta
    28:aan. Vuoden 2000 jälkeen mediaanitulo on kasvanut yhtä nopeasti kuin keskitulo, eikä Gini ole
    muuttunut.
  - Aihion huoli tavallisen kotitalouden osuudesta kasvusta koskee siis 1990-lukua, ei 2000-lukua.
  - Pienituloisimpien asema vaihteli politiikan ja suhdanteiden mukaan:
    - 2000–2007 se jäi jälkeen.
    - 2007–2015 se parani: P10 kasvoi mediaania nopeammin. Se sopii siihen, että kriisi osui
      palkkatuloihin enemmän kuin etuuksiin (ei testattu).
    - 2015–2024 pienituloisimman kymmenyksen reaalitulo ei kasvanut lainkaan (−0,1), kun mediaani
      kasvoi 3,6 %. Ajoitus sopii etuuksien jäädytyksiin ja leikkauksiin, mutta sitä ei testattu.

## H44. Pienituloisimpien tulojen pysähtyminen 2015–2024 seurasi perusturvan tasoa

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H43b:lle: pienituloisimman kymmenyksen (P10)
  reaalitulo ei kasvanut vuosina 2015–2024 (−0,1 %), kun mediaani kasvoi 3,6 %.
- **Väite:** pysähtyminen seurasi perusturvaetuuksien tasosta (indeksijäädytykset 2016–2019,
  leikkaukset 2024). Kokonaan perusturvan varassa olevien tulot jäivät 2015–2024 muista enemmän
  jälkeen kuin 2010–2015.
- **Aineisto:** StatFin 15bu: käytettävissä oleva rahatulo kulutusyksikköä kohden, keskiarvo
  (tjt-ekvikturaha_mean).
  - Ryhmät: "Kokonaan perusturvan varassa" ja koko asuntoväestö.
  - Vertailu koko asuntoväestön mediaaniin (tjt-ekvikturaha_med).
  - Kaikki iät, molemmat sukupuolet, kaikki tulolähteet.
- **Hintataso:** taulukot oletetaan kiinteähintaisiksi, kuten 11x3 (H43).
  - Tarkistus: koko asuntoväestön mediaanin muutos 2015 → 2024 15bu:ssa ja 11x3:ssa saa erota
    enintään 1 log-%-yks.
  - Jos ero on suurempi, kuvailevat tasoluvut merkitään epävarmoiksi. Testit perustuvat
    suhteisiin.
- **Mittari:** e = Δln(perusturvan varassa olevien keskitulo) − Δln(koko väestön mediaani).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | e 2015 → 2024 | Tukee: ≤ −5 log-%-yks. Kumoaa: ≥ 0. Muuten: ei ratkea |
| T2 Ajoitus | e:n vuosikeskiarvo 2015–2024 miinus 2010–2015 | Tukee: < −0,3 %-yks. vuodessa. Kumoaa: ≥ 0. Muuten: ei ratkea |

## H44b. Pienituloisimman kymmenyksen tulojen pysähtyminen johtui tulonsiirroista

- **Kirjattu:** 29.11.2026, ennen laskentaa.
- **Väite:** pienituloisimman kymmenyksen käytettävissä olevien tulojen pysähtyminen 2015–2024
  johtui saaduista tulonsiirroista eikä palkka- tai yrittäjätuloista.
- **Aineisto:** StatFin 128c, tulokymmenys I.
  - Asuntokuntaa kohden: tuotannontekijätulot (tuotektu), saadut tulonsiirrot (saatusi),
    maksetut tulonsiirrot (makstu) ja käytettävissä oleva rahatulo (kturaha).
  - Jaetaan kulutusyksiköillä (modoecd_mean).
  - Vertailukymmenys: V.
- **Hajotelma:** erän kontribuutio = Δ(erä / kulutusyksikkö) / (käytettävissä oleva rahatulo /
  kulutusyksikkö, 2015). Maksetut tulonsiirrot miinusmerkkisinä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kymmenys I, 2015 → 2024 | Tukee: tulonsiirtojen kontribuutio ≤ 0 ja pienempi kuin tuotannontekijätulojen. Kumoaa: tulonsiirtojen kontribuutio > 0 ja vähintään yhtä suuri kuin tuotannontekijätulojen. Muuten: ei ratkea |
| T2 Toisto | Ero kymmeneen V: (I:n tulonsiirtokontribuutio − V:n) vs. (I:n tuotannontekijätulokontribuutio − V:n) | Tukee: tulonsiirtojen ero on negatiivisempi. Kumoaa: tuotannontekijätulojen ero on negatiivisempi. Muuten: ei ratkea |

- **Kuvaileva:**
  - Tulonsiirrot lajeittain kymmenyksessä I: työttömyysturva, asumisen tuet, lapsiperheiden
    etuudet, vanhuuden turva ja muu toimeentuloturva.
  - Jakso 2010–2015 vertailuna.
- **Rajaus:**
  - Kymmenykset muodostetaan joka vuosi uudelleen, joten kymmenyksen I kokoonpano muuttuu
    (esimerkiksi opiskelijat, eläkeläiset ja maahanmuuttajat).
  - Väite koskee keskiarvoja eikä yksittäisiä kotitalouksia.
  - Etuuspäätöksiä (jäädytykset ja leikkaukset) ei mitata suoraan. Testi kertoo, mistä tuloerästä
    pysähtyminen syntyi.

## H44 ja H44b: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h44()`).
- **Hintatason tarkistus:** koko asuntoväestön mediaanin muutos 2015 → 2024 oli 15bu:ssa sama kuin
  11x3:ssa (ero 0,0 log-%-yks.). Taulukot ovat siis kiinteähintaisia.
- **H44 T1: tukee.** Käytettävissä oleva rahatulo kulutusyksikköä kohden, 2015 → 2024:
  - Kokonaan perusturvan varassa olevat: 14 633 → 13 799 € (−5,9 log-%).
  - Koko väestön mediaani: 29 445 → 30 523 € (+3,6).
  - Ero −9,5 log-%-yks.
- **H44 T2: tukee.** Ero vuodessa oli +1,70 %-yks. vuosina 2010–2015 ja −1,10 vuosina 2015–2024.
- **H44: ehdokas** (asetelmat heikkoja).
- **Kuvaileva, vuosisarja:**
  - Perusturvan varassa olevien tulot olivat 14 909 € (2019) ja 15 445 € (2020), ja ne laskivat
    vuoteen 2024 mennessä 13 799 euroon.
  - 2015 → 2019: perusturva +1,9 ja mediaani +4,9 log-%.
  - 2020 → 2024: perusturva −11,3 ja mediaani −1,5.
  - Suurin osa jälkeen jäämisestä tapahtui siis 2021–2024, jolloin inflaatio ja vuoden 2024
    leikkaukset osuivat samaan aikaan. Indeksijäädytysten vuodet 2016–2019 näkyvät pienempänä
    erona.
- **H44b T1: tukee.** Kymmenys I, 2015 → 2024, kontribuutiot käytettävissä olevaan rahatuloon
  kulutusyksikköä kohden:
  - tuotannontekijätulot +0,6 %
  - saadut tulonsiirrot −5,9 %
  - maksetut tulonsiirrot +2,3 %
  - yhteensä −3,0 %.
  - Mittari on kymmenyksen keskiarvo, kun H43b:ssä P10 oli kymmenyksen raja (−0,1).
- **H44b T2: tukee.** Ero kymmenykseen V: tulonsiirrot −6,2 ja tuotannontekijätulot −2,8 %-yks.
- **H44b: ehdokas.**
- **Kuvaileva, tulonsiirrot lajeittain kymmenyksessä I, 2015 → 2024:**
  - työttömyysturva −4,4
  - vanhuuden turva −3,1
  - lapsiperheiden etuudet −1,7
  - lesken ja omaisten tuet −1,1
  - asumisen tuet +2,9
  - muu toimeentuloturva +2,4.
  - Vuosina 2010–2015 tulonsiirrot lisäsivät kymmenyksen I tuloja +5,7 %, josta työttömyysturva
    +5,5.
- **Tulkinta:**
  - Pienituloisimpien tulojen pysähtyminen 2015–2024 seurasi tulonsiirroista, ei palkoista.
    Perusturvan varassa olevien reaalitulot laskivat noin 6 %, kun mediaani nousi lähes 4 %.
  - Ajoitus painottuu vuosiin 2021–2024. Inflaatio söi etuuksien ostovoimaa ennen
    indeksitarkistuksia, ja vuoden 2024 leikkaukset tulivat päälle. Näiden osuuksia ei eroteltu.
  - Kymmenyksen I kokoonpano muuttuu. Työttömyysturvan pieneneminen voi osin johtua siitä, että
    työttömiä oli kymmenyksessä vähemmän, eikä vain etuuksien tasosta. Asumistuen ja
    toimeentulotuen kasvu sopii siihen, että viimesijainen tuki paikkasi muiden etuuksien
    heikkenemistä.
  - Testi ei mittaa etuuspäätöksiä suoraan.

## H45. Perusturvan varassa olevien jälkeen jääminen 2020–2024 johtui pääosin inflaatiosta

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H44:lle: kokonaan perusturvan varassa olevien
  reaalitulot laskivat 2020–2024 11,3 log-%.
- **Aineistorajoite:** Kelan etuuksien nimellistasoja ja indeksejä ei saatu, koska Kelan
  palvelimet eivät ole tavoitettavissa tästä ympäristöstä. Osuudet erotetaan vastinlaskelmalla.
- **Aineisto:**
  - StatFin 15bu: kokonaan perusturvan varassa olevien käytettävissä oleva rahatulo kulutusyksikköä
    kohden, keskiarvo, kiinteähintainen.
  - StatFin 11xc: kuluttajahintaindeksi 2015 = 100, vuosikeskiarvo.
- **Menetelmä:**
  - Nimellistulo N_t = reaalitulo_t × KHI_t / KHI_2024. Tilastokeskuksen tulonjakotilaston
    kiinteät hinnat oletetaan muunnetuiksi kuluttajahintaindeksillä.
  - Vastine B_t = täysimääräinen indeksointi vuoden viiveellä:
    B_t = B_{t−1} × KHI_{t−1} / KHI_{t−2}, alkaen jakson alkuvuoden toteutuneesta tasosta.
    Kansaneläkeindeksi tarkistetaan tammikuussa edellisen vuoden hintakehityksen mukaan.
  - Reaalimuutos = [Δln B − Δln KHI] (inflaation ja indeksiviiveen osa) + [Δln N − Δln B]
    (päätösten ja kokoonpanon osa).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Inflaation osan osuus reaalimuutoksesta 2020 → 2024 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos reaalimuutos ≥ 0: ei ratkea |
| T2 Toisto | Sama 2015 → 2024 | Kuten T1 |

## H45b. Perusturvan varassa olevien jälkeen jääminen johtui pääosin etuuspäätöksistä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys H45:lle.
- **Aineisto ja menetelmä:** kuten H45; osa = päätösten ja kokoonpanon osa.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Päätösten ja kokoonpanon osuus 2020 → 2024 | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |
| T2 Toisto | Sama 2015 → 2024 | Kuten T1 |

- **Kuvaileva:**
  - Vuosittaiset osat 2015–2024.
  - Koko väestön mediaanin reaalimuutos samoilla jaksoilla.
- **Rajaus:**
  - Päätösten osaan sisältyvät myös ryhmän kokoonpanon muutos ja etuudet, joita ei tarkisteta
    kansaneläkeindeksillä. Asumistuki seuraa vuokria, ja toimeentulotuen perusosa on erikseen
    indeksoitu.
  - Vuoden 2020 lähtötasoon sisältyvät koronavuoden väliaikaiset ratkaisut, jotka ovat itsekin
    päätöksiä.
  - Viiveen yksinkertaistus: todellinen indeksi lasketaan edellisen vuoden kolmannen
    neljänneksen hinnoista.

## H45 ja H45b: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h45()`).
- **Poikkeama kirjauksesta:** kuluttajahintaindeksi otettiin taulusta 11xt (KHI 2010 = 100), koska
  11xc alkaa vasta 2015 ja viivemalli tarvitsee vuoden 2014. Sarja on sama indeksi eri
  perusvuodella.
- **H45 T1: kumoaa.** 2020 → 2024:
  - Reaalitulo −11,3 log-%: inflaatio ja indeksiviive −1,2, päätökset ja kokoonpano −10,0.
  - Inflaation osuus 11 %.
- **H45 T2: ei ratkea.** 2015 → 2024: reaalitulo −5,9; inflaatio −1,8 (30 %), päätökset ja
  kokoonpano −4,1.
- **H45: oletus** (yksi heikko kumoava, yksi ratkaisematon).
- **H45b T1: tukee** (89 %). **T2: tukee** (70 %).
- **H45b: ehdokas.**
- **Vuosittaiset osat** (log-%-yks.; inflaatio ja viive / päätökset ja kokoonpano):

  | Vuosi | Inflaatio ja viive | Päätökset ja kokoonpano |
  |---|---|---|
  | 2016 | −0,6 | +0,7 |
  | 2017 | −0,4 | +2,3 |
  | 2018 | −0,4 | +0,2 |
  | 2019 | +0,1 | −0,1 |
  | 2020 | +0,6 | +2,9 |
  | 2021 | −1,8 | −0,6 |
  | 2022 | −4,8 | +0,8 |
  | 2023 | +0,8 | −4,7 |
  | 2024 | +4,5 | −5,5 |

  Vuodet 2015 → 2020: reaalitulo +5,4, josta inflaatio −0,5 ja päätökset ja kokoonpano +5,9.
- **Tulkinta:**
  - Inflaatio painoi perusturvan varassa olevien ostovoimaa 2021–2022 (yhteensä noin −6,6).
    Viiveellä tehdyt indeksitarkistukset palauttivat sen pääosin 2023–2024.
  - Reaalitulojen lasku 2020–2024 ei siis jäänyt pysyväksi inflaation vuoksi. Se syntyi päätösten
    ja kokoonpanon osasta, joka laski 2023–2024 yhteensä noin 10 log-%-yks.
  - Vuoden 2024 osa (−5,5) sopii vuoden 2024 etuusleikkauksiin, kuten asumistuen ja
    työttömyysturvan muutoksiin.
  - Vuoden 2023 osa (−4,7) on vaikeampi tulkita, koska kansaneläkeindeksiä nostettiin silloin
    poikkeuksellisen paljon. Se voi kertoa ryhmän kokoonpanon muutoksesta tai etuuksista, joita
    indeksi ei kata. Tätä ei voitu erottaa.
  - Indeksijäädytysten vuodet 2016–2019 eivät näy perusturvan varassa olevien keskituloissa
    laskuna, koska päätösten osa oli niinä vuosina positiivinen. Kuva koskee kuitenkin ryhmän
    keskiarvoa eikä yksittäisiä etuuksia.
  - Varmempi erottelu vaatii Kelan etuuksien nimellistasot, joita ei saatu.

## H46. Tanskassa työttömät löysivät uuden työn nopeammin kuin Suomessa

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H36c:lle ja H37b:lle: Tanska vähensi työllisiä
  tuotannon supistuessa enemmän kuin Suomi, ja ero on pysyvä. Jos joustoturva toimi, irtisanotut
  löysivät Tanskassa uuden työn nopeasti, eikä tuottavuusetua ostettu pitkällä työttömyydellä.
- **Aineistorajoite:** irtisanottuja ei voi seurata erikseen. Mittarit koskevat kaikkia työttömiä.
- **Aineisto** (Eurostat, Suomi, Tanska ja kuvailevasti Ruotsi):
  - lfsi_long_q: siirtymät työttömyydestä työhön (UNE_EMP, % työttömistä, kausitasoittamaton),
    neljännesvuodet.
  - une_ltu_a: pitkäaikaistyöttömät eli vähintään 12 kuukautta työttömänä olleet (LTU, 15–74,
    % työttömistä).
  - lfsi_emp_a: työllisyysaste 20–64 (EMP_LFS, % väestöstä).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Siirtymä työttömyydestä työhön, keskiarvo 2010Q2–2019Q4, Tanska − Suomi | Tukee: ≥ +5 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Toisto | Pitkäaikaistyöttömien osuus työttömistä, keskiarvo 2010–2019, Suomi − Tanska | Tukee: ≥ +3 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T3 Ajoitus | Ensimmäinen vuosi 2009 jälkeen, jona työllisyysaste (20–64) on vähintään vuoden 2008 tasolla | Tukee: Tanska aiemmin kuin Suomi. Kumoaa: Tanska myöhemmin. Muuten (sama vuosi tai kumpikaan ei vuoteen 2024 mennessä): ei ratkea |

- **Kuvaileva:**
  - Siirtymä työstä työttömyyteen (EMP_UNE, % työllisistä).
  - Vuosisarjat.
  - Ruotsi kolmantena maana.
- **Rajaus:**
  - Siirtymä mittaa, löytyikö työtä, ei työn laatua tai palkkaa.
  - Työvoimatutkimuksen siirtymät perustuvat pieniin otoksiin, joten neljännesvuosiarvot
    heiluvat. Testit käyttävät keskiarvoja.
  - Tulos ei osoita, että joustoturva olisi syy.

## H46: tulos

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h46()`).
- **Poikkeama kirjauksesta:** lfsi_emp_a:sta puuttuu työllisyysaste (% väestöstä) vuodelta 2008, joten
  T3 laskettiin samasta työvoimatutkimuksesta taulusta lfsa_ergan (20–64, kaikki, %).
- **T1 Täsmällisyys: tukee.** Työttömistä seuraavalla neljänneksellä töissä, keskiarvo 2010–2019:
  Tanska 33,9 %, Suomi 26,6 % ja Ruotsi 26,4 %; ero +7,3 %-yks.
- **T2 Toisto: tukee.** Pitkäaikaistyöttömien osuus työttömistä, keskiarvo 2010–2019: Suomi
  27,9 %, Tanska 21,9 % ja Ruotsi 16,3 %; ero +6,0 %-yks.
- **T3 Ajoitus: kumoaa.** Työllisyysaste (20–64) palasi vuoden 2008 tasolle:
  - Suomessa 2018 (2008: 75,8 %), Tanskassa 2021 (78,7 %) ja Ruotsissa 2015.
  - Tanskan työllisyysaste laski kriisissä enemmän: 78,7 % (2008) → 74,3 % (2012–2013).
  - Suomen lasku oli loivempi: 75,8 % → 72,9 % (2015).
- **Tila:** ristiriitainen.
- **Kuvaileva:**
  - Siirtymä työstä työttömyyteen, keskiarvo 2010–2019: Suomi 1,7 %, Tanska 1,7 % ja Ruotsi 1,4 %
    työllisistä neljänneksessä. Koko taloudessa työpaikkansa menetti yhtä suuri osuus molemmissa
    maissa.
  - Pitkäaikaistyöttömien osuus Tanskassa: 9,0 % (2009), 26,6 % (2012) ja 16,4 % (2019).
  - Suomessa: 20,8 % (2009), 32,1 % (2016) ja 21,9 % (2019).
- **Tulkinta:**
  - Tanskassa työttömät löysivät työn nopeammin: noin kolmannes neljänneksessä, kun Suomessa noin
    neljännes. Pitkäaikaistyöttömiä oli vähemmän. Tämä sopii siihen, että Tanskassa irtisanotut
    eivät jääneet pysyvästi työttömiksi.
  - Tanskan työllisyysaste kuitenkin laski kriisissä enemmän ja palasi myöhemmin. Sen vuoden 2008
    taso oli asuntobuumin huipulla, ja kriisi oli siellä syvä.
  - Tanskan sopeutuminen ei siis ollut kivutonta: työpaikkoja menetettiin, mutta työttömyys jäi
    lyhyemmäksi.
  - Kokonaisuutena tulos tukee osittain joustoturvaa toimivana mekanismina, mutta ei osoita sitä
    syyksi.

## H47. Tanskan nopeampi työllistyminen johtuu toimialarakenteesta

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H46:lle: Tanskassa työttömistä 34 % ja
  Suomessa 27 % oli seuraavalla neljänneksellä töissä (2010–2019).
- **Väite:** Tanskan työ painottuu aloille, joilla on paljon avoimia työpaikkoja (liikkumavaraa).
  Siksi avoimia paikkoja on suhteessa enemmän, vaikka samoilla aloilla niitä ei olisi enempää kuin
  Suomessa.
- **Aineisto:** Eurostat.
  - jvs_a_rate_r2: avointen työpaikkojen aste (%), vuosikeskiarvo (AVG_A), toimialaluokat
    (B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q ja R_S).
  - jvs_q_nace2: täytetyt työpaikat (JOBOCC, kausitasoittamaton), neljännesten keskiarvo, painoiksi.
  - Yrityskokoluokka: TOTAL, jos se on saatavilla molemmista maista; muuten GE10 molemmille.
  - Jakso: 2010–2019; vuodet, joilta molempien maiden tiedot ovat saatavilla.
- **Hajotelma** (aloittain jakson keskiarvoin):
  - V = Σ w_i · v_i; w = alan osuus täytetyistä työpaikoista.
  - Ero Tanska − Suomi = Σ w_FI,i · (v_DK,i − v_FI,i) [alojen sisäinen] + Σ (w_DK,i − w_FI,i) ·
    v_DK,i [rakenne].

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Rakenteen osuus erosta | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea. Jos ero ≤ 0 eli Tanskassa ei ole suhteessa enemmän avoimia paikkoja: ei ratkea, ja tulos kirjataan |

## H47b. Tanskan nopeampi työllistyminen johtuu samojen alojen suuremmasta työvoiman kysynnästä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Kilpaileva selitys H47:lle.
- **Aineisto ja hajotelma:** kuten H47; osa = alojen sisäinen.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Alojen sisäisen osan osuus erosta | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |

- **Kuvaileva:**
  - Alojen avointen paikkojen asteet ja painot molemmissa maissa.
  - Sama hajotelma vuosille 2022–2024.
  - Avointen paikkojen aste suhteessa työttömien määrään (työttömiä avointa paikkaa kohden) koko
    taloudessa.
- **Rajaus:**
  - Avoimien paikkojen aste mittaa työvoiman kysyntää, ei sitä, kuka paikat täyttää.
  - Maiden tilastointitavat avoimille paikoille eroavat jonkin verran.
  - Tulos ei kerro instituutioiden (työvoimapalvelut, työttömyysturva) osuutta.

## H47 ja H47b: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h47()`).
- **Poikkeama kirjauksesta:** toimialoja ei ole saatavilla molemmista maista kirjatussa laajuudessa.
  - Tanska julkaisee avoimet työpaikat vain yksityisiltä aloilta B–N.
  - Suomelta puuttuvat B kokonaan sekä D, E, K ja L vuoden 2012 jälkeen.
  - Vertailu rajattiin aloihin, joilta molempien maiden tiedot ovat saatavilla: C, F, G, H, I, J, M ja N.
  - Vuodelta 2014 tieto puuttuu ainakin yhdeltä alalta, joten jakson vuodet ovat 2010–2013 ja
    2015–2019. Yrityskokoluokka TOTAL.
- **Tulos:** avointen työpaikkojen aste kahdeksalla alalla:
  - Tanska 1,60 % ja Suomi 2,05 %; ero −0,45 %-yks.
  - Alojen sisäinen −0,41 ja rakenne −0,04.
  - Tanskassa oli siis vähemmän avoimia työpaikkoja suhteessa täytettyihin kuin Suomessa.
- **H47 ja H47b: ei ratkea** (kirjauksen mukaan, kun ero ≤ 0). **Tilat:** oletus.
- **Kuvaileva, avointen työpaikkojen aste 2010–2019** (Suomi / Tanska, %):
  - teollisuus 1,47 / 1,20
  - rakentaminen 1,87 / 1,59
  - kauppa 1,93 / 1,30
  - kuljetus 2,01 / 1,24
  - majoitus ja ravitsemus 2,60 / 1,62
  - informaatio 2,66 / 2,79
  - asiantuntijapalvelut 2,06 / 2,04
  - hallinto- ja tukipalvelut 3,04 / 2,42.
  - Rakenteet ovat lähes samat; Tanskassa kaupan osuus on suurempi (28,8 % vs. 20,8 %).
- **Vuodet 2022–2024:** Tanska 2,92 % ja Suomi 2,50 %; alojen sisäinen +0,46 ja rakenne −0,04.
- **Tulkinta:**
  - Tanskan nopeampi työllistyminen 2010–2019 ei johtunut siitä, että työtä olisi ollut enemmän
    tarjolla. Avoimia paikkoja oli suhteessa vähemmän, ja toimialarakenne oli lähes sama.
  - Suomessa työpaikkoja oli auki suhteessa enemmän, mutta työttömät työllistyivät hitaammin.
    Tämä viittaa kohtaanto-ongelmaan: työttömät ja avoimet paikat eivät kohdanneet osaamisen,
    sijainnin, kannustimien tai palvelujen takia.
  - Kohtaannon osien erittely jää testaamatta.
  - Maiden tilastointitavat avoimille paikoille eroavat jonkin verran, joten tasoeroon on
    suhtauduttava varoen. Alojen sisäinen ero oli kuitenkin samansuuntainen lähes kaikilla aloilla.

## Huomautus H46:een: kaksi pitkäaikaistyöttömyyden taulua (29.11.2026)

- H46:n testi T2 käytti taulua une_ltu_a. Siinä Suomen luvut ennen vuotta 2021 on korjattu
  vuoden 2021 työvoimatutkimusuudistuksen menetelmään.
- Taulut lfsa_ugad ja lfst_r_lfu2ltu (alueet) käyttävät Suomelle vuosina 2010–2020 vanhaa
  menetelmää. Niissä Suomen pitkäaikaistyöttömiä on noin 20 % vähemmän; esimerkiksi vuonna 2010
  53 900 vs. 67 000. Tanskan luvut ovat samat molemmissa.
- Vuodesta 2021 taulut täsmäävät myös Suomelle.
- H46:n tulos ei muutu, koska une_ltu_a on maiden kesken vertailukelpoinen sarja. Vanhalla
  menetelmällä ero 2010–2019 olisi vain 22,6 vs. 22,2 %. Suomen ja Tanskan alueita voi siksi
  verrata keskenään vasta vuodesta 2021.

## H48. Tanskan nopeampi työllistyminen johtuu tiheämmästä asutuksesta

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H46:lle ja H47:lle. Käyttäjän kysymys:
  Tanska on Suomea tiheämmin asuttu (138 vs. 18 asukasta/km² vuonna 2019); selittääkö se
  liikkuvuuden?
- **Avoimuus:** alueittaiset pitkäaikaistyöttömyyden sarjat katsottiin saatavuutta ja edellä
  kuvattua menetelmäeroa tarkistettaessa ennen tätä kirjausta. Säännöt on kirjoitettu niin, ettei
  niitä viritetä havaintoihin: rajat ovat samat kuin H46:ssa (3 %-yks.).
- **Väite:** työttömät ja avoimet paikat kohtaavat tiheällä alueella helpommin (lyhyemmät
  työmatkat, enemmän paikkoja lähellä). Siksi Tanskassa jäädään harvemmin pitkäaikaistyöttömäksi.
- **Ennuste:** jos tiheys selittää eron, tiheällä suomalaisella alueella pitkäaikaistyöttömyys on
  Tanskan tasolla, ja maan sisällä tiheämmillä alueilla sitä on vähemmän.
- **Aineisto:** Eurostat.
  - lfst_r_lfu2ltu: pitkäaikaistyöttömien osuus työttömistä (PC_UNE), NUTS2, 15–74-vuotiaat,
    koulutus TOTAL.
  - demo_r_d3dens: väestötiheys, vuosi 2019.
  - Jakso 2021–2025 (sama menetelmä molemmissa maissa). Alueen keskiarvo lasketaan saatavilla
    olevista vuosista, kun niitä on vähintään kolme.
  - Alueet: Manner-Suomen neljä NUTS2-aluetta (Ahvenanmaa puuttuu) ja Tanskan viisi aluetta.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto | Helsinki-Uusimaa (FI1B, 185 as./km²) vs. Tanskan neljän harvemman alueen (DK02–DK05, 76–118 as./km²) keskiarvo | Tukee: FI1B ≤ Tanskan alueet. Kumoaa: FI1B ≥ Tanskan alueet + 3 %-yks. Muuten: ei ratkea |
| T2 Annos–vaste | 9 aluetta, maakohtaiset vakiot: pitkäaikaistyöttömien osuus ln(tiheys):n funktiona | Tukee: kulmakerroin < 0 ja kulmakerroin × (ln 138 − ln 18) kattaa ≥ 50 % maiden erosta. Kumoaa: kulmakerroin ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:**
  - Alueiden työttömyysasteet 2021–2025 (lfst_r_lfu3rt).
  - Sama Suomen alueiden vertailu vanhalla menetelmällä 2010–2019 (vain Suomen sisällä).
- **Rajaus:**
  - 9 alueen aineisto on pieni.
  - NUTS2-alueet ovat suuria, eikä niiden tiheys kerro työmatka-alueista tarkasti.
  - Tulos ei kerro, mikä muu kohtaannon osa (osaaminen, kannustimet, palvelut) eron selittää.

## H48: tulos

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h48()`). Ei poikkeamia kirjauksesta.
  Nordjyllandilta (DK05) on vuodet 2021, 2024 ja 2025; muilta kaikki viisi.
- **Pitkäaikaistyöttömien osuus työttömistä 2021–2025** (tiheys 2019, as./km²):
  - Suomi: Länsi-Suomi 22,1 % (24), Helsinki-Uusimaa 24,6 % (185), Etelä-Suomi 25,9 % (37),
    Pohjois- ja Itä-Suomi 17,8 % (6); koko maa 22,9 % (18).
  - Tanska: Hovedstaden 14,6 % (756), Sjælland 14,1 % (118), Syddanmark 12,7 % (102),
    Midtjylland 12,1 % (104), Nordjylland 18,7 % (76); koko maa 13,7 % (138).
- **T1 toisto: kumoaa.** Helsinki-Uusimaa 24,6 % vs. Tanskan harvemmat alueet 14,4 %; ero
  +10,3 %-yks.
- **T2 annos–vaste: kumoaa.** Kulmakerroin +1,2 %-yks. ln(tiheys)-yksikköä kohden; maiden ero
  9,2 %-yks. Suomessa harvimmin asutulla alueella on vähiten pitkäaikaistyöttömyyttä.
- **Tila:** kumottu.
- **Kuvaileva:**
  - Työttömyysaste 2021–2025: Helsinki-Uusimaa 8,3 %, Tanskan alueet 4,9–5,8 %.
  - Vanhalla menetelmällä 2010–2019 Suomen alueet olivat lähellä toisiaan (20,8–23,9 %), ja
    harvimmin asuttu alue oli silloinkin matalin.
- **Tulkinta:**
  - Tiheys ei selitä eroa. Ero kulkee maiden rajan eikä asutuksen mukaan: Suomen tihein alue jää
    yhtä kauas Tanskasta kuin Suomi keskimäärin.
  - Selitystä on etsittävä koko maata koskevista tekijöistä: työttömyysturvan ja aktivoinnin
    säännöistä, työvoimapalveluista ja työttömien osaamisesta. Niitä ei ole testattu.

## H49. Suomen hitaampi työllistyminen johtuu pitkistä etäisyyksistä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H48:lle. Käyttäjän kysymys: jos työtön on
  Helsingissä ja työpaikka Oulussa, eihän Tanskassa ole koko maassa yhtä pitkiä välimatkoja?
- **Väite:** Suomessa työttömät ja avoimet paikat ovat eri seuduilla, eikä työttömän ole
  mahdollista muuttaa tai käydä töissä satojen kilometrien päässä. Tanskassa välimatkat ovat lyhyitä,
  joten sama este puuttuu.
- **Ennuste:** jos väite pitää, merkittävä osa työttömistä on seuduilla, joilla avoimia paikkoja on
  vähän. Lisäksi seuduilla, joilla avoimia paikkoja on paljon työttömiin nähden, pitkäaikaistyöttömyys
  on vähäistä.
- **Aineisto:** Tilastokeskus StatFin 12r5 (työnvälitystilasto, kuukauden laskentapäivä).
  - Työttömät työnhakijat (TYOTTOMATLOPUSSA), pitkäaikaistyöttömät (PITKAAIKAISTYOTTOMAT) ja avoimet
    työpaikat (AVPAIKATLOPUSSA).
  - Seutukunnat (SK-koodit); pois Ahvenanmaa (SK211–SK213), Tuntematon ja Joustava.
  - Kuukausien keskiarvo 2010–2019.
- **Kohtaanto-indeksi** (Jackman–Roper): MM = ½ Σ |u_i/U − v_i/V|. Se kertoo, kuinka suuren osan
  työttömistä pitäisi olla toisella seudulla, jotta työttömät jakautuisivat seuduille kuten avoimet
  paikat.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kohtaanto-indeksi seutukunnittain | Tukee: MM ≥ 0,25. Kumoaa: MM < 0,10. Muuten: ei ratkea |
| T2 Annos–vaste | Seutukunnat: pitkäaikaistyöttömien osuus työttömistä vs. ln(avoimet paikat / työtön), Spearman | Tukee: ρ ≤ −0,3 ja permutaatio-p < 0,05. Kumoaa: ρ ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:**
  - Sama 2021–2025.
  - Helsingin seutukunnan avoimet paikat työtöntä kohden ja pitkäaikaistyöttömien osuus.
  - Kohtaanto-indeksi maakunnittain.
  - Suomen pinta-ala on noin kahdeksankertainen Tanskaan nähden (338 000 vs. 43 000 km²).
- **Rajaus:**
  - TE-toimistoon ilmoitetaan vain osa avoimista työpaikoista. Osuus vaihtelee alueittain ja
    aloittain.
  - Indeksi mittaa vain sijaintia. Ammatin ja osaamisen kohtaanto jää siitä pois.
  - Tanskasta ei ole vertailukelpoista seututason aineistoa, joten testi tehdään Suomen sisällä.

## H49: tulos

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h49()`). Ei poikkeamia kirjauksesta.
  66 seutukuntaa, keskimäärin 287 600 työtöntä ja 37 700 avointa paikkaa kuukauden
  laskentapäivänä 2010–2019.
- **T1 täsmällisyys: ei ratkea.** Kohtaanto-indeksi 0,139 eli 14 % työttömistä pitäisi olla
  toisella seudulla. Maakunnittain indeksi on 0,110 ja 2021–2025 seutukunnittain 0,140.
- **T2 annos–vaste: ei ratkea.** Spearman ρ = −0,29 (permutaatio-p = 0,01); kirjattu raja −0,3
  jäi saavuttamatta. 2021–2025 (kuvaileva) ρ = −0,41.
- **Tila:** oletus.
- **Kuvaileva:**
  - Helsingin seutu: avoimia paikkoja oli työtöntä kohden 0,17 (sija 9/66) ja eniten koko maassa
    lukumääränä (12 100).
  - Silti pitkäaikaistyöttömiä oli 31,0 % työttömistä, enemmän kuin koko maassa (28,3 %).
  - Tampereella osuus oli 31,9 % ja Seinäjoella, jossa paikkoja oli työtöntä kohden eniten
    suurista seuduista (0,21), 19,7 %.
- **Tulkinta:**
  - Etäisyydellä on jonkin verran merkitystä: seuduilla, joilla paikkoja on enemmän, jäädään hieman
    harvemmin pitkäaikaistyöttömäksi.
  - Se ei kuitenkaan selitä pääosaa. Seutujen välinen epäsuhta koskee 14 % työttömistä; muilta osin
    työttömät ja paikat jakautuvat seuduille samassa suhteessa. Helsingin seudulla pitkäaikaistyöttömyys oli paikkojen runsaudesta
    huolimatta maan keskitasoa korkeampi.
  - Tämä yhdessä H48:n kanssa viittaa siihen, että Suomen ja Tanskan ero ei synny välimatkoista,
    vaan osaamisen, ammatin tai työvoimapolitiikan eroista. Niitä ei ole testattu.

## H50. Suomen hitaampi työllistyminen johtuu jäykästä palkanmuodostuksesta

- **Kirjattu:** 29.11.2026, ennen laskentaa. Jatkoa H46–H49:lle. Käyttäjän ehdotus:
  työmarkkinajärjestöjen joustamattomuus.
- **Väite:** liittojen sopimat vähimmäispalkat (yleissitovuus) ja keskitetty palkanmuodostus
  estävät palkkoja joustamasta. Siksi vähiten tuottavien työttömien työllistäminen ei kannata, ja
  palkat reagoivat työttömyyteen heikosti.
- **Avoimuus:** tarkistusten yhteydessä nähtiin naisten matalapalkkaisten osuudet
  (earn_ses_pub1s) ja kuljetuksen hintatasot (A0107). Koulutusryhmittäisiä lukuja 2021–2025 ja
  palkkakäyrää ei ole katsottu.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Pitkäaikaistyöttömien osuus työttömistä 2021–2025 (lfst_r_lfu2ltu, PC_UNE, koko maa): ero Suomi − Tanska matalasti koulutetuilla (ED0-2) miinus sama ero korkeasti koulutetuilla (ED5-8) | Tukee: ≥ 3 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Ajoitus | Palkkakäyrä 1996–2019: reaaliansio palkansaajaa kohden (nama_10_lp_ulc D1_SAL_PER, kansallinen valuutta, deflatoitu HICP:llä), vuosimuutos % työttömyysasteen (une_rt_a, 15–74) funktiona, maittain. Verrataan kulmakertoimia | Tukee: b_FI − b_DK ≥ 0,3 (Suomen palkat reagoivat heikommin). Kumoaa: b_FI ≤ b_DK. Muuten: ei ratkea |

- **Kuvaileva:**
  - Matalapalkkaisten osuus palkansaajista (earn_ses_pub1s, kaikki).
  - Keskimääräinen tuntiansio ostovoimakorjattuna (earn_ses_pub2s).
- **Rajaus:**
  - Testit kertovat, sopiiko havainto jäykkyyteen. Ne eivät erottele yleissitovuutta, työttömyysturvaa
    tai työvoimapalveluja, jotka voivat tuottaa saman kuvion.
  - Kahden maan vertailussa mikä tahansa maiden ero voi selittää tuloksen.

## H51. Suomen hitaampi työllistyminen johtuu paikallisen sopimisen vähäisyydestä

- **Kirjattu:** 29.11.2026. Käyttäjän ehdotus.
- **Väite:** kun palkoista ja työajoista ei voi sopia yrityksessä, yritys sopeutuu vähentämällä
  väkeä tai jättämällä palkkaamatta, ja työttömät jäävät ulos.
- **Ei testattu:** sopimusjärjestelmän mittarit (OECD/AIAS ICTWSS: neuvottelutaso, yleissitovuus,
  avausehdot) eivät ole saatavilla tästä ympäristöstä (OECD:n palvelimet estetty).
  Yritystason aineistoa paikallisista sopimuksista ei ole avoimena.
- **Testattaisiin:** maapaneelissa (EU-maat 2000–2019) neuvottelujen keskittyneisyys ja avausehdot
  vs. uudelleentyöllistyminen (lfsi_long_q), sekä Suomen vuoden 2016 kilpailukykysopimuksen ja
  myöhempien paikallisen sopimisen muutosten ajoitus.

## H52. Suomen hitaampi työllistyminen johtuu heikoista liikenneyhteyksistä ja kalliista joukkoliikenteestä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Käyttäjän ehdotus.
- **Väite:** työmatkat ovat Suomessa hankalampia ja kalliimpia, joten työtön ei ota vastaan työtä
  kauempaa.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kuljetuspalvelujen hintataso (prc_ppp_ind, A010703, EU27 = 100) suhteessa kotitalouksien kulutuksen hintatasoon (A01), keskiarvo 2010–2019; Suomi / Tanska | Tukee: suhde ≥ 1,05. Kumoaa: ≤ 1,00. Muuten: ei ratkea |

- **Kuvaileva:**
  - Työmatka-aika 2019 (lfso_19plwk28): osuus työllisistä, joiden matka kestää alle 15 min ja
    vähintään 60 min.
  - H49:n kohtaanto-indeksi rajaa vaikutusta: seutujen välinen epäsuhta koski 14 % työttömistä.
- **Rajaus:**
  - Kuljetuspalvelut sisältävät joukkoliikenteen lisäksi lento-, taksi- ja muut kuljetukset.
  - Hintataso ei kerro yhteyksien sujuvuudesta (vuorovälit, matka-ajat). Sille ei ole maiden
    kesken vertailukelpoista avointa aineistoa.

## H50–H52: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h50_52()`).
- **Poikkeama (H50 T2):** une_rt_a (15–74) alkaa vasta 2009. Työttömyysaste otettiin taulusta
  lfsa_urgan (15–74, 1995–). HICP alkaa 1996, joten jakso on 1997–2019 (23 vuotta). Kirjatulla
  taululla (2009–2019, 11 vuotta) tulos oli samansuuntainen: Suomi +0,12, Tanska −0,45.
- **H50 T1 täsmällisyys: kumoaa.** Pitkäaikaistyöttömien osuus työttömistä 2021–2025, Suomi /
  Tanska:
  - perusaste 17,9 / 12,6 %
  - keskiaste 22,9 / 12,7 %
  - korkea-aste 28,9 / 16,0 %.
  - Ero Suomen haitaksi on matalasti koulutetuilla +5,3 ja korkeasti koulutetuilla +12,9 %-yks.;
    erotus −7,5.
- **H50 T2 ajoitus: tukee.** Reaaliansion vuosimuutos työttömyysprosenttia kohden: Suomi +0,17
  (keskivirhe 0,12), Tanska −0,31 (0,13); erotus +0,48.
- **H50 tila:** ristiriitainen.
- **H50 kuvaileva:** matalapalkkaisten osuus palkansaajista (GE10): Suomi 5,0 % ja Tanska 8,7 %
  (2018); 2022 6,5 / 9,7 %.
- **H51:** ei testattu (aineisto ei saatavilla). Tila: oletus.
- **H52 T1 täsmällisyys: tukee.** Kuljetuspalvelujen hintataso suhteessa kulutuksen hintatasoon
  2010–2019: Suomi 1,05 ja Tanska 0,92; suhde 1,15.
  - Absoluuttiset hintatasot (EU27 = 100) olivat lähes samat: kuljetuspalvelut Suomi 132,6 ja
    Tanska 131,6.
  - Ero syntyy siitä, että Tanskan muu kulutus on kalliimpaa (143,6 vs. 126,5).
- **H52 tila:** ehdokas.
- **H52 kuvaileva, työmatka-aika 2019** (osuus työllisistä):
  - vähintään 60 min: Tanska 8,0 % ja Suomi 5,0 %
  - vähintään 30 min: 35,4 / 30,7 %
  - 1–14 min: 25,2 / 29,5 %.
- **Tulkinta:**
  - Suomen palkat joustavat heikommin kuin Tanskan, ja matalapalkkaisia töitä on vähemmän. Haitta ei
    kuitenkaan kohdistu niihin, joihin vähimmäispalkkojen pitäisi osua: Suomen pitkäaikaistyöttömyyden
    ero Tanskaan on suurin korkeasti koulutetuilla. Palkkajäykkyys ei siis selitä, ketkä jäävät
    työttömiksi.
  - Joukkoliikenne on Suomessa suhteessa muuhun kulutukseen kalliimpaa, ja tanskalaiset kulkevat
    pidempiä työmatkoja. Liikenteen vaikutus rajautuu kuitenkin sijainnin epäsuhtaan, joka H49:n
    mukaan koski 14 % työttömistä.
  - Sivuhavainto: korkeasti koulutettujen pitkäaikaistyöttömyys on Suomessa lähes kaksinkertainen
    Tanskaan nähden. Tätä ei ole kirjattu hypoteesiksi.

## H53. Tanskan nopeampi työllistyminen johtuu suuremmasta panostuksesta työttömien palveluihin ja koulutukseen

- **Kirjattu:** 29.11.2026, ennen laskentaa. Käyttäjän pyyntö: testataan artikkelin testaamattomat
  osat. Eurostatin työvoimapolitiikan tietokanta (LMP) ei ole saatavilla tästä ympäristöstä, joten
  menot otetaan sosiaalimenotilastosta (ESSPROS), jonka työttömyysmenoihin sisältyvät myös
  työnvälitys ja koulutus.
- **Aineisto:**
  - spr_exp_fun, työttömyysmenot (MIO_PPS):
    - aktiiviset: työnvälitys ja työnhaun tuki (KND_PSJOB), koulutus (KND_VT), koulutustuki
      (CASH_P_VT_ALL, CASH_LUMP_VT_ALL)
    - passiiviset: täysi ja osittainen työttömyysturva (CASH_P_UNE_FULL, CASH_P_UNE_PART)
  - Menot jaetaan työttömien määrällä (lfsa_ugad, 15–74, TOTAL); keskiarvo 2010–2019.
  - Siirtymät: lfsi_long_q UNE_EMP (H46:n tapaan), keskiarvo 2010–2019.
  - BKT asukasta kohden ostovoimakorjattuna: nama_10_pc (CP_PPS_EU27_2020_HAB), keskiarvo
    2010–2019.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Aktiiviset menot työtöntä kohden, Tanska / Suomi | Tukee: ≥ 1,5. Kumoaa: ≤ 1,0. Muuten: ei ratkea |
| T2 Toisto | EU- ja ETA-maat, joista on molemmat tiedot: ln(aktiiviset menot / työtön) vs. siirtymä työttömyydestä työhön, osittainen Spearman (BKT/asukas vakioitu: järjestysluvut residualisoidaan), permutaatio-p | Tukee: ρ ≥ 0,3 ja p < 0,05. Kumoaa: ρ ≤ 0. Muuten: ei ratkea |

- **Kuvaileva:**
  - Passiiviset menot työtöntä kohden.
  - Aktiivisten osuus työttömyysmenoista.
  - Työttömyysmenot % BKT:sta Suomessa ja Tanskassa.

## H54. Tanskan työttömyysturvan keston lyhentäminen (2010) nopeutti työllistymistä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Luonnollinen koe. Tanska lyhensi ansiosidonnaisen
  työttömyysturvan enimmäiskeston neljästä vuodesta kahteen; muutos koski 1.7.2010 alkaneita
  jaksoja, joten ensimmäiset päättyivät 2012.
  - *Tarkistettava:* uudistuksen ajoitus perustuu kirjoittajan tietoon, ei tässä haettuun lähteeseen.
- **Vertailu:** Ruotsi ja Suomi erikseen. Suomen taantuma 2012–2015 vääristäisi vertailua Tanskan
  hyväksi, joten tukeminen edellyttää eroa kumpaankin.
- **Jaksot:** ennen 2010–2011 (siirtymät 2010Q2–2011Q4), jälkeen 2013–2016.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Vähintään 24 kk työttömänä olleiden osuus työttömistä (lfsa_ugad M24-47 + M_GE48), muutos jälkeen − ennen; Tanska miinus vertailumaa | Tukee: ≤ −2 %-yks. molempiin. Kumoaa: ≥ 0 Ruotsiin. Muuten: ei ratkea |
| T2 Luonnollinen koe | Siirtymä työttömyydestä työhön (lfsi_long_q UNE_EMP), muutos jälkeen − ennen; Tanska miinus vertailumaa | Tukee: ≥ +2 %-yks. molempiin. Kumoaa: ≤ 0 Ruotsiin. Muuten: ei ratkea |

- **Kuvaileva:**
  - Siirtymä työttömyydestä työvoiman ulkopuolelle (UNE_INAC), sama vertailu. Kertoo, poistuivatko
    työttömät töihin vai työmarkkinoilta.
  - Etuutta saavien osuus vähintään 24 kk työttömänä olleista (lfsa_ugadra).

## H55. Suomen aktiivimalli (2018–2019) nopeutti työllistymistä

- **Kirjattu:** 29.11.2026, ennen laskentaa. Luonnollinen koe. Aktiivimalli oli voimassa
  1.1.2018–31.12.2019; sen jälkeistä aikaa ei käytetä koronan takia.
- **Vertailu:** Tanska ja Ruotsi.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Siirtymä työttömyydestä työhön (lfsi_long_q UNE_EMP), 2018–2019 vs. 2016–2017; Suomi miinus vertailumaiden keskiarvo | Tukee: ≥ +2 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |

- **Kuvaileva:** sama vertailu siirtymälle työvoiman ulkopuolelle.
- **Rajaus:** Suomen suhdanne oli 2017–2018 vahva, joten vertailumaat eivät poista kaikkea
  suhdannevaikutusta.

## Huomautus testaamattomista (29.11.2026)

- **H51 (paikallinen sopiminen):** ICTWSS-aineistoa ei saatu myöskään AIAS:n arkistosta (pääsy
  estetty), eikä luotettavaa avointa kopiota löytynyt. Ei edelleenkään testattu.
- **Uudelleen työllistyneiden palkkataso:** vaatii rekisteriaineiston, jossa sama henkilö
  seurataan ennen ja jälkeen työttömyyden. Avoimissa tilastoissa sitä ei ole. Ei testattavissa.
- **Tyhjäkäynnin seurauksia korjaavat menot:** käsitellään H53:n kuvailevana osana
  (työttömyysmenot ja niiden jakautuminen).

## H53–H55: tulokset

- **Laskettu:** 29.11.2026 (scripts/naytto/build.py, `h53_55()`). Ei poikkeamia kirjauksesta.
  H53 T2:ssa mukana 25 maata. Islannin aktiiviset menot olivat ESSPROS:ssa lähes nolla, mutta se
  on mukana kirjauksen mukaisesti.
- **H53 T1 täsmällisyys: tukee.** Aktiiviset työttömyysmenot työtöntä kohden 2010–2019: Tanska
  6 994 ja Suomi 2 069 PPS-euroa vuodessa; suhde 3,38.
  - Passiiviset menot: Tanska 8 443 ja Suomi 14 156.
  - Aktiivisten osuus työttömyysmenoista: Tanska 45,3 % ja Suomi 12,8 %.
  - Työttömyysmenot % BKT:sta: Suomi 2,20 ja Tanska 1,66.
- **H53 T2 toisto: ei ratkea.** Osittainen ρ = +0,24 (p = 0,13); ilman vakiointia ρ = +0,51.
- **H53 tila:** ehdokas.
- **H54 T1 täsmällisyys: kumoaa.** Vähintään 24 kk työttömänä olleiden osuus 2010–2011 →
  2013–2016: Tanska 5,4 → 10,2 %, Ruotsi 6,8 → 8,0 % ja Suomi 10,1 → 11,2 %. Ero Ruotsiin +3,5 ja
  Suomeen +3,7 %-yks.
- **H54 T2 luonnollinen koe: kumoaa.** Siirtymä työhön: Tanska 33,2 → 32,9 %, Ruotsi 26,6 → 26,3 %
  ja Suomi 27,4 → 24,3 %.
  - Ero Ruotsiin −0,04 eli käytännössä nolla, mikä on kirjauksen mukaan kumoava (≤ 0). Ero Suomeen
    +2,8.
  - Siirtymä työvoiman ulkopuolelle kasvoi Tanskassa enemmän: ero Ruotsiin +2,2 ja Suomeen +2,8.
  - Kuvaileva: etuutta saavien osuus vähintään 24 kk työttömistä Tanskassa 62,2 % (2012) → 31,8 %
    (2015).
- **H54 tila:** kumottu.
- **H55 T1 luonnollinen koe: tukee.** Siirtymä työhön 2016–2017 → 2018–2019: Suomi 25,8 → 30,7 %,
  Tanska 36,2 → 35,8 % ja Ruotsi 26,6 → 27,3 %. Ero +4,7 %-yks.; siirtymä työvoiman ulkopuolelle
  −1,4.
- **H55 kuvaileva:**
  - Ennakkotrendi 2014–2015 → 2016–2017 vertailumaihin nähden 0,0, mutta Suomen vuosisarja nousi
    jo 2016 → 2017 (24,4 → 27,2 %). Tanskan oma hyppy vuonna 2017 kumoaa ennakkotrendin
    vertailussa.
  - 2021–2022 Suomen taso (32,5–32,6 %) oli korkeampi kuin mallin aikana. Vuoden 2021
    menetelmämuutos heikentää vertailua.
- **H55 tila:** ehdokas.
- **Tulkinta:**
  - Tanska panostaa työttömän palveluihin ja koulutukseen moninkertaisesti Suomeen nähden, ja Suomi
    käyttää työttömyyteen kaikkiaan enemmän mutta lähes kokonaan turvaan.
  - Lyhyt työttömyysturva ei ole Tanskan etu: uudistus vähensi etuuksia mutta ei nopeuttanut
    työllistymistä.
  - Suomen aktiivimallin aikana työllistyminen nopeutui, mutta suhdanne voi selittää suuren osan.
  - Maavertailu ei erota toimien vaikutusta tulotasosta, joten H53 on ehdokas eikä tuettu.

## H56. Suomen 2010-luvun työttömyys oli rakenteellista eikä suhdanteellista (Beveridge-käyrä siirtyi ulospäin)

- **Kirjattu:** 30.11.2026, ennen laskentaa. Lukijan kommentista: ymmärretäänkö tilanne suhdanteena
  (Keynes) vai luovan tuhon murroksena (Schumpeter)?
- **Väite:** jos työttömyys on rakenteellista, työttömiä ja avoimia paikkoja on samaan aikaan
  aiempaa enemmän, eli Beveridge-käyrä siirtyy ulospäin. Suhdannetyöttömyydessä liikutaan käyrää
  pitkin: kun työttömyys nousee, avoimet paikat vähenevät.
- **Mittari:** sijaintiluku ln(u) + ln(v), jossa u on työttömyysaste ja v avointen paikkojen aste.
  Käyrää pitkin liikuttaessa (u · v ≈ vakio) luku pysyy suunnilleen samana; ulospäin siirtyessä se
  kasvaa.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Työnvälitystilasto (StatFin 12r5, koko maa): u = työttömät työnhakijat / työvoima, v = avoimet työpaikat / työvoima, vuosikeskiarvot; sijaintiluku 2015–2019 miinus 2009–2011 | Tukee: ≥ +0,15. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Toisto | Eurostat: v = avointen työpaikkojen aste (jvs_q_nace2, B–S, kausitasoittamaton, kokoluokka TOTAL tai molemmille sama), u = työttömyysaste (une_rt_q, 15–74, kausitasoitettu); vuosikeskiarvot; muutos 2015–2019 vs. ensimmäiset kaksi yhteistä vuotta 2010-luvulla; Suomi miinus Tanska | Tukee: ≥ +0,15. Kumoaa: ≤ 0. Muuten: ei ratkea |

- **Kuvaileva:**
  - Beveridge-käyrä vuosittain.
  - Vuodet 2021–2025 erikseen: TE-palvelujen järjestelmä muuttui 2020, mikä voi katkaista
    avointen paikkojen sarjan.
- **Rajaus:**
  - Sijaintiluku olettaa käyrän kulmakertoimeksi −1.
  - Ilmoitettujen avoimien paikkojen kattavuus voi muuttua ajan myötä.

## H57. Luova tuho on Tanskassa voimakkaampaa kuin Suomessa

- **Kirjattu:** 30.11.2026, ennen laskentaa. Lukijan kommentista: Tanska reagoi Schumpeterin
  hengessä.
- **Väite:** Tanskassa yrityksiä ja työpaikkoja syntyy ja kuolee enemmän. Työvoima siirtyy siksi
  nopeammin supistuvasta toiminnasta uuteen.
- **Aineisto:** Eurostat bd_9bd_sz_cl_r2 (yritysdemografia, 2008–2020), yrityssektori ilman
  holdingyhtiöitä (B-N_X_K642), kokoluokka TOTAL. Jakso 2010–2019, molempien maiden yhteiset vuodet
  (vähintään kuusi).
- **Mittari:** työpaikkojen uudelleenkohdentuminen syntyvien ja kuolevien yritysten kautta =
  (syntyneiden yritysten työlliset + kuolleiden yritysten työlliset) / aktiivisten yritysten
  työlliset (V16920 + V16930) / V16910, %.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Uudelleenkohdentuminen koko yrityssektorilla, Tanska − Suomi | Tukee: ≥ +1 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Toisto | Sama mittari toimialoittain (C, F, G, H, I, J, M, N): monellako Tanska > Suomi | Tukee: ≥ 6/8. Kumoaa: ≤ 3/8. Muuten: ei ratkea |

- **Kuvaileva:**
  - Yritysten syntyvyys ja kuolleisuus.
  - Työnantajayritysten (vähintään 1 työntekijä) vaihtuvuus.
  - Uusien yritysten yhden vuoden eloonjäämisaste.
- **Rajaus:**
  - Mittari kattaa vain yritysten synnyn ja kuoleman. Olemassa olevien yritysten kasvu ja
    supistuminen jäävät pois.
  - Yritysrekisterien käytännöt (esimerkiksi yritysten lopettamisen kirjaaminen) voivat erota
    maittain.

## H56 ja H57: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h56_57()`).
- **Poikkeama (H56 T2):** Tanska julkaisee avoimet työpaikat vain aloilta B–N (B–S puuttuu), joten
  molemmille käytettiin B–N:ää (kokoluokka TOTAL, kausitasoittamaton). Tanskan sarja alkaa 2010,
  joten lähtöjakso on 2010–2011.
- **H56 T1 täsmällisyys: tukee.** Työnvälitystilasto 2009–2011 → 2015–2019:
  - työttömyysaste 9,9 → 11,4 %
  - avointen paikkojen aste 1,16 → 1,81 %
  - sijaintiluku +0,55.
  - Kuvaileva: 2021–2025 vs. 2015–2019 +0,19.
- **H56 T2 toisto: kumoaa.** Sijaintiluvun muutos Suomi −0,01 ja Tanska +0,12; erotus −0,14.
- **H56 kuvaileva herkkyys:** Suomen Eurostat-sarjassa avointen paikkojen aste putoaa 2,27 %:sta
  (2012) 1,43 %:iin (2013) työttömyyden muuttuessa vähän. Tämä viittaa menetelmäkatkoon
  (tarkistamatta). Lähtöjaksolla 2013–2014 muutokset ovat Suomi +0,32 ja Tanska +0,05; erotus +0,28.
  Herkkyys ei muuta kirjattua tulosta.
- **H56 tila:** ristiriitainen.
- **H57 T1 täsmällisyys: ei ratkea.** Syntyneiden ja kuolleiden yritysten työlliset, % kaikista
  työllisistä (2010, 2012–2019; 2011 puuttuu): Tanska 2,9 % ja Suomi 2,5 %; erotus +0,4 %-yks.
- **H57 T2 toisto: tukee.** Tanska > Suomi 6/8 alalla:
  - informaatio 4,1 / 2,0
  - hallinto- ja tukipalvelut 4,0 / 2,2
  - majoitus ja ravitsemus 5,1 / 4,2
  - asiantuntijapalvelut 5,3 / 4,5
  - kuljetus 2,6 / 2,1
  - teollisuus 0,9 / 0,8
  - rakentaminen 3,6 / 3,6 (tasan)
  - kauppa 2,3 / 2,4.
- **H57 tila:** ehdokas.
- **H57 kuvaileva** (Tanska / Suomi):
  - yritysten syntyvyys 10,9 / 8,1 %
  - kuolleisuus 10,5 / 7,1 %
  - yhden vuoden eloonjääminen 73,4 / 82,2 %
  - työnantajayritysten vaihtuvuus 7,7 / 7,7 %.
- **Tulkinta:**
  - Suomen 2010-luvun työttömyydessä on vahva rakenteellinen osa: avoimia paikkoja ja työttömiä oli
    samaan aikaan enemmän. Tanska-vertailun kumoava tulos syntyy todennäköisesti Suomen sarjan
    katkosta.
  - Luova tuho on Tanskassa hieman voimakkaampaa, erityisesti palveluissa. Ero yritysten synnyssä
    ja kuolemassa on kuitenkin pieni. Tanskan nopeampi sopeutuminen syntyy pääosin muualla:
    jatkavien yritysten herkemmästä työvoiman sopeuttamisesta (H38) ja työttömien nopeammasta
    siirtymästä (H46, H53).

## H58. Suomen valtion velkaero Tanskaan ja Ruotsiin syntyi perusjäämästä eikä koroista tai talouskasvusta

- **Kirjattu:** 30.11.2026, ennen laskentaa. Käyttäjän pyyntö: velkaantumisen vertailu valtion
  velalla mitattuna. Kuvaileva tarkastelu (valtion velka 2008 → 2024: Suomi 31,0 → 68,7,
  Tanska 27,0 → 21,4 ja Ruotsi 32,3 → 20,0 % BKT:sta) on tehty ennen kirjausta. Hajotelmaa
  valtion tasolla ei ole laskettu.
- **Aineisto:**
  - Velka: gov_10q_ggdebt, keskushallinto (S1311), GD, % BKT:sta, Q4.
  - Rahoitusjäämä (B9) ja korkomenot (D41PAY): gov_10a_main, S1311, % BKT:sta.
  - Nimellinen BKT: nama_10_gdp, CP_MNAC.
- **Hajotelma** vuosille 2009–2024, kertymänä: Δb = perusalijäämä + korot − b(t−1)·g/(1+g) + muu.
  Verrataan Suomen ja vertailumaan eroja kussakin osassa.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Perusalijäämän osuus velkasuhteen muutoksen erosta, Suomi − Tanska ja Suomi − Ruotsi | Tukee: ≥ 50 % molempiin. Kumoaa: < 25 % molempiin. Muuten: ei ratkea |
| T2 Ajoitus | Valtion perusjäämä hyvinä vuosina 2017–2019 (työttömyys laski) | Tukee: Suomessa alijäämäinen vähintään kahtena vuotena, Tanskassa ja Ruotsissa ylijäämäinen vähintään kahtena. Kumoaa: Suomessa ylijäämäinen vähintään kahtena. Muuten: ei ratkea |

- **Kuvaileva:**
  - Sama hajotelma koko julkiselle taloudelle (S13).
  - Valtio ja kunnat yhdessä, koska vuoden 2023 hyvinvointialueuudistus siirsi menoja valtion
    rahoitettaviksi.

## H59. Velka ylläpiti eikä rakentanut: Suomen julkisten menojen kasvu meni tulonsiirtoihin eikä tulevia tuloja kasvattaviin menoihin

- **Kirjattu:** 30.11.2026, ennen laskentaa. Artikkelin väite "velalla ylläpidettiin, ei
  rakennettu".
- **Aineisto:** Eurostat gov_10a_exp (COFOG, S13, TE, % BKT:sta) ja gov_10a_main (P51G, S13,
  % BKT:sta).
  - Ylläpitävät menot: sosiaaliturva ilman vanhuutta (GF10 − GF1002). Vanhuusmenot jätetään pois,
    koska niiden kasvu johtuu pääosin väestön ikääntymisestä eikä vuosittaisista valinnoista.
  - Rakentavat menot: julkiset investoinnit (P51G) + koulutus (GF09).
  - Jakso 2008 → viimeisin molemmissa tauluissa yhteinen vuosi.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Suomi: ylläpitävien menojen muutos miinus rakentavien menojen muutos, %-yks. BKT:sta | Tukee: ≥ +1,0. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Toisto | Sama erotus Suomi miinus Tanska ja Suomi miinus Ruotsi | Tukee: ≥ +1,0 molempiin. Kumoaa: ≤ 0 jompaankumpaan. Muuten: ei ratkea |

- **Kuvaileva:**
  - Vanhuusmenojen muutos.
  - Työttömyysmenojen (GF1005) muutos.
  - T&K-menot (GF0105, GF0x4 ja vastaavat, jos saatavilla).
- **Rajaus:**
  - BKT-osuudet nousevat, kun BKT supistuu. Siksi vertailu tehdään myös maiden kesken.
  - Investoinneissa ja koulutusmenoissa on pientä päällekkäisyyttä (koulurakennukset).
  - Menojen nimi ei kerro niiden vaikuttavuutta: kaikki koulutusmenot eivät kasvata tulevia
    tuloja, ja jotkin sosiaalimenot (esimerkiksi kuntoutus) voivat kasvattaa.

## H58 ja H59: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h58_59()`).
- **Poikkeama (H58):** rahoitusjäämä (B9) otettiin EDP-taulusta gov_10dd_edpt1, koska
  gov_10a_main:sta puuttui Tanskan valtion B9 vuodelta 2024. Korkomenot ovat gov_10a_main:sta
  kirjauksen mukaisesti.
- **H58 T1 täsmällisyys: tukee.** Valtion velka 2008 → 2024: Suomi 31,0 → 68,7, Tanska
  27,0 → 21,4 ja Ruotsi 32,3 → 20,0 % BKT:sta. Kertymä 2009–2024:

  | | Perusalijäämä | Korot | Kasvu | Muu |
  |---|---|---|---|---|
  | Suomi | +34,8 | +16,5 | −20,2 | +6,6 |
  | Tanska | −24,7 | +15,2 | −15,6 | +19,5 |
  | Ruotsi | −4,4 | +8,7 | −18,4 | +1,8 |

  Perusalijäämän osuus velkaerosta: Tanskaan 137 % ja Ruotsiin 78 %.
- **H58 T2 ajoitus: tukee.** Valtion perusjäämä 2017–2019: Suomi −0,8, −0,4 ja −0,3; Tanska
  +2,2, +1,5 ja +4,8; Ruotsi +2,1, +1,7 ja +1,6 % BKT:sta.
- **H58 tila:** ehdokas (kaksi heikkoa asetelmaa).
- **H58 kuvaileva:** valtion ja kuntien rahoitusjäämien kertymä 2009–2024: Suomi −60,8, Tanska
  +11,6 ja Ruotsi −11,4 % BKT:sta.
- **H59 T1 täsmällisyys: kumoaa.** Suomi 2008 → 2024: ylläpitävät menot 10,8 → 11,0 ja rakentavat
  menot 9,4 → 10,8 % BKT:sta (investoinnit 3,6 → 4,5, koulutus 5,8 → 6,3); erotus −1,2 %-yks.
- **H59 T2 toisto: ei ratkea.** Erotus Tanskassa −2,1 ja Ruotsissa −3,5; Suomi miinus Tanska
  +0,9 ja miinus Ruotsi +2,3.
- **H59 tila:** oletus (yksi heikko kumoava testi).
- **H59 kuvaileva:**
  - Vanhuusmenot 2008 → 2024: Suomi 8,5 → 15,5, Tanska 6,3 → 7,2 ja Ruotsi 10,3 → 10,9 % BKT:sta.
  - Työttömyysmenot: Suomi 1,9 → 1,6 ja Tanska 2,5 → 1,4.
- **Tulkinta:**
  - Valtion velkaero syntyi siitä, että Suomen valtion menot ylittivät tulot vuodesta toiseen, myös
    hyvinä vuosina. Korot ja kasvu eivät selitä eroa.
  - Artikkelin väite, että velalla ylläpidettiin eikä rakennettu, ei saa tukea tällä mittarilla:
    investointien ja koulutuksen osuus BKT:sta kasvoi.
  - Suomen menojen poikkeuksellinen kasvu on vanhuusmenoissa (+7,0 %-yks. vs. alle +1 naapureissa).
    Osa siitä on BKT:n heikkouden tulosta, ja suuri osa maksetaan eläkerahastoista. Valtion
    budjetin osuutta ei ole eritelty.

## H60. Ikääntymisen menot selittävät valtion alijäämän

- **Kirjattu:** 30.11.2026, ennen laskentaa. Jatkoa H59:lle: Suomen vanhuusmenot kasvoivat
  2008–2024 7,0 %-yks. BKT:sta. Kuinka suuri osa osui valtioon, ja selittääkö se valtion
  alijäämän?
- **Aineisto:**
  - gov_10a_exp: vanhuus (GF1002), TE, % BKT:sta, osasektoreittain valtio (S1311), paikallishallinto
    (S1313) ja sosiaaliturvarahastot (S1314).
  - Valtion perusjäämä: H58:n tapaan (EDP-taulun B9 + gov_10a_main D41PAY, S1311).
- **Mittari:**
  - Valtion vanhuusmenojen muutos 2008 → keskiarvo 2022–2024.
  - Suhdetta verrataan valtion perusjäämän heikkenemiseen samalla jaksolla (2008 → keskiarvo
    2022–2024).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Valtion vanhuusmenojen kasvu / valtion perusjäämän heikkeneminen | Tukee: ≥ 0,5. Kumoaa: < 0,25. Muuten: ei ratkea |

- **Kuvaileva:**
  - Vanhuusmenojen kasvun jakautuminen osasektoreille.
  - Vuosisarjat, koska vuoden 2023 hyvinvointialueuudistus siirsi vanhuspalvelujen rahoituksen
    valtiolle.
  - Sama Tanskalle ja Ruotsille.
- **Rajaus:** osasektorien luvut sisältävät julkisyhteisöjen väliset siirrot. Valtion siirto
  Kelalle tai hyvinvointialueille voi näkyä sekä valtion että vastaanottajan menoissa.

## H61. Suomen julkisen talouden alijäämä oli rakenteellinen eikä suhdanteen aiheuttama

- **Kirjattu:** 30.11.2026, ennen laskentaa.
- **Aineisto:** EU-komission AMECO.
  - Rakenteellinen perusjäämä (UBLGBPS), julkinen talous, % potentiaalisesta BKT:sta.
  - Sosiaaliturvarahastojen rahoitusjäämä (gov_10a_main, S1314, B9, % BKT:sta).
- **Avoimuus:** pääsyä tarkistettaessa nähtiin rakenteellisen jäämän (UBLGAPS) ja rakenteellisen
  perusjäämän (UBLGBPS) arvoja vuosilta 2012 ja 2017–2019 Suomelle ja Tanskalle. T1:n tulos on
  siksi osin ennakoitavissa. T2:n korjattua mittaria ei ole katsottu.
- **Jakso:** 2015–2019, ennen koronaa ja suhdanteen kääntyessä noususuuntaan.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Rakenteellinen perusjäämä, keskiarvo 2015–2019 | Tukee: Suomi < 0 ja vähintään 1 %-yks. alempi kuin Tanska ja Ruotsi. Kumoaa: Suomi ≥ Tanska tai Ruotsi. Muuten: ei ratkea |
| T2 Täsmällisyys | Sama ilman sosiaaliturvarahastojen ylijäämää (rakenteellinen perusjäämä − S1314 B9). Arvioi valtion ja kuntien rakenteellista jäämää | Tukee: Suomi ≤ −1 % ja Tanska ja Ruotsi ≥ Suomi + 2 %-yks. Kumoaa: Suomi ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:** rakenteellinen perusjäämä vuosittain 2010–2024 ja tuotantokuilu.
- **Rajaus:**
  - Rakenteellinen jäämä perustuu komission arvioon potentiaalisesta tuotannosta, ja arviota
    tarkistetaan jälkikäteen.
  - S1314:n vähentäminen on likiarvo: rahastojen ylijäämä ei ole suhdannekorjattu.

## H60 ja H61: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h60_61()`). Ei poikkeamia kirjauksesta.
- **H60 T1 täsmällisyys: ei ratkea.** Suomi 2008 → 2022–2024:
  - Valtion perusjäämä heikkeni 3,77 %-yks. BKT:sta.
  - Vanhuusmenot kasvoivat valtiolla +1,83, sosiaaliturvarahastoissa +4,77 ja paikallishallinnossa
    +1,57 (koko julkinen talous +6,17).
  - Suhde 0,49; kirjattu raja 0,5.
- **H60 kuvaileva:**
  - Valtion vanhuusmenot: 3,3 (2008), 3,8 (2022), 5,7 (2023) ja 5,9 (2024) % BKT:sta. Hyppy 2023 on
    hyvinvointialueuudistuksen rahoitussiirto.
  - Tanskassa valtion vanhuusmenot kasvoivat +0,67, Ruotsissa −0,10.
- **H60 tila:** oletus.
- **H61 T1 täsmällisyys: ei ratkea.** Rakenteellinen perusjäämä 2015–2019: Suomi −0,06, Tanska
  +2,28 ja Ruotsi +0,80 % potentiaalisesta BKT:sta. Ero Ruotsiin 0,86 jäi alle kirjatun
  1 %-yksikön.
- **H61 T2 täsmällisyys: tukee.** Ilman sosiaaliturvarahastojen ylijäämää (Suomi 1,30, Tanska 0,00
  ja Ruotsi 0,12): Suomi −1,36, Tanska +2,28 ja Ruotsi +0,68.
- **H61 tila:** ehdokas.
- **Tulkinta:**
  - Valtion alijäämä 2009–2022 ei selity ikääntymisellä: ikääntymisen menot kasvoivat pääosin
    eläkemaksuilla rahoitetuissa työeläkerahastoissa.
  - Suhdannekorjattuna valtion ja kuntien yhteenlaskettu perusjäämä oli Suomessa 2015–2019
    alijäämäinen, Tanskassa ja Ruotsissa ylijäämäinen. Alijäämä ei siis ollut pelkkä suhdanteen
    seuraus.

## H62. Valtion perusjäämän heikkeneminen johtui tulojen jäämisestä jälkeen

## H62b. Valtion perusjäämän heikkeneminen johtui menojen kasvusta

- **Kirjattu:** 30.11.2026, ennen laskentaa. Kilpailevat selitykset. Jatkoa H58–H61:lle.
- **Aineisto:** Eurostat gov_10a_main, valtio (S1311), % BKT:sta.
  - Tulot: TR.
  - Perusmenot: TE − D41PAY (menot ilman korkoja).
- **Jaksot:** lähtö 2007–2008 (keskiarvo) ja loppu 2018–2019 (keskiarvo). Kumpikin on
  noususuhdanteen vuosia ennen kriisiä tai koronaa.
- **Hajotelma:** perusjäämän muutos = ΔTR − ΔPerusmenot.
  - Tulojen osuus heikkenemisestä = −ΔTR / (−ΔPB).
  - Menojen osuus = ΔPerusmenot / (−ΔPB).

| Testi | Asetelma | H62 (tulot) | H62b (menot) |
|---|---|---|---|
| T1 Täsmällisyys | Suomen valtion perusjäämän heikkeneminen jaettuna tuloihin ja menoihin | Tukee: tulojen osuus ≥ 0,5. Kumoaa: < 0,25 | Tukee: menojen osuus ≥ 0,5. Kumoaa: < 0,25 |
| T2 Toisto | Sama Suomen ja Tanskan sekä Suomen ja Ruotsin eroille (Suomen muutos − vertailumaan muutos) | Tukee: osuus ≥ 0,5 molempiin. Kumoaa: < 0,25 molempiin | Sama menoille |

- Jos perusjäämä ei heikentynyt (−ΔPB ≤ 0), testi ei ratkea.
- **Kuvaileva:**
  - Erät tulo- ja menolajeittain: tuotannon ja tuonnin verot D2REC, tulo- ja varallisuusverot
    D5REC, sosiaaliturvamaksut D61REC, palkat D1PAY, välituotekäyttö P2, sosiaalietuudet D62PAY,
    tulonsiirrot muille julkisyhteisöille D73PAY, investoinnit P51G.
  - Loppujakso 2021–2022.
  - Reaalimuutos asukasta kohden.
- **Rajaus:**
  - BKT-osuudet muuttuvat myös, kun BKT muuttuu. Tulot seuraavat BKT:ta, menot eivät välttämättä,
    joten heikko BKT näkyy menojen osuuden kasvuna.
  - Valtion siirrot kunnille (D73PAY) kuuluvat valtion menoihin.

## H62 ja H62b: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h62()`). Ei poikkeamia kirjauksesta.
  Kuvailevaan erittelyyn lisättiin muut tulonsiirrot (D7PAY), koska D73PAY puuttuu Suomelta ja
  Tanskalta.
- **Muutokset 2007–2008 → 2018–2019,** %-yks. BKT:sta:

  | | Tulot | Perusmenot | Perusjäämä |
  |---|---|---|---|
  | Suomi | +0,1 | +2,5 | −2,4 |
  | Tanska | −1,2 | +1,4 | −2,6 |
  | Ruotsi | −1,45 | 0,0 | −1,45 |

- **H62 T1: kumoaa** (tulojen osuus −4 %). **H62b T1: tukee** (menojen osuus 104 %).
- **T2 (molemmat): ei ratkea.** Tanskan valtion perusjäämä heikkeni enemmän kuin Suomen, joten
  eroa ei ole jaettavana. Ruotsiin verrattuna tulojen osuus oli −163 % ja menojen 263 %.
- **Tilat:** H62 oletus ja H62b ehdokas.
- **Kuvaileva, Suomen erät:**
  - muut tulonsiirrot (D7PAY: valtionosuudet, siirrot Kelalle ym.) +2,75
  - tuotannon ja tuonnin verot +1,65
  - tulo- ja varallisuusverot −1,6
  - muut erät alle ±0,5.
- **Kuvaileva, reaalimuutos asukasta kohden:**

  | | BKT | Valtion tulot | Valtion perusmenot |
  |---|---|---|---|
  | Suomi | −1,4 % | −1,0 % | +9,4 % |
  | Tanska | +5,3 % | +2,2 % | +9,6 % |
  | Ruotsi | +7,7 % | +2,8 % | +7,7 % |

- **Tulkinta:**
  - BKT-osuuksina heikkeneminen johtui menoista. Asukasta kohden reaalisesti Suomen valtion menot
    kasvoivat kuitenkin samaa tahtia kuin Tanskan ja Ruotsin. Ero syntyi siitä, ettei Suomen talous
    kasvanut eikä menoja sopeutettu siihen.
  - Kirjattu rajaus (BKT:n heikkous näkyy menojen osuuden kasvuna) osoittautui olennaiseksi.
  - Verorakenne muuttui: tuloverot kevenivät ja kulutusverot kiristyivät suunnilleen yhtä paljon.

## H63. Valtion menojen kasvu tuli työttömyyteen liittyvistä menoista

## H63b. Valtion menojen kasvu tuli ikääntymiseen liittyvistä menoista

- **Kirjattu:** 30.11.2026, ennen laskentaa. Jatkoa H62:lle: valtion menot ilman korkoja kasvoivat
  2007–2008 → 2018–2019 reaalisesti 9,4 % asukasta kohden, pääosin siirtoina. Mihin tehtäviin
  kasvu meni?
- **Aineisto:** Eurostat gov_10a_exp (COFOG), valtio (S1311), TE, % BKT:sta. Muunnetaan
  reaalimuutokseksi asukasta kohden H62:n tapaan (osuus × reaali-BKT asukasta kohden,
  nama_10_pc CLV10_EUR_HAB). Siirrot muille julkisyhteisöille kuuluvat tehtäviin, joita ne
  rahoittavat.
- **Ryhmät:**
  - Työttömyyteen liittyvät (H63): työttömyys GF1005, asuminen GF1006, muu sosiaalinen syrjäytyminen
    GF1007 (toimeentulotuki).
  - Ikääntymiseen liittyvät (H63b): vanhuus GF1002, terveys GF07.
- **Mittari:** ryhmän osuus valtion menojen (ilman korkoja, GF0107 pois) reaalikasvusta jaettuna
  ryhmän osuudella lähtötason menoista. Suhde > 1 tarkoittaa, että ryhmä kasvoi muita menoja
  nopeammin.
- **Jaksot:** 2007–2008 → 2018–2019 (sama kuin H62).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Suomi: ryhmän kasvuosuus / tasoosuus | Tukee: ≥ 2,0. Kumoaa: ≤ 1,0. Muuten: ei ratkea |
| T2 Toisto | Suomen suhde miinus Tanskan ja Ruotsin suhde | Tukee: ≥ +1,0 molempiin. Kumoaa: ≤ 0 molempiin. Muuten: ei ratkea |

- **Kuvaileva:**
  - Kaikki pääluokat GF01–GF10 ja sosiaaliturvan alaluokat.
  - Yleiset siirrot julkisyhteisöjen välillä (GF0108).
  - Loppujakso 2021–2022.
- **Rajaus:**
  - Valtion menot luokitellaan tehtäviin sen mukaan, mitä siirrot rahoittavat. Yleiset
    valtionosuudet (GF0108) eivät kohdistu mihinkään tehtävään.
  - Osuudet ovat pieniä lukuja, joten suhde voi heilahtaa paljon.

## H63 ja H63b: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h63()`). Ei poikkeamia kirjauksesta.
- **Valtio, reaalimuutos asukasta kohden 2007–2008 → 2018–2019:**
  - menot ilman korkoja: Suomi +9,9 %, Tanska +9,7 % ja Ruotsi +7,5 %
  - työttömyyteen liittyvät: Suomi +65,6 %, Tanska −10,5 % ja Ruotsi +26,7 %
  - ikääntymiseen liittyvät: Suomi +11,8 %, Tanska +68,2 % ja Ruotsi +2,8 %.
- **H63 T1 täsmällisyys: tukee.** Suomen työttömyyteen liittyvien menojen osuus 5,5 %, kasvuosuus
  36,7 %; suhde 6,61.
- **H63 T2 toisto: tukee.** Suhde Tanskassa −1,07 ja Ruotsissa 3,57; erot +7,68 ja +3,04.
- **H63b T1: ei ratkea** (suhde 1,19). **H63b T2: ei ratkea** (Tanska 7,00 ja Ruotsi 0,38; erot
  −5,81 ja +0,81). Tanskan valtion terveysmenojen hyppy (0,3 → 2,55 % BKT:sta) on luokittelun
  muutos.
- **Tilat:** H63 ehdokas ja H63b oletus.
- **Kuvaileva tarkistus, koko julkinen talous (S13):** osasektorien väliset siirrot kumoutuvat.
  Vuonna 2017 toimeentulotuki siirtyi kunnilta Kelaan ja opiskelijat yleiseen asumistukeen.
  Reaalimuutos asukasta kohden:

  | | Työttömyyteen liittyvät | Ikääntymiseen liittyvät | Koulutus |
  |---|---|---|---|
  | Suomi | +22,3 % | +38,1 % | −0,6 % |
  | Tanska | +1,8 % | +20,6 % | +12,4 % |
  | Ruotsi | +14,4 % | +16,7 % | +18,4 % |

- **Tulkinta:**
  - Työttömyyteen liittyvät menot kasvoivat Suomessa selvästi muita menoja ja vertailumaita
    nopeammin. Valtion luvuissa kasvu näyttää osin luokittelun siirron takia suuremmalta kuin koko
    julkisessa taloudessa.
  - Sivuhavainto: koulutusmenot eivät kasvaneet Suomessa reaalisesti asukasta kohden, kun ne
    kasvoivat Tanskassa ja Ruotsissa. Tämä tarkentaa H59:ää, jonka BKT-osuusmittarilla koulutusmenot
    kasvoivat. Ei kirjattu testi; ehdotetaan omaksi hypoteesikseen.

## H64. Suomen koulutusmenot jäivät reaalisesti jälkeen Tanskasta ja Ruotsista

- **Kirjattu:** 30.11.2026, ennen laskentaa. H63:n sivuhavainto: koko julkisen talouden
  koulutusmenot (COFOG GF09) muuttuivat 2007–2008 → 2018–2019 reaalisesti asukasta kohden Suomessa
  −0,6 %, Tanskassa +12,4 % ja Ruotsissa +18,4 %.
- **Avoimuus:** havainto on jo nähty, joten sitä ei käytetä testinä. Testit tehdään mittareilla,
  joita ei ole katsottu.
- **Huomio:** vuonna 2017 opiskelijat siirtyivät opintotuen asumislisästä yleiseen asumistukeen.
  Jos asumislisä oli luokiteltu koulutukseen, siirto pienentää Suomen koulutusmenoja vuodesta 2017.
  Siksi T2 mittaa oppilaitosten menoja oppilasta kohden, joissa opintotuet eivät ole mukana.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto | COFOG GF09, S13, reaalimuutos asukasta kohden (H63:n tapaan), 2007–2008 → 2021–2023 (pidempi jakso) | Tukee: Suomi vähintään 8 %-yks. alempi kuin Tanska ja Ruotsi. Kumoaa: Suomi ≥ Tanska tai Ruotsi. Muuten: ei ratkea |
| T2 Täsmällisyys | Oppilaitosten menot oppilasta kohden, PPS, kaikki asteet (educ_uoe_fine09, ED1-8 tai lähin yhteinen kokonaisluokka); muutos ensimmäisestä yhteisestä vuodesta viimeiseen, deflatoituna HICP:llä | Tukee: Suomen muutos vähintään 8 %-yks. alempi kuin Tanskan ja Ruotsin. Kumoaa: Suomi ≥ Tanska tai Ruotsi. Muuten: ei ratkea |

- **Kuvaileva:**
  - Asteittain: perus-, toinen ja korkea-aste.
  - Koulutusmenojen alaluokat (GF0901–GF0904).

## H65. Asumistuen ja toimeentulotuen kasvu johtui pitkittyneestä työttömyydestä

- **Kirjattu:** 30.11.2026, ennen laskentaa. Kilpailija: asumiskustannusten nousu.
- **Aineisto:**
  - Menot: S13, asuminen GF1006 + muu sosiaalinen syrjäytyminen GF1007, reaalisesti asukasta
    kohden.
  - Pitkäaikaistyöttömät: une_ltu_a, LTU, tuhatta, 15–74.
  - Vuokrat: HICP CP041 suhteessa CP00 (prc_hicp_aind, INX_A_AVG).
- **Asetelma:** vuosimuutokset 2009–2019 (log-muutokset). Vuoden 2017 muutos jätetään pois
  (toimeentulotuki Kelaan ja opiskelijat yleiseen asumistukeen).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos–vaste | Menojen muutos vs. pitkäaikaistyöttömien määrän muutos, Pearson r, permutaatio-p | Tukee: r ≥ 0,5 ja p < 0,05. Kumoaa: r ≤ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | r(pitkäaikaistyöttömät) − r(reaalivuokrat) | Tukee: ≥ 0,3. Kumoaa: ≤ 0. Muuten: ei ratkea |

- **Kuvaileva:**
  - Tasot vuosittain.
  - Sama Ruotsille ja Tanskalle.
- **Rajaus:**
  - Vain kymmenen vuosimuutosta, joten testi on heikko.
  - Etuuksien tasomuutokset (esimerkiksi asumistuen uudistus 2015) näkyvät satunnaisvaihteluna.

## H64 ja H65: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h64_65()`).
- **Poikkeamat:**
  - H64 T2: kokonaisluokka on ED02-8 (ED1-8 puuttuu). Menot deflatoitiin kansallisessa valuutassa
    HICP:llä PPS:n sijaan, koska PPS sisältää maiden suhteellisen hintatason muutokset.
  - H65: une_ltu_a (THS_PER) alkaa Suomelle ja Tanskalle 2009, joten vuosimuutokset ovat 2010–2019
    (ilman 2017).
- **H64 T1 toisto: ei ratkea.** Koulutusmenot (GF09, S13), reaalimuutos asukasta kohden
  2007–2008 → 2021–2023: Suomi +0,9 %, Tanska +3,5 % ja Ruotsi +15,1 %.
- **H64 T2 täsmällisyys: kumoaa.** Oppilaitosten menot oppilasta kohden, reaalimuutos 2012 → 2023:
  Suomi +0,4 %, Tanska −4,2 % ja Ruotsi +7,7 %.
- **H64 kuvaileva, asteittain** (Suomi / Tanska / Ruotsi):
  - perusaste +15,1 / 0,0 / +18,7
  - toinen aste −5,9 / −23,8 / +6,9
  - korkea-aste −28,8 / +27,1 / −1,8 %.
- **H64 tila:** oletus. H63:n sivuhavainto (2007–2019) ei kestänyt Tanskan osalta.
- **H65 T1 annos–vaste: ei ratkea.** r = +0,21 (p = 0,27).
- **H65 T2 täsmällisyys: kumoaa.** r(vuokrat) = +0,29; erotus −0,08. Tanskassa r = +0,60 ja +0,41,
  Ruotsissa +0,26 ja +0,26.
- **H65 kuvaileva:** menot 2008 = 100 → 2015 149 → 2016 200 → 2019 186 (Suomi).
- **H65 tila:** oletus.
- **Tulkinta:**
  - Koulutusmenojen jälkeen jääminen pätee Ruotsiin verrattuna, ei Tanskaan. Selvin yksittäinen
    havainto on Suomen korkea-asteen opiskelijakohtaisten menojen lasku (−29 %), joka on kuvaileva.
  - Asumistuen ja toimeentulotuen menojen kasvua ei voi vuositasolla yhdistää pitkäaikaistyöttömyyteen
    eikä vuokriin. Suurin hyppy (2016) viittaa etuus- tai luokittelumuutokseen.

## H66. Vientimarkkinaosuuksien kehitys selittää maiden kasvuerot 2010-luvulla

- **Kirjattu:** 30.11.2026, ennen laskentaa. Lukijan kommentista: Tanskan talousmenestyksen
  avaimet löytyvät vientimarkkinoilta.
- **Aineisto:**
  - Eurostat tipsex10: maailman vientimarkkinaosuuden muutos, tavarat ja palvelut (GS), 3 vuoden
    %-muutos. Muutos 2010 → 2019 ketjutetaan kolmesta jaksosta, jotka päättyvät vuosiin 2013, 2016
    ja 2019.
  - Reaali-BKT asukasta kohden: nama_10_pc CLV10_EUR_HAB, 2010 → 2019.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto | EU- ja ETA-maat, joista molemmat tiedot: markkinaosuuden muutos vs. BKT/as. kasvu, Spearman ρ, permutaatio-p | Tukee: ρ ≥ 0,4 ja p < 0,05. Kumoaa: ρ ≤ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Suomen markkinaosuuden muutos vs. Tanska ja Ruotsi | Tukee: Suomi vähintään 10 %-yks. heikompi kuin molemmat. Kumoaa: Suomi ≥ jompikumpi. Muuten: ei ratkea |

- **Rajaus:**
  - Vienti on osa BKT:ta, joten yhteys on osin mekaaninen. Markkinaosuus vakioi maailmankysynnän,
    mikä lieventää tätä.
  - Pieniä ja poikkeuksellisia maita (Irlanti) ei poisteta; järjestyskorrelaatio vaimentaa niiden
    vaikutusta.

## H67. Tanskan panostusalat (lääkkeet, sähkölaitteet, koneet) vetivät kasvua enemmän kuin vastaavat alat Suomessa

- **Kirjattu:** 30.11.2026, ennen laskentaa. Lukijan kommentista: onnistuneet panostukset
  kasvaville toimialoille.
- **Aineisto:**
  - nama_10_a64: arvonlisä (B1G, CLV15_MEUR).
  - nama_10_a64_e: työlliset (EMP_DC, THS_PER).
  - Toimialat: lääkkeet C21, sähkölaitteet C27 ja koneet C28 (tuulivoima kuuluu pääosin näihin).
  - Jakso 2010 → 2023. Ruotsilta puuttuu C21, joten Ruotsi on mukana vain kuvailevana (C27–C28).
- **Mittari:** alojen kontribuutio = (alojen arvonlisä 2023 − 2010) / koko talouden arvonlisä
  2010, %. Ketjutetut volyymit eivät ole tarkasti summautuvia, joten tulos on likiarvo.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kontribuutio, Tanska − Suomi | Tukee: ≥ +2 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |
| T2 Toisto | Alojen työllisten muutos %, Tanska − Suomi | Tukee: ≥ +20 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |

- **Kuvaileva:**
  - Toimialoittain.
  - Alojen osuus koko kasvusta.
  - Ruotsi C27–C28.
- **Rajaus:**
  - Testi mittaa alojen kehitystä, ei sitä, johtuiko se julkisista panostuksista.
  - Novo Nordiskin ulkomainen tuotanto ei näy Tanskan arvonlisässä.

## H66 ja H67: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h66_67()`). Ei poikkeamia kirjauksesta.
  H66:ssa on mukana 27 maata; Norjalta, Islannilta ja Sveitsiltä puuttui jokin tieto.
- **H66 T1 toisto: tukee.** ρ = +0,66 (p < 0,001).
  - Kuvaileva: vanhat EU-maat ja Pohjoismaat (14 maata) ρ = +0,22.
- **H66 T2 täsmällisyys: ei ratkea.** Markkinaosuuden muutos 2010 → 2019: Suomi −14,4 %, Tanska
  −5,6 % ja Ruotsi −10,4 %. BKT asukasta kohden: +5,4 / +11,5 / +9,9 %.
- **H66 tila:** ehdokas.
- **H67 T1 täsmällisyys: tukee.** Kontribuutio 2010 → 2023: Tanska +10,46 ja Suomi +0,76 %;
  erotus +9,7.
  - Tanskan lääketeollisuuden arvonlisä +414,7 % ja kontribuutio +10,24.
  - Sähkölaitteet +0,08 ja koneet +0,14.
  - Koko arvonlisä: Tanska +25,5 % ja Suomi +7,9 %.
  - Ilman lääketeollisuutta: Tanska +15,7 % ja Suomi +7,8 %.
- **H67 T2 toisto: ei ratkea.** Työlliset: Tanska 80,3 → 101,4 tuhatta (+26 %), Suomi
  66,2 → 77,2 tuhatta (+17 %). Lääketeollisuudessa Tanska 17,6 → 33,9 tuhatta.
- **H67 tila:** ehdokas.
- **Tulkinta:**
  - Vientimarkkinaosuus ja kasvu kulkevat Euroopassa yhdessä, mutta yhteys syntyy pääosin
    kiinniottajamaista. Kaikki Pohjoismaat menettivät osuuttaan.
  - Tanskan "panostusalojen" kasvu on käytännössä lääketeollisuutta (Novo Nordisk): noin
    kaksi viidesosaa Tanskan arvonlisän kasvusta mutta vähän työpaikkoja. Tuulivoiman alat eivät
    erotu.
  - Ilman lääketeollisuuttakin Tanska kasvoi noin kaksi kertaa Suomen tahtia, joten Tanskan etu
    ei ole yhden yrityksen varassa.

## H68. Tanskan kasvuetu lääketeollisuuden ulkopuolella syntyi markkinapalveluista

## H68b. Tanskan kasvuetu lääketeollisuuden ulkopuolella syntyi teollisuudesta

- **Kirjattu:** 30.11.2026, ennen laskentaa. Kilpailevat selitykset. Jatkoa H67:lle: ilman
  lääketeollisuutta Tanskan arvonlisä kasvoi 2010 → 2023 15,7 % ja Suomen 7,8 %. Missä ero syntyi?
- **Aineisto:** nama_10_a64, B1G, CLV15_MEUR, 2010 → 2023.
- **Kontribuutio:** (alan arvonlisä 2023 − 2010) / (koko arvonlisä 2010 − lääketeollisuus 2010), %.
  Ketjutetut volyymit eivät ole tarkasti summautuvia.
- **Ryhmät:**
  - Markkinapalvelut (H68): kauppa, kuljetus ja majoitus G–I; informaatio J; rahoitus K;
    asiantuntija- ja hallintopalvelut M_N; muut palvelut R–U.
  - Teollisuus (H68b): B–E ilman lääketeollisuutta (C21).
  - Muut, vain kuvailevana: maatalous A, rakentaminen F, asuminen L, julkiset palvelut O–Q.
- **Mittari:** ryhmän osuus kontribuutioiden erosta Tanska − Suomi.

| Testi | Asetelma | H68 (markkinapalvelut) | H68b (teollisuus) |
|---|---|---|---|
| T1 Täsmällisyys | Osuus erosta Tanska − Suomi | Tukee: ≥ 0,5. Kumoaa: < 0,25 | Sama teollisuudelle |
| T2 Toisto | Sama Ruotsi − Suomi (Ruotsin lääketeollisuus ei ole saatavilla, joten Ruotsi koko taloudella ja Suomi ilman C21:tä) | Tukee: ≥ 0,5. Kumoaa: < 0,25 | Sama |

- **Kuvaileva:**
  - Kaikki ryhmät.
  - Jakso 2010 → 2019 erikseen.
  - Työllisten muutos ryhmittäin.

## H68 ja H68b: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h68()`). Ei poikkeamia kirjauksesta.
- **Kontribuutiot 2010 → 2023,** ilman lääketeollisuutta, %-yks. (Suomi / Tanska / Ruotsi):
  - markkinapalvelut +5,88 / +12,35 / +19,18
  - teollisuus −1,80 / −1,20 / +2,32
  - rakentaminen −1,16 / +0,99 / +1,46
  - asuminen +3,58 / +3,03 / +2,70
  - julkiset palvelut +1,25 / +1,35 / +1,11
  - maatalous +0,20 / −0,22 / +0,30.
- **H68 T1: tukee** (markkinapalvelujen osuus erosta Tanskaan 77 %). **H68 T2: tukee** (Ruotsiin
  70 %).
- **H68b T1: kumoaa** (teollisuuden osuus 7 %). **H68b T2: kumoaa** (22 %).
- **Tilat:** H68 ehdokas ja H68b kumottu.
- **Kuvaileva, markkinapalvelut** (Suomi / Tanska): kauppa, kuljetus ja majoitus −0,93 / +5,91;
  informaatio +3,33 / +3,46; rahoitus +0,82 / −0,76; asiantuntija- ja hallintopalvelut
  +2,43 / +3,52.
- **Kuvaileva, G–I eriteltynä** (Tanska / Suomi):
  - merikuljetus +1,72 / −0,05
  - tukkukauppa +2,23 / −0,41
  - vähittäiskauppa +0,84 / +0,30
  - autokauppa +0,72 / +0,12
  - majoitus ja ravitsemus +0,50 / −0,03.
- **Kuvaileva, 2010 → 2019:** markkinapalvelut Suomi +4,61 ja Tanska +8,88.
- **Tulkinta:**
  - Tanskan kasvuetu lääketeollisuuden ulkopuolella syntyi palveluissa, ei teollisuudessa.
  - Siitä osa on vientiä: merikuljetus ja tukkukauppa, johon voi sisältyä ulkomailla tapahtuvaa
    kauppaa.
  - Osa on kotimarkkinoiden palveluja: vähittäiskauppa, autokauppa ja majoitus.
  - Kuvio toistaa Suomen ja Ruotsin vertailun (H26–H29).

## H69. Tanskan tukkukaupan kasvu oli pääosin ulkomailla tapahtuvaa kauppaa (merchanting)

- **Kirjattu:** 30.11.2026, ennen laskentaa. Jatkoa H68:lle: Tanskan tukkukauppa (G46) lisäsi
  arvonlisää 2,2 %-yks. 2010 → 2023. Merchanting tarkoittaa, että tanskalainen yritys ostaa ja
  myy tavaran ulkomailla, eikä tavara käy Tanskassa. Kate kirjautuu Tanskan vienniksi ja
  tukkukaupan arvonlisäksi, mutta työllistää Tanskassa vähän.
- **Aineisto:**
  - Merchanting, nettovienti: bop_c6_a, G2, BAL, milj. €.
  - Tukkukaupan arvonlisä (käyvin hinnoin): nama_10_a64, G46, CP_MEUR.
  - Työlliset: nama_10_a64_e, G46, EMP_DC.
  - Volyymit: nama_10_a64, G46, CLV15_MEUR.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Tanska: merchanting-nettoviennin muutos / tukkukaupan arvonlisän muutos (käyvin hinnoin), 2010 → 2023 | Tukee: ≥ 0,5. Kumoaa: < 0,25. Muuten: ei ratkea |
| T2 Täsmällisyys | Tanska: tukkukaupan reaalisen arvonlisän kasvu miinus työllisten kasvu (%-yks.), 2010 → 2023. Merchanting kasvattaa arvonlisää lisäämättä työtä | Tukee: ≥ 30. Kumoaa: ≤ 10. Muuten: ei ratkea |

- **Kuvaileva:**
  - Sama Suomelle ja Ruotsille.
  - Merchanting % BKT:sta vuosittain.
  - Merikuljetus (SC1, Tanskalle 2015–).
- **Rajaus:**
  - Merchanting-nettovienti ja tukkukaupan arvonlisä eivät ole täysin sama asia. Kate sisältää
    välituotekäyttöä, ja osa merchantingista voi kirjautua muille toimialoille, esimerkiksi
    lääketeollisuuden pääkonttoreille.
  - Osuus voi siksi ylittää yhden.

## H69: tulos

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h69()`). Ei poikkeamia kirjauksesta.
- **T1 täsmällisyys: tukee.** Tanska 2010 → 2023:
  - merchanting-nettovienti 3 716 → 9 717 milj. €
  - tukkukaupan arvonlisä 16 128 → 27 364 milj. € (käyvin hinnoin)
  - osuus 0,53.
- **T2 täsmällisyys: kumoaa.** Tanskan tukkukauppa: reaalinen arvonlisä +25,0 %, työlliset +18,8 %
  (167,6 → 199,2 tuhatta); erotus +6,1 %-yks.
- **Tila:** ristiriitainen.
- **Kuvaileva:**
  - Suomi: merchanting 0 → 1 649 milj. €; tukkukaupan reaalinen arvonlisä −9,4 % ja työlliset
    −2,2 %.
  - Ruotsi: merchanting 1,54 → 3,49 % BKT:sta; reaalinen arvonlisä +33,0 % ja työlliset +7,7 %.
  - Merikuljetuksen nettovienti 2023: Tanska 3,75 % ja Suomi −0,74 % BKT:sta.
- **Tulkinta:**
  - Merchanting kasvoi Tanskassa paljon ja vastaa noin puolta tukkukaupan arvonlisän kasvusta.
  - Tukkukauppa kuitenkin myös työllisti lähes arvonlisän tahtia, joten kasvu ei ollut pelkkää
    ulkomailla tapahtuvaa kirjanpitoa.

## H70. Suomella on suhteellinen etu teollisen puurakentamisen viennissä

## H70b. Suomen puurakentamisen vienti kasvoi kilpailijamaita nopeammin

## H70c. Suomen puutuoteviennin jalostusaste nousi kohti rakentamisen tuotteita

- **Kirjattu:** 30.11.2026, ennen laskentaa. Käyttäjän pyyntö: testataan teollinen puurakentaminen
  vientinä. Aiemmin keskusteltiin vientimallista, jossa Suomi toimittaa kokonaisia kaupunginosia.
- **Aineisto:** Eurostat Comext DS-045409, vienti (flow 2) maailmaan (WORLD), euroa, vuodet
  2012–2024.
- **Tuotteet** (HS4/HS6, pysyvät koodit):
  - Puurakentamisen tuotteet: 940610 (puiset tehdasvalmisteiset rakennukset), 4418 (rakennuspuusepän
    tuotteet: liimapuu, CLT, ikkunat, ovet) ja 4412 (vaneri ja LVL).
  - Vertailu: 4407 (sahatavara), kokonaisvienti TOTAL.
- **Vertailumaat:** Ruotsi, Viro, Latvia, Itävalta, Saksa ja Puola. EU27 on RCA:n perusta (EU27:n
  vienti maailmaan).
- **RCA (Balassa):** (maan puurakentamisvienti / maan kokonaisvienti) / (EU27:n
  puurakentamisvienti / EU27:n kokonaisvienti).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| H70 T1 Täsmällisyys | Suomen RCA, keskiarvo 2022–2024 | Tukee: ≥ 1,5. Kumoaa: < 1,0. Muuten: ei ratkea |
| H70 T2 Ajoitus | Suomen RCA 2012–2014 → 2022–2024 | Tukee: nousu ≥ 10 %. Kumoaa: lasku. Muuten: ei ratkea |
| H70b T1 Toisto | Puurakentamisviennin arvon kasvu 2012–2014 → 2022–2024, Suomi vs. vertailumaat | Tukee: Suomi ≥ vertailumaiden mediaani. Kumoaa: Suomi heikoin. Muuten: ei ratkea |
| H70c T1 Täsmällisyys | Suomi: puurakentamisvienti / sahatavaravienti, 2012–2014 → 2022–2024 | Tukee: nousu ≥ 10 %. Kumoaa: lasku. Muuten: ei ratkea |

- **Kuvaileva:**
  - Tuoteryhmittäin.
  - Kohdemaat 2022–2024 (kymmenen suurinta) ja lähimarkkinoiden osuus (Itämeren ja Pohjanmeren
    maat: SE, NO, DK, DE, NL, BE, UK, PL, EE, LV, LT, FR).
  - Puiset tehdasvalmisteiset rakennukset (940610) maittain, Viro mukaan lukien.
- **Rajaus:**
  - 4412 sisältää vaneria myös muuhun kuin rakentamiseen, esimerkiksi ajoneuvoihin.
  - 940610 sisältää myös saunat, pihavarastot ja hirsitalot.
  - Arvot ovat käyvin hinnoin, joten hintojen nousu (2021–2022) näkyy kasvuna.
  - Kokonaisten kaupunginosien järjestelmätoimituksia ei voi erottaa tullitilastosta.

## H70–H70c: tulokset

- **Laskettu:** 30.11.2026 (scripts/naytto/build.py, `h70()`). Ei poikkeamia kirjauksesta. EU27
  laskettiin jäsenmaiden summana.
- **H70 T1 täsmällisyys: tukee.** Suomen RCA 2022–2024 = 5,36. Vertailu: Viro 25,47, Latvia
  13,72, Itävalta 4,50, Puola 2,80, Ruotsi 1,12 ja Saksa 0,53.
- **H70 T2 ajoitus: kumoaa.** Suomen RCA 6,34 → 5,36 (−15 %).
- **H70 tila:** ristiriitainen.
- **H70b T1 toisto: ei ratkea.** Kasvu 2012–2014 → 2022–2024: Suomi +32,7 %, Viro +329,8 %,
  Latvia +117,6 %, Itävalta +56,1 %, Ruotsi +14,1 %, Saksa +53,3 % ja Puola +133,5 %; mediaani
  +86,8 %.
- **H70b tila:** oletus.
- **H70c T1 täsmällisyys: kumoaa.** Suomen puurakentamisvienti / sahatavaravienti 0,49 → 0,43
  (Viro 1,26 → 3,62).
- **H70c tila:** oletus.
- **Kuvaileva, vienti tuoteryhmittäin 2022–2024** (milj. € vuodessa; puurakennukset / 4418 /
  vaneri ja LVL):
  - Suomi 62 / 236 / 617
  - Viro 419 / 422 / 238
  - Ruotsi 65 / 348 / 46
  - Itävalta 63 / 1 659 / 296.
  - Valmiiden puurakennusten viennin kärki EU:ssa: Viro 419, Liettua 190, Puola 155, Saksa 100,
    Belgia 98 ja Latvia 79.
- **Kuvaileva, Suomen kohdemaat:** Japani 18,5 %, Saksa 13,7 %, Ruotsi 10,4 %, Iso-Britannia 9,3 %,
  Alankomaat 6,4 % ja Yhdysvallat 6,2 %. Itämeren ja Pohjanmeren maiden osuus 57,1 %.
- **Tulkinta:**
  - Suomen etu puurakentamisen viennissä on todellinen mutta kaventuva, ja se on materiaaleissa
    (vaneri, LVL), ei valmiissa rakennuksissa.
  - Tehdasvalmisteisten puurakennusten vienti on kasvanut naapureissa, erityisesti Virossa.
  - Jalostusaste ei ole noussut.

## H71–H74b: rakenteet kuntotestien erojen takana (kirjattu 1.12.2026)

Kuntotestit kertovat, missä Pohjoismaat eroavat, mutta neljä maata ei riitä rakenteen ja tuloksen
erottamiseen. Nämä hypoteesit testaavat rakenteellisia selityksiä laajemmalla maajoukolla tai
ajallisella vaihtelulla. Kirjattu ennen laskentaa; tulokset lisätään loppuun.

### H71: aktiiviset palvelut nopeuttavat paluuta töihin

- **Väite:** kun työttömyysmenoista suurempi osa käytetään aktiivisiin palveluihin
  (työnvälitys, koulutus, koulutustuki), työttömät siirtyvät nopeammin töihin.
- **Suhde aiempaan:** H53 T2 testasi tasoja maiden välillä 2010–2019 (ei ratkea). Tämä testi
  käyttää maiden sisäistä muutosta, joten maiden pysyvät erot eivät vaikuta.
- **Aineisto:** spr_exp_fun (aktiiviset KND_PSJOB, KND_VT, CASH_P_VT_ALL, CASH_LUMP_VT_ALL;
  passiiviset CASH_P_UNE_FULL, CASH_P_UNE_PART; MIO_PPS), lfsi_long_q UNE_EMP (vuosikeskiarvo
  neljänneksistä), une_rt_a (15–74). Maat: EU27 + NO, IS, CH, joilla tiedot ovat saatavilla.
- **Aktiivisten osuus** = aktiiviset / (aktiiviset + passiiviset) × 100.
- **Jaksot:** 2010–2012 ja 2017–2019. Koronavuodet jätetään pois, koska lyhennetyn työajan
  etuudet paisuttivat passiivisia menoja.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| H71 T1 Annos | Maiden välillä: aktiivisten osuuden muutos vs. työhön siirtymisen muutos 2010–2012 → 2017–2019, osittainen Spearman (työttömyysasteen muutos vakioitu), permutaatio 5 000 | Tukee: ρ ≥ 0,3 ja p < 0,05. Kumoaa: ρ ≤ 0. Muuten: ei ratkea |
| H71 T2 Ajoitus | Paneeli 2010–2019: aktiivisten osuuden vuosimuutos vuonna t vs. työhön siirtymisen vuosimuutos vuonna t+1, maa- ja vuosikeskiarvot poistettu, Pearson, permutaatio vuosien sisällä 5 000 | Tukee: r ≥ 0,15 ja p < 0,05. Kumoaa: r ≤ 0. Muuten: ei ratkea |

### H72: sitova julkisen talouden kehikko pitää perusjäämän positiivisena

- **Väite:** maat, jotka ottivat käyttöön sitovan nimellisen menokaton ja koko julkista taloutta
  koskevan jäämätavoitteen, pitävät suhdanteen mukaan oikaistun perusjäämän parempana kuin Suomi,
  myös hyvinä vuosina.
- **Kirjatut käyttöönotot (ennen laskentaa):** Ruotsi 1997 (menokatto) ja 2000 (ylijäämätavoite);
  Tanska 2014 (budjettilaki: menokatot ja rakenteellisen alijäämän raja 0,5 %). Suomen kehysmenettely
  (2003) on reaalinen, eikä se kata koko julkista taloutta; Suomi on vertailukohta. Norja jätetään
  pois, koska öljyrahaston sääntö koskee eri asiaa.
- **Aineisto:** AMECO UBLGBP (suhdannekorjattu perusjäämä, % potentiaalisesta BKT:sta), AVGDGP
  (tuotantokuilu). Pyynnöt EU:n ja IMF:n sääntötietokantoihin eivät onnistu tästä ympäristöstä,
  joten maiden välistä sääntöindeksiä ei käytetä.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| H72 T1 Luonnollinen koe | Tanskan budjettilaki 2014: suhdannekorjatun perusjäämän muutos 2010–2013 → 2015–2019, Tanska miinus Suomi | Tukee: ≥ +1,0 %-yks. Kumoaa: ≤ 0. Muuten: ei ratkea |
| H72 T2 Täsmällisyys | Hyvät vuodet (tuotantokuilu > 0) 2001–2024: suhdannekorjatun perusjäämän keskiarvo Ruotsissa (sääntö voimassa koko jakson) ja Tanskassa (vuodesta 2014) vs. Suomi samoina hyvinä vuosina | Tukee: molemmat ≥ 1,0 %-yks. Suomea paremmat. Kumoaa: kumpikin enintään Suomen tasolla. Muuten: ei ratkea |

- **Rajaus:** kaksi maata ja yksi kehikko kummassakin. Tanska vahvisti julkista talouttaan jo
  ennen vuotta 2014, joten T1:n ennakkotrendi kirjataan kuvailevana.

### H73: eläkejärjestelmän kirjaus selittää kotitalouksien varallisuuseron

- **Väite (kirjanpidon tarkistus, ei syytesti):** Suomen kotitalouksien pieni
  nettorahoitusvarallisuus (kotitalouksien kuntotesti 2b) johtuu suurelta osin siitä, että
  työeläkevarat kirjataan sosiaaliturvarahastoille (S1314).
- **Aineisto:** nasa_10_ki NFW_S14_S15 (% kotitalouksien tuloista), nasa_10_f_bs S1314 BF90
  (sosiaaliturvarahastojen nettorahoitusvarallisuus, NCO, milj. €), nasa_10_nf_tr S14_S15 B6G
  (milj. €). Kaikille maille sama oikaisu: NFW + 100 × S1314 BF90 / B6G. Taso 2022–2024.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| H73 T1 Täsmällisyys | Suomen ero muiden Pohjoismaiden mediaaniin ennen ja jälkeen oikaisun | Tukee: ero kapenee vähintään puoleen. Kumoaa: ero kapenee alle neljänneksen. Muuten: ei ratkea |
| H73 T2 Toisto | Suomen sija EU-maiden joukossa ennen ja jälkeen oikaisun | Tukee: Suomi nousee EU:n ylempään puoliskoon. Kumoaa: sija ei nouse. Muuten: ei ratkea |

### H74: kotitaloudet säästivät, koska asuntoinvestoinnit vähenivät

- **Havainto:** Suomen kotitalouksien bruttosäästämisaste nousi 2012–2014 → 2022–2024, vaikka
  reaalitulot kasvoivat lähes naapurien tahtiin ja kulutus ei (kotitalouksien kuntotesti).
- **Väite:** bruttosäästämisaste nousi, koska kotitaloudet investoivat vähemmän asuntoihin.
- **Aineisto:** nasa_10_ki SRG_S14_S15 ja IRG_S14_S15 (bruttoinvestointiaste, % tuloista).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| H74 T1 Täsmällisyys | Suomi 2012–2014 → 2022–2024: investointiasteen muutos verrattuna säästämisasteen muutokseen | Tukee: investointiaste laski vähintään puolet säästämisasteen noususta. Kumoaa: investointiaste nousi. Muuten: ei ratkea |
| H74 T2 Toisto | EU-maat: säästämisasteen muutos vs. investointiasteen muutos samoilla jaksoilla, Spearman, permutaatio 5 000 | Tukee: ρ ≤ −0,3 ja p < 0,05. Kumoaa: ρ ≥ 0. Muuten: ei ratkea |

### H74b: kotitaloudet säästivät varovaisuudesta (kilpaileva selitys)

- **Väite:** säästämisaste seuraa kotitalouksien työttömyyspelkoa.
- **Aineisto:** ei_bsco_m BS-UE-NY (kuluttajien työttömyysodotukset, saldoluku, kausitasoitettu,
  vuosikeskiarvo), nasa_10_ki SRG_S14_S15. Vuodet 2000–2024 ilman vuosia 2020–2021, jolloin
  sulut pakottivat säästämään.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| H74b T1 Ajoitus | Suomi: vuosimuutokset, työttömyysodotukset vs. säästämisaste samana vuonna, Spearman, permutaatio 5 000 | Tukee: ρ ≥ 0,3 ja p < 0,05. Kumoaa: ρ ≤ 0. Muuten: ei ratkea |
| H74b T2 Toisto | Sama Ruotsissa ja Tanskassa | Tukee: molemmissa ρ > 0 ja ainakin toisessa p < 0,05. Kumoaa: molemmissa ρ ≤ 0. Muuten: ei ratkea |

- **Ei testata nyt:** vaihtuvakorkoisten asuntolainojen osuus (korkojen nousun nopea vaikutus
  lyhennyksiin). Lainojen korkosidonnaisuudesta ei ole tässä ympäristössä saatavilla
  maavertailukelpoista aineistoa.

## H71–H74b: tulokset

- **Laskettu:** 1.12.2026 (scripts/naytto/build.py, `h71_74()`).
- **Tulkinnat ja poikkeamat:**
  - **H71:** mukana 26 maata (T1) ja 28 maata (T2). Islanti on mukana, vaikka sen aktiiviset
    menot ovat ESSPROS:ssa lähes nolla (vrt. H53). Kroatian osuus nousi 8 prosentista 37
    prosenttiin, mikä voi olla luokitusmuutos. Kumpaakaan ei poistettu.
  - **H72 T2:** "hyvät vuodet" tulkittiin vuosiksi, joina tuotantokuilu on positiivinen sekä
    vertailumaassa että Suomessa. Herkkyystarkistus (vertailumaan omat hyvät vuodet): Ruotsi −0,1
    %-yks. (13 vuotta), Tanska +4,4 %-yks. (2017 ja 2021). Tulos ei muutu.
  - **H73:** Norjalta puuttuu kotitalouksien nettorahoitusvarallisuus ja Maltalta
    sosiaaliturvarahastojen tase. Muiden Pohjoismaiden mediaani on siksi Ruotsin ja Tanskan
    keskiarvo.
- **H71 T1 annos: ei ratkea.** Osittainen ρ = +0,26 (p = 0,10); ilman vakiointia ρ = +0,18.
  Aktiivisten palvelujen osuus ja työhön siirtyminen 2010–2012 → 2017–2019:
  - Suomi 17,6 → 9,2 %, töihin 26,9 → 29,5 %
  - Ruotsi 60,1 → 62,5 %, 26,1 → 27,0 %
  - Tanska 47,1 → 43,7 %, 32,6 → 36,6 %
  - Norja 40,1 → 40,5 %, 30,7 → 26,9 %.
- **H71 T2 ajoitus: kumoaa.** r = −0,06 (p = 0,81), 237 maa-vuotta.
- **H71 tila:** oletus.
- **H72 T1 luonnollinen koe: tukee.** Suhdannekorjattu perusjäämä 2010–2013 → 2015–2019: Tanska
  +1,5 → +2,6, Suomi +0,3 → −0,1; ero +1,4 %-yks. Ennakkotrendi 2006–2009 → 2010–2013 (Tanska
  miinus Suomi) +1,1 %-yks.
- **H72 T2 täsmällisyys: ei ratkea.** Yhteiset hyvät vuodet: Ruotsi −0,1 %-yks. Suomea parempi
  (8 vuotta; Ruotsi +2,1, Suomi +2,2), Tanska +2,5 %-yks. (vain 2017).
- **H72 tila:** ehdokas.
- **H73 T1 täsmällisyys: ei ratkea.** Nettorahoitusvarallisuus, % kotitalouksien tuloista: Suomi
  128 → oikaistuna 289; Ruotsi 445 → 510; Tanska 541 → 541. Ero muiden Pohjoismaiden mediaaniin
  kapeni 35 %.
- **H73 T2 toisto: tukee.** Suomen sija EU:ssa 22./26 → 7./25.
- **H73 tila:** ehdokas.
- **H74 T1 täsmällisyys: tukee.** Suomi: säästämisaste 8,8 → 11,2 % (+2,4), investointiaste
  11,6 → 10,0 % (−1,7).
- **H74 T2 toisto: kumoaa.** 26 EU-maata, ρ = +0,26 (p = 0,90).
- **H74 tila:** ristiriitainen.
- **H74b T1 ajoitus: ei ratkea.** Suomi ρ = +0,13 (p = 0,26), 22 vuosimuutosta.
- **H74b T2 toisto: ei ratkea.** Ruotsi ρ = +0,03 (p = 0,44), Tanska ρ = +0,18 (p = 0,21).
- **H74b tila:** oletus.
- **Tulkinta:**
  - Aktiivisten palvelujen osuus ei tässä aineistossa selitä työhön siirtymisen eroja. Ero
    naapureihin on todellinen, mutta sen vaikutusta ei voitu osoittaa.
  - Ruotsin kehikko ei näy hyvinä vuosina: Suomen perusjäämä oli yhtä hyvä. Ero syntyy huonojen
    vuosien jälkeen (vrt. H58). Tanskan tulos sopii budjettilakiin, mutta ennakkotrendi heikentää
    sitä.
  - Eläkekirjaus selittää Suomen aseman EU:ssa mutta vain kolmanneksen erosta naapureihin.
  - Suomen säästämisen nousu kulki yhdessä asuntoinvestointien laskun kanssa, mutta kuvio ei
    toistu muissa maissa. Työttömyyspelko ei näy säästämisessä.

## H75: Suomessa kriisin alijäämä jää pysyväksi (kirjattu 2.12.2026)

- **Tausta:** H72:ssa Suomen suhdannekorjattu perusjäämä oli hyvinä vuosina yhtä hyvä kuin
  Ruotsin. H58:ssa valtion velka kasvoi perusalijäämistä. Jäljelle jää selitys, että ero syntyy
  kriisien jälkeen: alijäämä ei palaa kriisiä edeltävälle tasolle.
- **Väite:** suhdannekorjattu perusjäämä heikkeni Suomessa kriisin jälkeen pysyvästi enemmän kuin
  Ruotsissa ja Tanskassa.
- **Mittari:** suhdannekorjattu perusjäämä ilman sosiaaliturvarahastoja, % BKT:sta = AMECO UBLGBP
  miinus sosiaaliturvarahastojen nettoluotonanto (Eurostat gov_10a_main S1314 B9, % BKT:sta), kuten
  H61:ssä. Työeläkerahastojen ylijäämän pieneneminen väestön ikääntyessä ei siis näy Suomen
  heikkenemisenä.
- **Pysyvä menetys:**
  - kriisi 2009: keskiarvo 2014–2016 miinus keskiarvo 2005–2007
  - kriisi 2020: keskiarvo 2023–2024 miinus keskiarvo 2017–2019.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| H75 T1 Täsmällisyys | Kriisi 2009: Suomen pysyvä menetys vs. Ruotsi ja Tanska | Tukee: Suomen menetys on vähintään 1,0 %-yks. suurempi kuin kummankin. Kumoaa: Suomen menetys on enintään toisen maan menetyksen suuruinen. Muuten: ei ratkea |
| H75 T2 Toisto | Kriisi 2020, sama vertailu | Sama sääntö |
| H75 T3 Toisto | Kriisi 2009: Suomen menetyksen sija EU27-maiden joukossa (suurin menetys = 1.) | Tukee: Suomi suurimman menetyksen neljänneksessä. Kumoaa: Suomi mediaanin alapuolella (pienempi menetys kuin puolella maista). Muuten: ei ratkea |

- **Kuvaileva (ei vaikuta tulokseen):** sama laskelma koko julkiselle taloudelle
  (sosiaaliturvarahastot mukana) sekä tulojen ja perusmenojen osuus BKT:sta (gov_10a_main TR ja
  TE miinus D41PAY, S13) samoilla jaksoilla.
- **Rajaus:** suhdannekorjaus perustuu komission potentiaalisen tuotannon arvioon, jota
  tarkistetaan jälkikäteen. Vuoden 2020 kriisin jälkeen on vain kaksi vuotta.

## H75: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h75()`). Ei poikkeamia kirjauksesta. T3:ssa
  mukana 25 EU-maata (Maltalta ja Romanialta puuttui tieto).
- **H75 T1 täsmällisyys: kumoaa.** Suhdannekorjattu perusjäämä ilman sosiaaliturvarahastoja,
  2005–2007 → 2014–2016: Suomi +0,1 → −1,0 (−1,1), Ruotsi +2,1 → 0,0 (−2,1), Tanska +4,6 → +2,8
  (−1,9).
- **H75 T2 toisto: kumoaa.** 2017–2019 → 2023–2024: Suomi −1,7 → −1,6 (+0,1), Ruotsi +0,9 → 0,0
  (−0,9), Tanska +3,0 → +6,5 (+3,4).
- **H75 T3 toisto: tukee.** Suomen menetys 2009 oli 6. suurin 25 EU-maasta (−1,1; mediaani
  +1,9). Ruotsi (2.) ja Tanska (3.) olivat Suomen edellä.
- **H75 tila:** kumottu (kaksi kumoavaa testiä).
- **Kuvaileva:**
  - Koko julkinen talous (sosiaaliturvarahastot mukana), kriisi 2009: Suomi −3,9, Ruotsi −2,9,
    Tanska −1,9 %-yks.
  - Tulot ja perusmenot, % BKT:sta, 2005–2007 → 2014–2016: Suomi tulot 51,8 → 53,8, perusmenot
    46,4 → 54,9; Ruotsi 53,5 → 50,5 ja 49,2 → 50,4; Tanska 55,4 → 54,2 ja 48,4 → 52,7.
- **Tulkinta:**
  - Suomen valtion ja kuntien perusjäämä ei heikentynyt kriiseissä naapureita enemmän. Ero on
    tasossa, ja se oli olemassa jo ennen vuotta 2009.
  - Koko julkisen talouden luvuissa Suomen menetys näyttää suurimmalta, koska työeläkerahastojen
    ylijäämä pieneni samaan aikaan. Hyvien vuosien ylijäämä (H72) oli Suomessa pääosin
    eläkerahastojen ylijäämää.
  - Perusmenojen osuus BKT:sta nousi Suomessa 8,5 prosenttiyksikköä, Ruotsissa 1,2 ja Tanskassa
    4,3. H62:n mukaan menot asukasta kohden kasvoivat naapurien tahtia, joten nousu johtuu
    pääosin BKT:n hitaasta kasvusta.

## H76 ja H76b: miksi valtion ja kuntien perusjäämä on naapureita heikompi (kirjattu 2.12.2026)

- **Tausta:** H75:n mukaan valtion ja kuntien (julkinen talous ilman sosiaaliturvarahastoja)
  suhdannekorjattu perusjäämä on Suomessa pysyvästi Ruotsia ja Tanskaa heikompi. Ero ei synny
  kriiseistä. Testi kysyy, johtuuko ero menoista vai tuloista.
- **H76 (menot):** ero johtuu pääosin siitä, että Suomen perusmenot ovat suuremmat suhteessa
  BKT:hen.
- **H76b (tulot, kilpaileva selitys):** ero johtuu pääosin siitä, että Suomen tulot ovat
  pienemmät suhteessa BKT:hen.
- **Vertailukohta:** Ruotsin ja Tanskan keskiarvo. Norja jätetään pois öljytulojen vuoksi.
- **Hajotelma** (kaikki % BKT:sta, Suomi miinus vertailukohta; erät summautuvat eroon G):
  - **G** = suhdannekorjatun perusjäämän ero ilman sosiaaliturvarahastoja (AMECO UBLGBP miinus
    gov_10a_main S1314 B9, kuten H75).
  - **R** = tulojen ero (gov_10a_main S13 TR), eriteltynä tuotannon ja tuonnin veroihin
    (D2REC), tulo- ja varallisuusveroihin (D5REC), sosiaaliturvamaksuihin (D61REC) ja muihin.
  - **E** = −(perusmenojen ero) = −(gov_10a_exp S13 TE ilman julkisen velan hoitoa GF0107),
    eriteltynä pääluokkiin GF01–GF10 ja sosiaaliturvan (GF10) alaluokkiin.
  - **S** = −(sosiaaliturvarahastojen nettoluotonannon ero).
  - **C** = suhdannekomponentin ero, −((UBLGIE − UBLGBP)_FI − (UBLGIE − UBLGBP)_vertailu).
  - **Jäännös** = G − (R + E + S + C), kirjataan.
- **Jaksot:** 2022–2024 (pääjakso) ja 2005–2007 (ennen kriisiä).
- **Eläkejärjestelmän vaikutus:** Tanskan työmarkkinaeläkkeet ovat yksityisiä, Suomen
  työeläkkeet julkisia, joten eläkemenot ja -maksut nostavat Suomen sekä menoja että tuloja.
  T3 toistaa hajotelman ilman vanhuusmenoja (GF1002) ja sosiaaliturvamaksuja (D61REC).

| Testi | Asetelma | H76 (menot) tukee / kumoaa | H76b (tulot) tukee / kumoaa |
|---|---|---|---|
| T1 Täsmällisyys | 2022–2024 | Tukee: E ≤ 0,5 × G (menot selittävät vähintään puolet heikommasta perusjäämästä). Kumoaa: E ≥ 0 | Tukee: R ≤ 0,5 × G. Kumoaa: R ≥ 0 |
| T2 Toisto | 2005–2007 | Sama sääntö | Sama sääntö |
| T3 Toisto | 2022–2024 ilman GF1002 ja D61REC | Sama sääntö E′:lle ja G′:lle | Sama sääntö R′:lle ja G′:lle |

- **G′** = G + (GF1002:n ero) − (D61REC:n ero), eli G ilman eläkemenoja ja -maksuja.
- **Jos G ≥ 0** (Suomi ei ole heikompi) jollakin jaksolla, sen jakson testi on "ei ratkea".
- **Kuvaileva:** pääluokkien ja sosiaaliturvan alaluokkien osuudet erosta; samat luvut Ruotsille
  ja Tanskalle erikseen.
- **Rajaus:** hajotelma kertoo, missä erissä ero on, ei miksi. Suurempi meno voi olla valinta
  (esimerkiksi laajempi julkinen palvelu), ja jakajana oleva BKT vaikuttaa kaikkiin osuuksiin
  (vrt. H62).

## H76 ja H76b: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h76()`).
- **Poikkeama:** Tanskan julkisen talouden kokonaistulot (S13 TR) puuttuivat vuodelta 2024, joten
  Tanskan tulojen taso 2022–2024 on vuosien 2022–2023 keskiarvo. Muut erät ovat kolmen vuoden
  keskiarvoja.
- **Hajotelma, 2022–2024** (Suomi miinus Ruotsin ja Tanskan keskiarvo, % BKT:sta):
  - G = −4,5; tulot R = +3,4; perusmenot E = −6,8; sosiaaliturvarahastot S = −0,8; suhdanne
    C = −0,1; jäännös −0,4.
  - Tulot: tuotannon ja tuonnin verot −3,6, tulo- ja varallisuusverot −7,3,
    sosiaaliturvamaksut +10,1, muut +4,3.
  - Menot: sosiaaliturva −6,2 (josta vanhuus −5,8), yleinen hallinto ilman korkoja −0,9,
    elinkeinoelämä −0,7; terveys +0,2, koulutus +0,3, puolustus +0,3.
- **Hajotelma, 2005–2007:** G = −3,2; R = −2,6; E = +2,4; S = −3,6; C = +0,5.
- **Ilman vanhuusmenoja ja sosiaaliturvamaksuja, 2022–2024:** G′ = −8,8; R′ = −6,6; E′ = −0,9.
- **Vanhuusmenot (GF1002), % BKT:sta, 2005–2007 → 2022–2024:** Suomi 8,3 → 14,7, Ruotsi
  10,1 → 10,7, Tanska 6,1 → 7,0.
- **H76 (menot):** T1 tukee, T2 kumoaa, T3 ei ratkea. **Tila:** ristiriitainen.
- **H76b (tulot):** T1 kumoaa, T2 tukee, T3 tukee. **Tila:** ristiriitainen.
- **Tulkinta:**
  - Kumpikaan selitys ei päde yksin. Tulojen ja menojen jako riippuu siitä, miten eläkkeet
    kirjataan: Suomen työeläkemaksut ja -menot kulkevat julkisen talouden kautta, Tanskan
    työmarkkinaeläkkeet eivät.
  - Vuosina 2022–2024 menoero on lähes kokonaan vanhuusmenoissa. Muissa pääluokissa Suomi on
    lähellä naapureita.
  - Verotuloja Suomi kerää naapureita vähemmän; ero on suurin tulo- ja varallisuusveroissa.
  - Ero muutti luonnettaan vuoden 2009 jälkeen: ennen kriisiä se oli tulopuolella, nyt
    vanhuusmenoissa, jotka nousivat Suomessa noin 6 % BKT:sta.

## H77–H77c: miksi vanhuusmenot kasvoivat Suomessa (kirjattu 2.12.2026)

- **Tausta:** H76:n mukaan vanhuusmenot (COFOG GF1002) nousivat Suomessa 8,3 prosentista 14,7
  prosenttiin BKT:sta (2005–2007 → 2022–2024), Ruotsissa ja Tanskassa alle prosenttiyksikön.
- **Hajotelma** (logaritmeina, joten tekijät summautuvat):
  ln(vanhuusmenot / BKT) = ln(65+ / 15–64) + ln((vanhuusmenot / 65+) / keskiansio)
  + ln(keskiansio × 15–64 / BKT).
  - **Väestötekijä** = vanhushuoltosuhde 65+ / 15–64 (demo_pjanbroad).
  - **Tasotekijä** = vanhuusmenot 65 vuotta täyttänyttä kohden suhteessa keskiansioon
    (AMECO HWCDW, palkansaajakorvaus palkansaajaa kohden).
  - **Jakajatekijä** = keskiansio × työikäiset / BKT. Se kasvaa, kun BKT työikäistä kohden kasvaa
    hitaammin kuin keskiansio (palkkojen osuus BKT:sta kasvaa tai työllisyys heikkenee).
  - Vanhuusmenot = GF1002 (% BKT:sta) × BKT (nama_10_gdp B1GQ, CP_MNAC).
- **Jaksot:** 2005–2007 → 2022–2024 (keskiarvot).
- **H77 (väestö):** väestötekijä selittää vähintään puolet.
- **H77b (eläkkeiden taso, kilpaileva):** tasotekijä selittää vähintään puolet.
- **H77c (BKT jakajana, kilpaileva):** jakajatekijä selittää vähintään puolet.

| Testi | Asetelma | Tukee / kumoaa (kullekin tekijälle) |
|---|---|---|
| T1 Täsmällisyys | Suomen oma muutos: tekijän osuus ln-muutoksesta | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |
| T2 Toisto | Suomen muutos miinus Ruotsin ja Tanskan keskiarvo: tekijän osuus ylimääräisestä kasvusta | Tukee: ≥ 50 %. Kumoaa: < 25 %. Muuten: ei ratkea |

- **Rajaus:**
  - GF1002 sisältää eläkkeiden lisäksi vanhusten hoivapalvelut sekä alle 65-vuotiaille
    maksettavat vanhuuseläkkeet. 65+ on likiarvo eläkeläisten määrälle.
  - Tasotekijä kertoo menoista henkeä kohden, ei yksittäisen eläkkeen tasosta: se kasvaa myös,
    kun uudet eläkeläiset ovat tehneet pidemmän työuran tai kun hoivan käyttö kasvaa.
  - Hajotelma kertoo, mistä kasvu koostuu, ei sitä, mikä sen aiheutti.

## H77–H77c: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h77()`). Ei poikkeamia kirjauksesta.
- **Lähtötiedot:** vanhuusmenot, % BKT:sta, 2005–2007 → 2022–2024: Suomi 8,3 → 14,7, Ruotsi
  10,1 → 10,7, Tanska 6,1 → 7,0. Vanhushuoltosuhde (65+ / 15–64): Suomi 24,2 → 37,7, Ruotsi
  26,4 → 32,8, Tanska 22,9 → 32,2.
- **Logaritmiset muutokset** (väestö / taso / jakaja / yhteensä):
  - Suomi +0,443 / +0,239 / −0,111 / +0,572
  - Ruotsi +0,216 / −0,101 / −0,061 / +0,055
  - Tanska +0,340 / −0,112 / −0,095 / +0,132.
- **T1 (Suomen oma muutos), osuudet:** väestö 77 %, taso 42 %, jakaja −19 %.
- **T2 (ero Ruotsin ja Tanskan keskiarvoon, ln +0,479), osuudet:** väestö 34 %, taso 72 %,
  jakaja −7 %.
- **H77 (väestö):** T1 tukee, T2 ei ratkea. **Tila:** ehdokas.
- **H77b (taso):** T1 ei ratkea, T2 tukee. **Tila:** ehdokas.
- **H77c (jakaja):** T1 kumoaa, T2 kumoaa. **Tila:** kumottu.
- **Tulkinta:**
  - Ikääntyminen selittää suurimman osan Suomen omasta kasvusta, mutta naapurit ikääntyivät myös.
  - Ero naapureihin syntyy menoista henkeä kohden: Suomessa ne kasvoivat noin 27 % keskiansiota
    nopeammin, Ruotsissa ja Tanskassa ne jäivät noin 10 % jälkeen.
  - BKT:n hidas kasvu ei selitä vanhuusmenojen nousua suhteessa palkkoihin. Tämä tarkentaa H75:n
    ja H76:n tulkintaa, jonka mukaan perusmenojen osuuden nousu johtui pääosin BKT:n hitaasta
    kasvusta: vanhuusmenoissa näin ei ole.
  - Mittari ei erota järjestelmän kypsymistä, indeksoinnin vaikutusta ja hoivan kasvua toisistaan.

## H78–H78c: miksi vanhuusmenot eläkeikäistä kohden kasvoivat Suomessa (kirjattu 2.12.2026)

- **Tausta:** H77b:n mukaan Suomen vanhuusmenot 65 vuotta täyttänyttä kohden kasvoivat noin 27 %
  keskiansiota nopeammin, kun ne Ruotsissa ja Tanskassa jäivät noin 10 % jälkeen. Tämä selitti
  noin kolme neljännestä Suomen ylimääräisestä kasvusta.
- **Aineisto:**
  - ESSPROS, vanhuustoiminto (spr_exp_fol, MIO_NAC, kaikki järjestelmät):
    - eläkkeet P = vanhuuseläke (CASH_P_OLD_PEN) + varhennettu vanhuuseläke (CASH_P_AOLD_PEN) +
      osittainen eläke (CASH_P_PART_PEN)
    - hoiva K = luontoisetuudet (KND)
    - muut O = kaikki etuudet (SPR) − P − K.
  - Vanhuuseläkkeen saajat B (spr_pns_ben OLD_TOT, henkilöä; alkaa 2006).
  - 65 vuotta täyttäneet N65 (demo_pjanbroad), keskiansio W (AMECO HWCDW), kuluttajahinnat
    (prc_hicp_aind CP00, vuosikeskiarvo).
- **Huom.:** ESSPROS kattaa myös työmarkkinaeläkkeitä, joita COFOG GF1002 ei sisällä. Luvut
  eroavat siksi H77:stä, eritoten Tanskassa.
- **Jaksot:** 2006–2008 → 2022–2024 (keskiarvot).
- **Hajotelma:** X = menot / N65 / W = (P / B / W) × (B / N65) + K / N65 / W + O / N65 / W.
  Muutos ΔX jaetaan neljään osaan: eläke saajaa kohden (P/B/W), saajien osuus (B/N65), hoiva ja
  muut. Tulon kahden tekijän muutos jaetaan keskipistemenetelmällä, joten osat summautuvat.
- **Ylimäärä** = Suomen ΔX miinus Ruotsin ja Tanskan ΔX:n keskiarvo; osat samoin.

| Hypoteesi | Väite | T1 Täsmällisyys: osuus ylimäärästä | T2 Toisto: osuus Suomen omasta ΔX:stä |
|---|---|---|---|
| H78 | Eläke saajaa kohden kasvoi palkkoja nopeammin (järjestelmän kypsyminen) | Tukee ≥ 50 %, kumoaa < 25 % | Tukee ≥ 50 %, kumoaa < 25 % |
| H78b | Eläkkeensaajien osuus 65 vuotta täyttäneistä kasvoi (kilpaileva) | Sama | Sama |
| H78c | Hoivamenot kasvoivat (kilpaileva) | Sama | Sama |

- **H78 T3 Täsmällisyys (kypsyminen vai indeksointi):** jos kaikki eläkkeet olisivat vain
  seuranneet työeläkeindeksiä (80 % hinnat, 20 % palkat), eläke saajaa kohden suhteessa
  keskiansioon olisi muuttunut 0,8 × (Δln hinnat − Δln keskiansio). Tukee: Suomen toteutunut
  Δln(P/B/W) ylittää tämän vähintään 0,10:llä. Kumoaa: ei ylitä lainkaan. Muuten: ei ratkea.
  Ylitys kertoo, että uudet eläkkeet ovat poistuvia suurempia (kypsyminen) tai että eläkkeitä on
  korotettu indeksin lisäksi.
- **Rajaus:** kansaneläke ja takuueläke seuraavat kansaneläkeindeksiä (hinnat), joten laskelma on
  likiarvo. HICP ja palkansaajakorvaus ovat likiarvoja kuluttajahintaindeksille ja
  ansiotasoindeksille.

## H78–H78c: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h78()`). Ei poikkeamia kirjauksesta; kaikki
  vuodet olivat saatavilla.
- **Vanhuusmenot 65 vuotta täyttänyttä kohden, % keskiansiosta** (ESSPROS), 2006–2008 →
  2022–2024: Suomi 46 → 54, Ruotsi 62 → 62, Tanska 67 → 52.
- **Osat:**
  - Eläke saajaa kohden, % keskiansiosta: Suomi 34,5 → 42,1, Ruotsi 41,2 → 42,3, Tanska
    44,5 → 46,5.
  - Saajien osuus 65 vuotta täyttäneistä: Suomi 118,6 → 111,8 %, Ruotsi 117,9 → 117,5 %, Tanska
    125,0 → 93,6 %.
  - Hoiva 65 vuotta täyttänyttä kohden, % keskiansiosta: Suomi 5,2 → 7,1, Ruotsi 13,3 → 12,4,
    Tanska 11,6 → 8,7.
- **T1 (Suomen ylimääräinen kasvu +15,1 %-yks.), osuudet:** eläke saajaa kohden 47 %, saajien
  osuus 31 %, hoiva 25 %, muut −2 %.
- **T2 (Suomen oma muutos +7,9 %-yks.), osuudet:** eläke saajaa kohden 111 %, saajien osuus
  −33 %, hoiva 24 %, muut −3 %.
- **H78 T3 (indeksointi): tukee.** Toteutunut Δln(eläke saajaa kohden / keskiansio) +0,201;
  pelkän työeläkeindeksin mukainen +0,005 (hinnat +0,320, keskiansio +0,314); ylitys +0,196.
- **H78:** T1 ei ratkea, T2 tukee, T3 tukee. **Tila:** ehdokas.
- **H78b:** T1 ei ratkea, T2 kumoaa. **Tila:** oletus.
- **H78c:** T1 ei ratkea, T2 kumoaa. **Tila:** oletus.
- **Huomio (ei muuta tulosta):** Tanskan eläkkeensaajien osuuden jyrkkä lasku (125 → 94 %) voi
  osin olla tilastomuutos. Jos vertailukohtana on pelkkä Ruotsi, eläke saajaa kohden selittää
  lähes koko Suomen ylimääräisen kasvun (7,5 / 7,6 %-yks.).
- **Tulkinta:**
  - Suomen vanhuusmenojen kasvu eläkeikäistä kohden johtuu keskimääräisen eläkkeen kasvusta. Se
    nousi 34 prosentista 42 prosenttiin keskiansiosta.
  - Työeläkeindeksi ei selitä nousua, koska hinnat ja keskiansio nousivat jaksolla lähes yhtä
    paljon. Nousu syntyy uusien eläkkeiden suuremmasta tasosta (työeläkejärjestelmän
    kypsyminen) ja osin kansaneläkkeen ja takuueläkkeen korotuksista.
  - Eläkkeensaajien osuus laski Suomessa eläkeiän noustessa, mikä hillitsi menoja.
  - Hoivamenot selittävät noin neljänneksen, mutta ovat edelleen naapureita pienemmät.

## H79: työeläkejärjestelmän kypsyminen jatkuu (kirjattu 2.12.2026)

- **Tausta:** H78:n mukaan keskimääräinen vanhuuseläke nousi Suomessa 34 prosentista 42
  prosenttiin keskiansiosta (2006–2008 → 2022–2024), eikä työeläkeindeksi selitä nousua.
- **Väite:** nousu johtuu järjestelmän kypsymisestä, joka on hidas ja tasainen ilmiö. Siksi
  suhde jatkaa nousuaan samaa vauhtia, eikä nousu keskity yksittäisiin vuosiin (esimerkiksi
  takuueläkkeen käyttöönottoon 2011).
- **Mittari:** r = vanhuuseläkkeet (ESSPROS CASH_P_OLD_PEN + CASH_P_AOLD_PEN + CASH_P_PART_PEN) /
  vanhuuseläkkeen saajat (spr_pns_ben OLD_TOT) / keskiansio (AMECO HWCDW), %, kuten H78.
- **Indeksin vaikutus vuonna t:** 0,8 × (Δln HICP − Δln keskiansio). Indeksikorjattu muutos =
  Δln r − indeksin vaikutus.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toisto | Indeksikorjatun muutoksen keskiarvo vuodessa erikseen jaksoilla 2009–2016 ja 2017–2024 | Tukee: molemmilla jaksoilla ≥ +0,005. Kumoaa: jommallakummalla ≤ 0. Muuten: ei ratkea |
| T2 Ajoitus | Vuoden 2011 indeksikorjattu muutos (takuueläke) suhteessa muihin vuosiin 2008–2024 | Tukee: vuoden 2011 muutos selittää alle 25 % koko jakson summasta. Kumoaa: yli 50 %. Muuten: ei ratkea |

- **Ennusteet** (80 %:n väli):
  - **Malli:** satunnaiskulku, jossa on vakiokasvu. Kasvu = Δln r:n keskiarvo jaksolta 2008
    → viimeisin vuosi. Ennuste = viimeisin r × exp(h × kasvu).
  - **Väli:** takautuvien h vuoden ennusteiden virheiden 10. ja 90. persentiili. Lähtövuodet
    ovat 2012 → viimeisin − h, ja kasvu on estimoitu aina vuodesta 2008 lähtövuoteen.
  - **E1:** r vuonna 2026.
  - **E2:** r vuonna 2030.
  - **Toteutunut arvo** lasketaan samalla tavalla, kun ESSPROS julkaisee vuoden tiedot. Väliä ei
    siirretä.
- **Rajaus:** kansaneläkkeen ja takuueläkkeen korotukset ja eläkeuudistukset (2017) vaikuttavat
  samaan mittariin. Kypsymistä ei voi erottaa niistä täysin ilman uusien ja poistuvien eläkkeiden
  tietoa, jota ei ole tässä ympäristössä saatavilla (Eläketurvakeskus).


## H79: korjaus piste-ennusteeseen (kirjattu 2.12.2026, ennen tulosten julkaisua)

- **Ongelma:** kirjattu sääntö (väli = piste + takautuvien virheiden 10. ja 90. persentiili)
  tuotti vuodelle 2030 välin, joka on kokonaan piste-ennusteen alapuolella, koska kaikki
  takautuvat ennusteet olivat liian korkeita. Näyttöverkon sääntö edellyttää, että väli sisältää
  pisteen.
- **Korjaus:** piste-ennuste = mallin ennuste + takautuvien virheiden mediaani. Väli ei muutu.
  Pisteytetään edelleen väli, joten korjaus ei vaikuta siihen, osuuko ennuste.
- Mitään toteutunutta arvoa ei ole vielä olemassa.

## H79: tulokset ja lukitut ennusteet

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h79()`), korjauksen jälkeen. Viimeisin
  vuosi 2024.
- **Mittari:** keskimääräinen vanhuuseläke suhteessa keskiansioon 34,3 % (2008) → 43,9 % (2024).
- **T1 toisto: tukee.** Indeksikorjattu ln-muutos vuodessa: 2009–2016 +0,0196, 2017–2024 +0,0103.
- **T2 ajoitus: tukee.** Vuoden 2011 indeksikorjattu muutos −0,0032, eli −1 % jakson 2008–2024
  summasta (+0,2246).
- **Tila:** ehdokas.
- **Lukitut ennusteet** (80 %:n väli; kasvu 0,0155 vuodessa, 2008–2024):
  - **E1 vuosi 2026:** 45,0 (väli 43,8–46,3). Mallin ennuste 45,3, harhakorjaus −0,2;
    11 takautuvaa ennustetta.
  - **E2 vuosi 2030:** 46,1 (väli 45,0–47,6). Mallin ennuste 48,2, harhakorjaus −2,0;
    7 takautuvaa ennustetta.
- **Tulkinta:**
  - Nousu jatkuu, mutta hidastuu. Se sopii kypsymiseen, joka tasaantuu.
  - Takuueläkkeen käyttöönotto (2011) ei näy nousuna.
  - Vuosien 2021–2024 heilahtelu johtuu inflaatiosta: indeksikorotus tulee vuoden viiveellä.

## H80–H84: ohjausvalta, toinen mahdollisuus ja ulkopuolisuus (kirjattu 2.12.2026)

- **Tausta:** keskustelu yhteiskunnallisesta ohjausvallasta (perhe, yhteisö, instituutiot,
  markkinat). Kokonaisuutena käsite ei ole testattava. Nämä hypoteesit testaavat sen osia: mikä
  ohjauksen kanava on Suomessa heikko, ja korvaako jokin toinen kanava sen.
- **Ennen kirjausta nähty (keskustelussa 2.12.2026, kuvailevia lukuja):**
  - Ulkopuolisuuden tunne (ilc_pw10, 2022) Pohjoismaille kaikki ikäryhmät yhteensä ja
    ikäryhmittäin; sukulaisten ja ystävien tapaaminen (ilc_scp09, 2022) Pohjoismaille.
  - Kotoa lähdön ikä 2024 ja yhden hengen kotitalouksien osuus 2024 (Pohjoismaat, EU-mediaani).
  - 18–24-vuotiaiden vanhempien luona asuminen 2012–2025 (Pohjoismaat).
  - Yksin asuvat alle 65-vuotiaat, jotka eivät selviä yllättävästä menosta, 2025 (Pohjoismaat).
  - 25–34-vuotiaiden vanhempien luona asumisen ja sukulaistapaamisten yhteys syntyvyyteen
    EU-maissa.
  - Maiden välisiä yhteyksiä ulkopuolisuuteen ei ole laskettu, eikä koulutusryhmien eroja,
    20–24-vuotiaiden sarjaa, kotoa lähdön ikäsarjaa tai hoivamenoja ole katsottu.
- **Maat:** EU27 + Norja, joilla tiedot ovat saatavilla. Ulkopuolisuus on saatavilla vain
  vuodelta 2022.
- **Mittarit:**
  - **Ulkopuolisuus** = ilc_pw10, % (sex=T, isced11=TOTAL), 16+ ellei toisin mainita.
  - **Perhesiteet** = sukulaisia päivittäin tai viikoittain tapaavien osuus, 16+ (ilc_scp09
    FAM_REL, DAY + WEEK), 2022.
  - **Toisen mahdollisuuden indeksi** = kahden sijaluvun keskiarvo:
    - aktiivisten palvelujen osuus työttömyysmenoista 2017–2019 (kuten H71)
    - aikuisten (25–64) osallistuminen koulutukseen neljän viikon aikana, 2022 (trng_lfse_01).
  - **Yksinasuminen** = yhden hengen kotitalouksien osuus kotitalouksista 2022 (ilc_lvph02 A1).
  - **Vanhusten hoiva** = vanhuustoiminnon luontoisetuudet (spr_exp_fol KND, % BKT:sta, 2022)
    jaettuna 65 vuotta täyttäneiden osuudella väestöstä.
- **Permutaatiotestit:** 5 000 kierrosta, yksisuuntaisesti väitteen suuntaan.

| Hypoteesi | Testi | Asetelma | Tukee / kumoaa |
|---|---|---|---|
| H80 Korvautuvuus: missä perheen ote on löystynyt ja toinen mahdollisuus ohut, ulkopuolisuutta on enemmän | T1 Toisto | Osittainen Spearman: toisen mahdollisuuden indeksi vs. ulkopuolisuus, perhesiteet vakioitu | Tukee: ρ ≤ −0,3 ja p < 0,05. Kumoaa: ρ ≥ 0 |
| | T2 Täsmällisyys | Maat jaetaan perhesiteiden mediaanin mukaan. Spearman (indeksi vs. ulkopuolisuus) heikkojen siteiden maissa | Tukee: ρ ≤ −0,4 ja negatiivisempi kuin vahvojen siteiden maissa. Kumoaa: ρ ≥ 0 |
| H81 Toisen mahdollisuuden aukko: ero syntyy reunalla | T1 Täsmällisyys | Ulkopuolisuuden koulutusero (perusaste miinus korkea-aste), ikäryhmien 25–34, 35–49 ja 50–64 keskiarvo; Suomi vs. Ruotsi, Tanska ja Norja | Tukee: Suomen ero ≥ jokaisen naapurin ero + 2 %-yks. Kumoaa: Suomen ero pienempi kuin vähintään kahdella naapurilla |
| | T2 Toisto | EU-maat: koulutusero vs. toisen mahdollisuuden indeksi, Spearman | Tukee: ρ ≤ −0,3 ja p < 0,05. Kumoaa: ρ ≥ 0 |
| H82 Yksinasuminen (kilpaileva): ulkopuolisuus johtuu yksinasumisesta | T1 Toisto | Osittainen Spearman: yksinasuminen vs. ulkopuolisuus, perhesiteet vakioitu | Tukee: ρ ≥ 0,3 ja p < 0,05. Kumoaa: ρ ≤ 0 |
| H83 Vanhuuden ulkopuolisuus: vanhusten ulkopuolisuutta on vähemmän, missä vanhusten hoivaan panostetaan | T1 Toisto | EU-maat: 65 vuotta täyttäneiden ulkopuolisuus (65–74 ja 75+ keskiarvo) vs. vanhusten hoiva, Spearman | Tukee: ρ ≤ −0,3 ja p < 0,05. Kumoaa: ρ ≥ 0 |
| | T2 Toisto | EU-maat: ikäkaltevuus (65+ miinus 16–64:n neljän ikäryhmän keskiarvo) vs. vanhusten hoiva | Sama sääntö |
| H84 Valtio korvaa perheen nuorten itsenäistymisessä | T1 Luonnollinen koe | Opiskelijat yleisen asumistuen piiriin 8/2017: 20–24-vuotiaiden vanhempien luona asuminen (ilc_lvps08 Y20-24), 2014–2016 → 2018–2020, Suomi miinus Ruotsin, Tanskan ja Norjan keskiarvo | Tukee: ≤ −2 %-yks. Kumoaa: ≥ 0 |
| | T2 Luonnollinen koe | Sama kotoa lähdön keski-iällä (yth_demo_030) | Tukee: ≤ −0,3 vuotta. Kumoaa: ≥ 0 |
| | T3 Toisto | Korvautuvuuden hinta, EU-maat 2022–2024: kotoa lähdön ikä vs. yksin asuvat alle 65-vuotiaat, jotka eivät selviä yllättävästä menosta (ilc_mdes04 A1_LT65), Spearman | Tukee: ρ ≤ −0,3 ja p < 0,05 (aikaisempi lähtö, ohuempi puskuri). Kumoaa: ρ ≥ 0 |

- **Kuvaileva (ei testi, koska luvut nähtiin ennen kirjausta):** Suomen ulkopuolisuuden ero
  muiden Pohjoismaiden keskiarvoon ikäryhmittäin.
- **Rajaus:**
  - Ulkopuolisuus on kyselykysymys, jonka käännökset ja vastaustavat voivat erota maittain.
    Maiden sisäiset erot (H81 T1, H83 T2) ovat siksi vahvempia kuin tasovertailut.
  - Yhden vuoden poikkileikkaus ei erota ikää syntymäkohortista.
  - Maiden välinen yhteys ei ole syy-yhteys.

## H80–H84: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h80_84()`).
- **Poikkeama:** Norjalta puuttuu kotoa lähdön keski-ikä (yth_demo_030), joten H84 T2:ssa
  vertailukohta on Ruotsin ja Tanskan keskiarvo. Ruotsin sarjassa on noin 2,5 vuoden pudotus,
  joka näyttää tilastomuutokselta. Ilman Ruotsia Suomen ja Tanskan muutokset ovat samat (+0,03),
  joten tulos ei muutu.
- **H80 T1 toisto: kumoaa.** 27 maata: osittainen ρ = +0,02 (p = 0,54).
- **H80 T2 täsmällisyys: kumoaa.** Heikkojen perhesiteiden maat (13, Suomi mukana) ρ = +0,11;
  vahvojen siteiden maat (14) ρ = +0,06.
- **H80 tila:** kumottu.
- **H81 T1 täsmällisyys: ei ratkea.** Koulutusero 25–64-vuotiailla: Suomi +13,7, Ruotsi +9,1,
  Tanska +21,9, Norja +11,4 %-yks.; EU-mediaani +8,6.
- **H81 T2 toisto: ei ratkea.** 25 maata, ρ = −0,04 (p = 0,43).
- **H81 tila:** oletus.
- **H82 T1 toisto: ei ratkea.** 27 maata, osittainen ρ = +0,16 (p = 0,21).
- **H82 tila:** oletus.
- **H83 T1 toisto: ei ratkea.** 27 maata, ρ = −0,15 (p = 0,23). 65+ ulkopuolisuus ja hoiva:
  Suomi 19,6 % ja 6,98; Ruotsi 9,1 % ja 11,99; Tanska 9,6 % ja 8,45; Norja 6,0 % ja 6,20.
- **H83 T2 toisto: ei ratkea.** ρ = −0,30 (p = 0,07). Ikäkaltevuus: Suomi +6,8, Ruotsi −5,1,
  Tanska −3,1, Norja −0,2 %-yks.
- **H83 tila:** oletus.
- **Kuvaileva:** Suomen ulkopuolisuus miinus muiden Pohjoismaiden keskiarvo ikäryhmittäin: 16–24
  +0,7, 25–34 +4,3, 35–49 −0,5, 50–64 +2,8, 65–74 +9,6, 75+ +13,2 %-yks.
- **H84 T1 luonnollinen koe: ei ratkea.** 20–24-vuotiaiden vanhempien luona asuminen
  2014–2016 → 2018–2020: Suomi −0,9, Ruotsi +2,1, Tanska −1,3, Norja +1,3; ero −1,6 %-yks.
- **H84 T2 luonnollinen koe: kumoaa.** Kotoa lähdön ikä: Suomi +0,0, Ruotsi −2,5, Tanska +0,0;
  ero +1,27 vuotta.
- **H84 T3 toisto: kumoaa.** 28 maata, ρ = +0,15 (p = 0,78).
- **H84 tila:** kumottu.
- **Tulkinta:**
  - Ohjausvallan kanavat, sellaisina kuin ne tässä mitattiin, eivät selitä ulkopuolisuuden eroja
    maiden välillä. Toisen mahdollisuuden instituutiot, perhesiteet ja yksinasuminen eivät
    ennusta ulkopuolisuutta.
  - Suomen erityispiirre on eläkeikäisten ulkopuolisuus. Naapureissa ulkopuolisuus ei kasva iän
    mukana, Suomessa se kasvaa. Hoivamenot eivät selitä eroa.
  - Varhainen itsenäistyminen ei ohenna puskureita EU-maiden välillä, eikä asumistukiuudistus
    näy muuttoikäisten kotoa lähdössä. Suomen yksin asuvien ohut puskuri on avoin kysymys.

## H85: nuorten asunnonomistukseen pääsy ja syntyvyys (kirjattu 2.12.2026)

- **Tausta:** vanhempien lähtötuesta (käsiraha, takaus) ei ole suoraa tilastoa. Asunnon ostaminen
  on kohta, jossa lähtötuki useimmiten näkyy. Tämä testi käyttää asunnonomistukseen pääsyä
  epäsuorana mittarina.
- **Väite:** jos lähtötuki ratkaisee perheellistymisen ja asunto on sen tärkein muoto, nuorten
  aikuisten asunnonomistukseen pääsy kulkee yhdessä esikoisten syntyvyyden kanssa: ajassa ja
  alueiden välillä.
- **Aineisto:**
  - Asuntovelallisten osuus 25–34-vuotiaista henkilöistä, koko maa (StatFin 157z, velkatyyppi
    1.1 Asuntovelalliset, sukupuoli yhteensä, osuus %), 2002–2025.
  - Asuntovelallisten asuntokuntien osuus, viitehenkilö 25–34-vuotias, maakunnittain (StatFin
    157q, 1.1 Asuntovelalliset, osuus %), 2002–2024.
  - Esikoisten kokonaishedelmällisyys, koko maa (src/data/indicators.json,
    statfin.synt.tfr_order_1).
  - Kokonaishedelmällisyysluku maakunnittain (StatFin 12du). Esikoisten syntyvyyttä ei
    julkaista maakunnittain.
- **Maakunnat:** 18 manner-Suomen maakuntaa; Ahvenanmaa jätetään pois pienen koon vuoksi.
- **Ennen kirjausta ei ole katsottu** yhtään näistä sarjoista.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Ajoitus | Koko maa: asuntovelallisten osuuden vuosimuutos vuonna t vs. esikoisten hedelmällisyyden vuosimuutos vuonna t+1, 2003–2025. Spearman, permutaatio 5 000 | Tukee: ρ ≥ 0,3 ja p < 0,05. Kumoaa: ρ ≤ 0. Muuten: ei ratkea |
| T2 Annos | Maakunnat: asuntovelallisten asuntokuntien osuuden muutos 2010–2012 → 2022–2024 vs. kokonaishedelmällisyyden muutos samoilla jaksoilla. Spearman, permutaatio 5 000 | Tukee: ρ ≥ 0,4 ja p < 0,05. Kumoaa: ρ ≤ 0. Muuten: ei ratkea |
| T3 Toisto | Sama maakuntatesti jaksolla 2002–2004 → 2010–2012 | Sama sääntö |

- **Rajaus:**
  - Asunnonomistukseen vaikuttavat myös korot, hinnat, tulot ja asumistoiveet. Tuki ei
    todista lähtötuen merkitystä, mutta kumoava tulos heikentää ajatusta, että juuri asunnon
    kautta kulkeva lähtötuki ratkaisee.
  - Yhteys voi kulkea myös toisin päin: perheen perustamista suunnittelevat ostavat asunnon.
  - 157q on asuntokuntakohtainen ja 157z henkilökohtainen; niitä ei yhdistetä.

## H85: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h85()`). Ei poikkeamia kirjauksesta.
- **Kuvaileva:** asuntovelallisten osuus 25–34-vuotiaista 37,2 % (2002), 46,0 % (2010) ja
  29,4 % (2025).
- **T1 ajoitus: ei ratkea.** 22 vuotta, ρ = +0,22 (p = 0,17).
- **T2 annos: ei ratkea.** 18 maakuntaa, 2010–2012 → 2022–2024, ρ = +0,02 (p = 0,48). Nuorten
  asuntokuntien asuntovelallisuus laski kaikissa maakunnissa, 10,2–17,4 %-yks.
- **T3 toisto: kumoaa.** 18 maakuntaa, 2002–2004 → 2010–2012, ρ = −0,05 (p = 0,59).
- **Tila:** oletus.
- **Tulkinta:**
  - Nuorten asunnonomistus ja esikoisten syntyvyys laskivat 2010-luvulla samaan suuntaan, mutta
    ne eivät liiku yhdessä vuositasolla eikä maakuntien välillä.
  - Kuvio on sama kuin työllisyydessä, tuloissa ja työttömyydessä (H1, H1e, H1g): koko maan
    suunta on yhteinen, alueelliset erot eivät seuraa.
  - Lähtötuen merkitystä tämä ei kumoa, koska asunnonomistus on vain epäsuora mittari.

## H86: kotoa lähdön ajoitus ja esikoiset – kaareva yhteys (kirjattu 2.12.2026)

- **Tausta:** 1960–70-luvulla kotoa lähtö ja perheen perustaminen osuivat usein yhteen. Nykyisin
  Suomessa lähdetään kotoa EU:n varhaisimmin, mutta esikoinen syntyy noin kymmenen vuotta
  myöhemmin. Etelä-Euroopassa lähdetään myöhään, ja syntyvyys on matala.
- **Väite:** kotoa lähdön ajoituksen ja esikoisten syntyvyyden suhde on kaareva (käänteinen U).
  Sekä liian varhainen lähtö pitkine välivaiheineen että liian myöhäinen lähtö vähentävät
  esikoisia. Vanhempien taloudellista tukea ei voi mitata suoraan; ajoitus on väitteen mitattava
  osa.
- **Ennen kirjausta nähty:**
  - Pohjoismaiden kotoa lähdön ikä 2024 (kaikki) ja EU-mediaani.
  - 25–34-vuotiaiden vanhempien luona asumisen ja kokonaishedelmällisyyden lineaarinen yhteys
    EU-maissa (ρ = −0,10).
  - Muutaman maan kokonaishedelmällisyys 2022–2024.
  - Naisten kotoa lähdön ikää, esikoisosuuksia ja ikäeroja ei ole katsottu.
- **Aineisto** (Eurostat, maat EU27 + Norja, Islanti ja Sveitsi, joilla tiedot ovat saatavilla;
  tasot ovat keskiarvoja 2022–2024):
  - **L** = naisten kotoa lähdön keski-ikä (yth_demo_030, sex F).
  - **Y** = esikoisten hedelmällisyys = kokonaishedelmällisyys (demo_find TOTFERRT) ×
    esikoisten osuus syntyneistä (LBIRTHR1PC) / 100.
  - **G** = välivaihe = esikoisäidin keski-ikä (AGEMOTH1) − L.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Y = a + b·L + c·L² (pienimmän neliösumman menetelmä) | Tukee: c < 0, käänteispiste −b / 2c havaitulla L:n välillä ja leave-one-out-virhe (RMSE) pienempi kuin suoralla Y = a + b·L. Kumoaa: c ≥ 0 tai käänteispiste havaitun välin ulkopuolella. Muuten: ei ratkea |
| T2 Toisto | Osittainen Spearman: G vs. Y, L vakioitu; permutaatio 5 000 | Tukee: ρ ≤ −0,3 ja p < 0,05. Kumoaa: ρ ≥ 0. Muuten: ei ratkea |
| T3 Toisto | Maan sisäinen muutos 2005–2007 → 2022–2024: ΔL vs. ΔY. Maat jaetaan lähtötason L (2005–2007) mukaan T1:n käänteispisteen kummallekin puolelle (jos T1 ei anna käänteispistettä välillä, jakona on mediaani) | Tukee: Spearman varhaisen puolen maissa ≥ +0,3 ja myöhäisen puolen maissa ≤ −0,3. Kumoaa: varhaisella puolella ≤ 0 ja myöhäisellä ≥ 0. Muuten: ei ratkea |

- **Kuvaileva:** Suomen L, G ja Y verrattuna muihin Pohjoismaihin ja EU-mediaaniin.
- **Rajaus:**
  - Esikoisten hedelmällisyys on likiarvo (kokonaishedelmällisyys × esikoisosuus), kuten H1d:ssä.
  - Maiden erot voivat johtua myös asuntomarkkinoista, koulutuksen pituudesta ja
    perhepolitiikasta.
  - Kotoa lähdön ikä on Eurostatin työvoimatutkimuksesta johdettu arvio.

## H86: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h86()`). Ei poikkeamia kirjauksesta; 28
  maata (Islannilta ja Sveitsiltä puuttui jokin tieto).
- **T1 täsmällisyys: ei ratkea.** Y = −1,04 + 0,130·L − 0,0025·L²; käänteispiste 26,2 vuotta
  (havaittu L 20,7–30,7). Leave-one-out-virhe: kaareva 0,084, suora 0,083. Käyrä kaartuu, mutta
  ei ennusta suoraa paremmin.
- **T2 toisto: ei ratkea.** Osittainen ρ = −0,25 (p = 0,10).
- **T3 toisto: ei ratkea.** Jako 26,2 vuoden kohdalla: varhaisen lähdön maat (10) ρ = +0,07,
  myöhäisen lähdön maat (13) ρ = +0,23.
- **Tila:** oletus.
- **Kuvaileva** (naisten lähtöikä / välivaihe / esikoisten hedelmällisyys, 2022–2024):
  - Suomi 20,7 / 9,3 / 0,55
  - Ruotsi 21,5 / 8,6 / 0,64
  - Tanska 21,3 / 8,8 / 0,67
  - Norja 22,0 / 8,1 / 0,62
  - EU-mediaani 25,7 / 3,5 / 0,65.
  - Suomessa lähtöikä on EU:n matalin ja välivaihe pisin.
- **Tulkinta:**
  - Kaareva yhteys ja pitkän välivaiheen haitta näkyvät odotettuun suuntaan, mutta eivät erotu
    sattumasta 28 maan aineistossa.
  - Pohjoismaat muodostavat oman ryhmänsä (varhainen lähtö, pitkä välivaihe), jonka sisällä Suomi
    on ääripäässä.

## H87 ja H87b: välivaiheen sisältö (kirjattu 2.12.2026)

- **Tausta:** H86:n mukaan Suomessa naisten kotoa lähdön ja esikoisen välinen välivaihe on EU:n
  pisin (9,3 vuotta). Testi kysyy, mitä välivaiheessa tapahtuu ja liittyykö sen sisältö
  esikoisten syntyvyyteen.
- **Mittarit** (Eurostat, keskiarvo 2022–2024, molemmat sukupuolet; mitään näistä ei ole katsottu
  ennen kirjausta):

  | D | Mittari | Aineisto |
  |---|---|---|
  | D1 | Koulutukseen osallistuminen 25–29 (neljän viikon aikana) | edat_lfse_18, Y25-29, FE_NFE, POP |
  | D2 | Määräaikaisten osuus palkansaajista 25–34 | lfsa_etpgan, Y25-34, citizen TOTAL |
  | D3 | Ei työssä eikä koulutuksessa (NEET) 25–29 | edat_lfse_20, Y25-29, NEMP |
  | D4 | Markkinavuokralla asuvat 25–34 | ilc_lvps05, RENT_MKT, Y25-34 |
  | D5 | Vanhempien luona asuvat 25–34 | ilc_lvps08, Y25-34 |

- **D5** on mukana vertailukohtana: se kuvaa Etelä-Euroopan tyyppistä välivaihetta.
- **H87 (Suomen välivaihe on epävarmempi):** Suomi on D1–D4:ssä heikompi kuin Ruotsi, Tanska ja
  Norja. Heikompi tarkoittaa suurempaa arvoa: enemmän opiskelua, määräaikaisuutta, NEET-nuoria ja
  vuokra-asumista.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| H87 T1 Täsmällisyys | Missä D1–D4:stä Suomi on suurempi kuin kaikki kolme naapuria | Tukee: vähintään kolmessa. Kumoaa: enintään yhdessä. Muuten: ei ratkea |
| H87b T1 Toisto | EU-maat + Norja, Islanti ja Sveitsi: D1–D5 vs. esikoisten hedelmällisyys (H86:n Y, 2022–2024), Spearman, permutaatio 5 000, Benjamini–Hochberg | Tukee: vähintään yksi D1–D4 q < 0,1 negatiivisena. Kumoaa: kaikki D1–D4 ρ ≥ 0. Muuten: ei ratkea |

- **H87b** väittää, että välivaiheen epävarmuus vähentää esikoisia. D5:n tulos raportoidaan, mutta
  se ei vaikuta ratkaisuun.
- **Rajaus:**
  - Parisuhteessa asumisesta iän mukaan ei löytynyt Eurostatin valmista taulukkoa, joten
    parisuhteet jäävät pois.
  - Maiden välinen yhteys ei ole syy-yhteys.

## H87 ja H87b: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h87()`). Ei poikkeamia kirjauksesta.
- **Mittarit** (Suomi / Ruotsi / Tanska / Norja; EU-mediaani):
  - D1 koulutukseen osallistuminen 25–29: 41,1 / 48,0 / 45,8 / 37,6 %; 22,9
  - D2 määräaikaiset 25–34: 19,6 / 15,4 / 15,2 / 9,8 %; 14,0
  - D3 NEET 25–29: 12,7 / 7,1 / 10,4 / 8,0 %; 13,5
  - D4 markkinavuokralla 25–34: 34,3 / 49,2 / 62,5 / 36,1 %; 22,2
  - D5 vanhempien luona 25–34: 3,7 / 6,9 / 3,5 / 5,6 %; 31,4.
- **H87 T1 täsmällisyys: ei ratkea.** Suomi on suurempi kuin kaikki naapurit kahdessa
  mittarissa (D2, D3). **Tila:** oletus.
- **H87b T1 toisto: ei ratkea.** Spearman esikoisten hedelmällisyyden kanssa: D1 −0,15, D2 +0,09,
  D3 +0,11, D4 −0,06, D5 +0,03; kaikki q = 0,87 (n = 29–30). **Tila:** oletus.
- **Tulkinta:**
  - Suomen välivaihe erottuu naapureista työn epävarmuudessa (määräaikaisuus, NEET), ei
    opiskelussa tai vuokra-asumisessa.
  - Mikään välivaiheen mittari ei ennusta esikoisten syntyvyyttä Euroopan maiden välillä.

## H88: koko maan ennakoitavuus ja syntyvyys (kirjattu 2.12.2026)

- **Tausta:** syntyvyys on toistuvasti seurannut koko maan työmarkkinatilannetta kahden vuoden
  viiveellä (H1, H1e), mutta ei omia tai alueellisia olosuhteita (H1, H1e, H1g, H85, H87b).
  Kuluttajien yleinen luottamus ei ennustanut syntyvyyttä (H1b). Jäljelle jää ajatus, että
  ratkaisevaa on, kuinka ennakoitavalta koko maan tulevaisuus näyttää.
- **Väite:** syntyvyys laskee, kun koko maan tulevaisuus näyttää epävarmalta, myös silloin kun
  nykytilanne on hyvä. Ennakoitavuus ennustaa syntyvyyttä nuorten naisten työttömyyden lisäksi.
- **Mittarit** (vuosittain; mitään ei ole katsottu ennen kirjausta, paitsi H1b:n
  kokonaisluottamus):
  - **U** = naisten 25–29 työttömyysaste (lfsa_urgan, citizen TOTAL).
  - **UE** = kuluttajien työttömyysodotukset 12 kk eteenpäin, saldoluku (ei_bsco_m BS-UE-NY, SA,
    vuosikeskiarvo). Suurempi = useampi odottaa työttömyyden kasvavan.
  - **V** = talouden ennakoimattomuus = BKT:n reaalikasvun keskihajonta vuosina t−4…t
    (nama_10_gdp B1GQ CLV_PCH_PRE).
  - **Syntyvyys:** kokonaishedelmällisyysluku (demo_find TOTFERRT), muutos logaritmeina.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Ajoitus | Suomi, Ruotsi ja Tanska 2002–2024 (Norja ei ole EU:n kuluttajakyselyssä): Δln TFR(t) = a + b·ΔU(t−2) + c·ΔUE(t−1), muuttujat maittain keskistetty. p: ΔUE permutoidaan maan sisällä, 5 000 kierrosta | Tukee: c < 0 ja p < 0,05. Kumoaa: c ≥ 0. Muuten: ei ratkea |
| T2 Toisto | EU27 + Norja 2006–2024: Δln TFR(t) = a + b·ΔU(t−2) + d·V(t−1), maa- ja vuosikeskiarvot poistettu. p: V permutoidaan maan sisällä, 5 000 kierrosta | Tukee: d < 0 ja p < 0,05. Kumoaa: d ≥ 0. Muuten: ei ratkea |
| T3 Täsmällisyys | Suomi 2015–2019, jolloin työllisyys parani mutta syntyvyys laski nopeimmin: UE:n keskiarvo 2015–2019 miinus maan oma keskiarvo 2002–2024, Suomi vs. Ruotsi ja Tanska | Tukee: Suomen poikkeama vähintään 5 saldopistettä pessimistisempi kuin kummankin naapurin. Kumoaa: Suomen poikkeama enintään toisen naapurin tasolla. Muuten: ei ratkea |

- **Rajaus:**
  - Ennakoitavuutta ei voi mitata suoraan. Työttömyysodotukset ja talouden vaihtelu ovat sen
    osia. Poliittista epävarmuutta (esimerkiksi etuuksien muutokset) ei ole vertailukelpoisena
    sarjana.
  - Maiden välinen ja ajallinen yhteys ei ole syy-yhteys.

## H88: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h88()`).
- **Korjaus ennen julkaisua:** T2:n permutaatioita oli ensimmäisessä ajossa 2 000; ajettu
  uudelleen kirjatulla 5 000 kierroksella. Tulos ei muuttunut.
- **T1 ajoitus: kumoaa.** 69 maa-vuotta (Suomi, Ruotsi, Tanska). Työttömyysodotusten kerroin
  +0,00063 (p = 1,00); nuorten naisten työttömyyden kerroin −0,0037.
- **T2 toisto: kumoaa.** 28 maata, 513 maa-vuotta. Talouden vaihtelun kerroin +0,00096
  (p = 0,90).
- **T3 täsmällisyys: kumoaa.** Työttömyysodotukset 2015–2019 suhteessa omaan keskiarvoon: Suomi
  −9,5, Ruotsi −2,8, Tanska −9,9 saldopistettä (negatiivinen = optimistisempi).
- **Tila:** kumottu.
- **Tulkinta:**
  - Syntyvyys ei seurannut talouden näkymiä eikä talouden vaihtelua. Suomessa syntyvyys laski
    nopeimmin vuosina, jolloin työttömyysodotukset olivat tavallista optimistisemmat.
  - Ennakoitavuus jää mittaamatta niiltä osin, joista ei ole vertailukelpoista sarjaa
    (politiikkamuutokset, yksilön työsuhteen pysyvyys).

## H89: turvan heikennykset ja syntyvyys (kirjattu 2.12.2026)

- **Tausta:** Selitykset-sivun selitys "Työn ja toimeentulon turvan heikentyminen" (ei testattu).
  Päätösvuodet ovat sivun DECISIONS-luettelosta (src/lib/selitykset.ts):
  - heikennykset 2016 (kokoaikaisen varhaiskasvatuksen rajaus), 2017 (kilpailukykysopimus,
    ansiosidonnaisen lyhennys), 2018 (aktiivimalli) ja 2024 (asumistuen ja työttömyysturvan
    leikkaukset)
  - parannukset 2018 (varhaiskasvatusmaksujen alennus), 2020 (aktiivimallin kumoaminen,
    kokoaikainen varhaiskasvatus palautettiin) ja 2022 (perhevapaauudistus).
- **Väite:** Suomen syntyvyys heikkenee naapureihin nähden turvan heikennysten jälkeen ja
  vahvistuu parannusten jälkeen.
- **Mitkä vuodet mukaan:** vuosi 2018 jätetään pois, koska siihen osuu sekä heikennys että
  parannus. Vuosi 2024 jätetään pois, koska kahden vuoden jaksoa ei ole vielä. Mukana ovat siis
  heikennykset 2016 ja 2017 sekä parannukset 2020 ja 2022.
- **Mittari:** ero = ln TFR(Suomi) − keskiarvo ln TFR(Ruotsi, Tanska, Norja) (Eurostat demo_find
  TOTFERRT). Vaste vuodelle D = ero(D + 2) − ero(D); kahden vuoden viive kattaa raskauden ja
  päätöksen ajan.
- **Tunnusluku:** S = vasteiden keskiarvo parannusvuosina − keskiarvo heikennysvuosina.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | S kokonaishedelmällisyydellä | Tukee: S ≥ 0,03 ja heikennysten keskivaste < 0 ja parannusten > 0. Kumoaa: S ≤ 0. Muuten: ei ratkea |
| T2 Luonnollinen koe | S:n vertailu kaikkiin tapoihin valita kaksi "parannus"- ja kaksi "heikennysvuotta" vuosista 2001–2022 (täydellinen luettelointi) | Tukee: osuus vähintään yhtä suurista S:n arvoista < 0,05. Kumoaa: osuus ≥ 0,5. Muuten: ei ratkea |
| T3 Toisto | S esikoisten hedelmällisyydellä (TOTFERRT × LBIRTHR1PC / 100) | Kuten T1 |

- **Rajaus:**
  - Vain neljä päätösvuotta, ja niiden jaksot ovat osin päällekkäisiä. Testin voima on pieni.
  - Päätösten kohteena olivat työttömät ja pienituloiset. Koko maan syntyvyys laimentaa
    vaikutusta.
  - Muut samanaikaiset tapahtumat (esimerkiksi koronapandemia 2020–2021) voivat vaikuttaa.

## H89: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h89()`). Ei poikkeamia kirjauksesta.
- **T1 täsmällisyys: tukee.** Kokonaishedelmällisyyden ero naapureihin, muutos kahdessa
  vuodessa: heikennykset 2016 −0,049 ja 2017 −0,057 (keskiarvo −0,053); parannukset 2020 +0,035
  ja 2022 −0,024 (keskiarvo +0,006); S = +0,058.
- **T2 luonnollinen koe: ei ratkea.** Vähintään yhtä suuri S 6 %:ssa kaikista vuosivalinnoista
  2001–2022.
- **T3 toisto: tukee.** Esikoisten hedelmällisyys: S = +0,059 (heikennykset −0,041, parannukset
  +0,018).
- **Tila:** ehdokas.
- **Huomio (ei muuta tulosta):** suurimmat kahden vuoden heikentymiset alkoivat vuosina 2014
  (−0,092) ja 2015 (−0,077), ennen ensimmäistä heikennystä. Vuoden 2020 parannuksen vasteeseen
  sisältyy koronavuoden 2021 syntyvyyspiikki.
- **Tulkinta:**
  - Ajoitus sopii osittain: syntyvyys heikkeni naapureihin nähden heikennysten jälkeen, mutta
    sitä ei voi erottaa sattumasta eikä jo alkaneesta kehityksestä.
  - Selitykset-sivulla selityksen arvio muutettiin "ei testattu" → "selittää osan" tämän tuloksen
    perusteella.

## H89b: turvan heikennykset – annos–vaste alueittain (kirjattu 2.12.2026)

- **Tausta:** H89 (ehdokas) vertasi koko maata naapureihin. Vahvempi asetelma vertaa niitä, joihin
  heikennykset osuivat, muihin. Tilastokeskuksen avoimissa taulukoissa ei ole syntyneitä äidin
  koulutuksen, työmarkkina-aseman tai tulojen mukaan (haettu 2.12.2026). Siksi annos mitataan
  alueittain.
- **Väite:** vuosien 2016–2017 heikennysten jälkeen syntyvyys laski eniten alueilla, joilla
  suurempi osa asukkaista eli etuuksien varassa.
- **Annos:** niiden henkilöiden osuus asuntoväestöstä, joiden asuntokunnassa perusturvaetuuksien
  osuus on yli puolet bruttotuloista (StatFin 14ww: pt3_henkiloita / tjt-henkiloita), vuonna 2015.
- **Vaste:**
  - Maakunnat (18, ilman Ahvenanmaata): ln TFR:n muutos 2014–2015 → 2018–2019 (StatFin 12du),
    ennakkotrendinä muutos 2010–2011 → 2014–2015.
  - Kunnat, joissa on vähintään 10 000 asukasta vuonna 2015: ln TFR:n muutos neljän vuoden
    jaksosta 2012–2015 jaksoon 2016–2019 (StatFin 14lh), ennakkotrendinä 2008–2011 → 2012–2015.
- **Ennen kirjausta ei ole katsottu** yhtään näistä sarjoista.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos | Maakunnat: osittainen Spearman, annos vs. vaste, ennakkotrendi vakioitu; permutaatio 5 000 | Tukee: ρ ≤ −0,4 ja p < 0,05. Kumoaa: ρ ≥ 0. Muuten: ei ratkea |
| T2 Toisto | Kunnat (≥ 10 000 asukasta): sama | Tukee: ρ ≤ −0,2 ja p < 0,05. Kumoaa: ρ ≥ 0. Muuten: ei ratkea |
| T3 Ajoitus (plasebo) | Kunnat: annos vuonna 2011 vs. muutos 2008–2011 → 2012–2015 (ennen heikennyksiä), ennakkotrendi 2004–2007 → 2008–2011 vakioitu | Tukee: plasebon ρ on vähintään 0,15 suurempi (vähemmän negatiivinen) kuin T2:n ρ. Kumoaa: plasebon ρ on T2:n ρ:tä pienempi tai yhtä suuri. Muuten: ei ratkea |

- **Rajaus:**
  - Alueellinen annos ei kerro, kenelle lapsia syntyi. Etuuksien varassa elävien osuus
    kuvaa altistusta, ei yksilöiden kokemusta.
  - Aiemmat alueelliset testit (H1, H1e, H1g, H85) eivät löytäneet yhteyksiä alueiden välillä.

## H89b: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h89b()`). Ei poikkeamia kirjauksesta.
- **T1 annos: tukee.** 18 maakuntaa, annos 2015 välillä 6,6–12,6 %: osittainen ρ = −0,64
  (p = 0,003). Suurin annos ja jyrkin lasku Pohjois-Karjalassa, pienin annos ja loivin lasku
  Pohjanmaalla.
- **T2 toisto: ei ratkea.** 98 kuntaa (annos 2,5–14,8 %): ρ = −0,12 (p = 0,13).
- **T3 ajoitus (plasebo): ei ratkea.** Ennen heikennyksiä ρ = −0,01; ero heikennysjaksoon 0,11
  (raja 0,15).
- **Tila:** ehdokas.
- **Tulkinta:**
  - Ensimmäinen alueellinen yhteys syntyvyystestien sarjassa, mutta vain maakuntatasolla.
  - Etuuksien varassa elävien osuus kulkee yhdessä alueen ikärakenteen, muuttoliikkeen ja
    kulttuurin kanssa. Maakuntien ero voi johtua niistä.
  - Selitykset-sivun varausta täydennettiin; arvio "selittää osan" säilyy.

## H90: eläkeikäisten poikkeama on sukupolven eikä iän ilmiö (kirjattu 2.12.2026)

- **Tausta:** Selittämättömän A8:n ja H83:n mukaan Suomen eläkeikäiset tuntevat itsensä
  yhteiskunnan ulkopuolisiksi selvästi naapureita useammin (2022), eikä tunnetuista selityksistä
  löytynyt syytä. Ulkopuolisuudesta on vain yksi vuosi, joten testi käyttää muita
  hyvinvointikysymyksiä, joita on kysytty vuosina 2013 ja 2022.
- **Väite:** poikkeama kulkee tietyn sukupolven mukana (kohortti), ei synny iän myötä.
- **Mittarit** (EU-SILC, sex T, isced11 TOTAL):
  - M1 elämään tyytyväisyys, keskiarvo 0–10 (ilc_pw01)
  - M2 luottamus muihin, keskiarvo 0–10 (ilc_pw03)
  - M3 on joku, johon turvautua tarvittaessa, % (ilc_pw06)
  - M4 onnellinen kaiken tai suurimman osan ajasta viimeisten neljän viikon aikana, %
    (ilc_pw08, ALW + MOST).
- **Suomen haitta** D(ikä, vuosi) = muiden Pohjoismaiden (Ruotsi, Tanska, Norja; saatavilla olevat)
  keskiarvo miinus Suomi. Positiivinen D = Suomi heikompi.
- **Sukupolvien seuraaminen:** 65–74-vuotiaat vuonna 2022 olivat vuonna 2013 noin 56–65-vuotiaita,
  eli pääosin ryhmässä 50–64. Yli 75-vuotiaat vuonna 2022 olivat vuonna 2013 pääosin ryhmässä
  65–74.
  - Ikäetäisyys = |D(65–74, 2022) − D(65–74, 2013)| + |D(75+, 2022) − D(75+, 2013)|
  - Sukupolvietäisyys = |D(65–74, 2022) − D(50–64, 2013)| + |D(75+, 2022) − D(65–74, 2013)|.
- **Ennen kirjausta ei ole katsottu** yhtään näistä mittareista.
- **Ehto:** mittari otetaan mukaan vain, jos Suomi on siinä heikompi eläkeikäisillä vuonna 2022
  (D(65–74) + D(75+) > 0). Muuten mittari ei kuvaa samaa poikkeamaa, ja se kirjataan pois
  jätetyksi.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Mukaan otetuissa mittareissa: kummassa etäisyys on pienempi | Tukee: sukupolvietäisyys pienempi vähintään kolmessa neljästä (tai kaikissa, jos mukana on alle neljä). Kumoaa: ikäetäisyys pienempi vähintään kolmessa (tai kaikissa). Muuten tai jos mukana on alle kaksi mittaria: ei ratkea |

- **Rajaus:**
  - Ikäryhmät ovat leveitä, joten sukupolvien seuraaminen on likimääräistä.
  - Ulkopuolisuutta ei voi seurata suoraan. Testi koskee lähimpiä hyvinvoinnin mittareita.

## H90: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h90()`). Ei poikkeamia kirjauksesta.
- **Suomen haitta** (naapurien keskiarvo miinus Suomi; 50–64 / 65–74 / 75+):
  - M1 elämään tyytyväisyys: 2013 −0,13 / +0,33 / +0,43; 2022 −0,23 / −0,03 / −0,07 → jätetty pois.
  - M2 luottamus muihin: 2013 +0,27 / +0,37 / +0,20; 2022 −0,87 / −0,87 / −1,17 → jätetty pois.
  - M3 on joku, johon turvautua: 2013 −0,73 / +1,03 / +0,57; 2022 +0,23 / +0,83 / +2,07 → mukana.
    Ikäetäisyys 1,70, sukupolvietäisyys 2,60 → lähempänä ikää.
  - M4 onnellinen: 2013 −6,9 / −0,1 / +3,6; 2022 −9,2 / −8,9 / −6,5 → jätetty pois.
- **T1 täsmällisyys: ei ratkea** (mukana vain yksi mittari). **Tila:** oletus.
- **Tulkinta:**
  - Suomen eläkeikäiset eivät ole naapureita heikompia elämään tyytyväisyydessä, luottamuksessa
    eivätkä onnellisuudessa vuonna 2022. Vuonna 2013 he olivat hieman heikompia tyytyväisyydessä.
  - Ainoa heikompi mittari on turvautumisen mahdollisuus yli 75-vuotiailla (noin 2 %-yks.), ja
    siinä ero liittyy ikään.
  - Ulkopuolisuuden tunne (A8) ei heijastu yleiseen hyvinvointiin. Se on kapea kokemus suhteesta
    yhteiskuntaan, tai kysymyksen suomenkielinen muotoilu vaikuttaa siihen.

## H91: kohtuus kaikessa – ohjaus, vapaus ja hyvinvointi (kirjattu 2.12.2026)

- **Tausta:** keskustelu siitä, onko yhteiskunnallinen ohjaus (säännöt, perinteet, uskonto,
  ideologia) kaksiteräinen miekka: auttaako se kohtuullisena ja haittaako ääripäissä? Toinen
  kysymys: onko vapauden arvostus hyväksi vain, jos ihmisellä on läheisiä, joiden tukeen nojata?
- **Aineisto:** European Social Survey, kierrokset 9–11 (2018–2024), 33 maata, 159 320 vastaajaa
  (ESS9e03_3, ESS10e03_3, ESS10SCe03_2, ESS11e04_2; ladattu Sikt ESS Data Portalista
  2.12.2026). Raaka-aineisto ei ole repositoriossa (käyttöehdot). Skripti lukee sen
  hakemistosta $ESS_EXTRACT (oletus scan-data/ess/, ei versionhallinnassa). Vain lasketut
  tulokset julkaistaan.
- **Ennen kirjausta ei ole laskettu mitään.** Aineistosta on tarkistettu vain muuttujat,
  vastaajamäärät ja puuttuvien osuudet.
- **Muuttujat:**
  - **Y** = elämään tyytyväisyys `stflife` (0–10).
  - **K** (sääntöjen ja perinteiden arvostus) = käännettyjen (7 − arvo) muuttujien `ipfrule`,
    `imptrad` ja `ipbhprp` keskiarvo (1–6, suurempi = tärkeämpi).
  - **V** (vapauden arvostus) = käännetty `impfree` (1–6).
  - **T** (vähäinen läheisten tuki) = 1, jos `inprdsc` ≤ 1 (enintään yksi ihminen, jonka kanssa
    voi puhua henkilökohtaisista asioista), muuten 0.
  - Uskonnollisuus `rlgdgr` (0–10) ja vasemmisto–oikeisto `lrscale` (0–10).
  - Kieltäytyminen, "en osaa sanoa" ja puuttuva tieto poistetaan analyysikohtaisesti.
- **Malli:** painotettu pienimmän neliösumman regressio, paino `anweight`. Vakioitu: ikä ja ikä²,
  sukupuoli, tulokymmenys (puuttuva omana luokkanaan), koulutus `eisced` (puuttuva omana
  luokkanaan), pääasiallinen toiminta `mnactic`, siviilisääty `maritalb`, asuinalue `domicil`,
  kotitalouden koko (`hhmmb`, katkaistu kahdeksaan). Kiinteät vaikutukset maa × kierros.
- **Epävarmuus:** 90 %:n luottamusväli maaklusteroidulla bootstrapilla (200 toistoa).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Y ~ K + K² | Tukee: K²:n kerroin < 0 ja sen 90 %:n väli ei sisällä nollaa; käänteispiste K:n 5. ja 95. persentiilin välillä; ennuste käänteispisteessä ≥ 0,1 pistettä suurempi kuin kummassakin persentiilissä. Kumoaa: K²:n kerroin ≥ 0 tai käänteispiste välin ulkopuolella. Muuten: ei ratkea |
| T2 Toisto | Sama uskonnollisuudella | Kuten T1 |
| T3 Toisto | Sama vasemmisto–oikeisto-sijainnilla | Kuten T1 |
| T4 Täsmällisyys | Y ~ V + T + V×T | Tukee: V×T:n kerroin < 0 ja sen 90 %:n väli ei sisällä nollaa; vähäisen tuen haitta on V:n 90. persentiilissä vähintään 0,1 pistettä suurempi kuin 10. persentiilissä. Kumoaa: V×T:n kerroin ≥ 0. Muuten: ei ratkea |
| T5 Toisto | T1 ja T4 pelkästään Suomen vastaajilla (bootstrap kierroksittain, ei maittain) | Tukee: T1:n ja T4:n ehdot täyttyvät Suomessa. Kumoaa: kummankin kerroin on Suomessa väärän suuntainen. Muuten: ei ratkea |

- **Kuvaileva:** T1–T4 erikseen Pohjoismaille (Suomi, Ruotsi, Norja, Tanska yhdessä).
- **Rajaus:**
  - Poikkileikkaus: yhteys ei ole syy-yhteys. Tyytyväisyys voi myös vaikuttaa arvoihin ja
    vastaustapaan.
  - Arvokysymykset mittaavat, mitä vastaaja pitää itselleen tärkeänä, eivät yhteisön
    kontrollia. Ulkoisen kontrollin voimakkuutta ESS ei mittaa suoraan.
  - Tanska on mukana vain kierroksella 9.

## H91: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h91()`; raaka-aineisto $ESS_EXTRACT,
  luetaan pyreadstat-kirjastolla).
- **Poikkeamat ja tulkinnat:**
  - Ihmisarvojen kysymykset (K, V) puuttuvat aineistosta kierrokselta 11 kokonaan ja kierroksella
    10 niiltä maista, jotka vastasivat itsetäytettävällä lomakkeella (muun muassa Ruotsi,
    Saksa, Puola). K- ja V-analyyseissä on siksi 83 149 ja 83 591 vastaajaa; uskonnollisuuden ja
    vasemmisto–oikeisto-sijainnin analyyseissä 154 264 ja 135 751.
  - T5:n bootstrap tulkittiin vastaajien uudelleenotannaksi kierroksen sisällä.
- **T1 täsmällisyys: kumoaa.** Sääntöjen ja perinteiden arvostus: neliötermi +0,015 (90 % väli
  +0,002 … +0,031), käyrän pohjakohta −0,17 eli havaitun välin ulkopuolella. Tyytyväisyys
  kasvaa havaitun välin päästä päähän noin 0,4 pistettä.
- **T2 toisto: kumoaa.** Uskonnollisuus: neliötermi +0,009 (+0,007 … +0,012), pohjakohta 1,9;
  kasvu välin päästä päähän noin 0,6 pistettä.
- **T3 toisto: kumoaa.** Vasemmisto–oikeisto: neliötermi +0,011 (+0,006 … +0,015), pohjakohta
  1,0; kasvu vasemmalta oikealle noin 0,7 pistettä.
- **T4 täsmällisyys: kumoaa.** Vähäinen läheisten tuki (19 % vastaajista) −0,65 pistettä;
  vuorovaikutus vapauden arvostuksen kanssa +0,049 (−0,000 … +0,100). Haitta on vapautta paljon
  arvostavilla 0,15 pistettä pienempi kuin vähän arvostavilla.
- **T5 toisto: ei ratkea.** Suomi (noin 3 300 vastaajaa): sääntöjen ja perinteiden neliötermi
  +0,046 (pohjakohta 2,7), vapauden ja tuen vuorovaikutus −0,072 (−0,176 … +0,075).
- **Tila:** kumottu.
- **Kuvaileva, Pohjoismaat yhdessä:** samat käyrät ovat kuperia (pohjakohta havaitun välin
  alapäässä); vapauden ja tuen vuorovaikutus −0,001.
- **Tulkinta:**
  - Kohtuuden käyrää ei löydy omista arvoista, uskonnollisuudesta eikä poliittisesta
    sijainnista. Saman maan sisällä tyytyväisyys kasvaa lähes suoraviivaisesti perinteiden ja
    sääntöjen arvostuksen, uskonnollisuuden ja oikealle sijoittumisen myötä.
  - Läheisten tuki on tärkeää kaikille, myös vapautta arvostaville.
  - Yhteys ei ole syy: tyytyväiset ihmiset voivat myös arvostaa perinteitä, ja kulttuuriset
    vastaustavat vaikuttavat. ESS mittaa omia arvoja, ei yhteisön ulkoista kontrollia.

## H92 ja H92b: ohjaus ja yhteiskunnan toimivuus maatasolla (kirjattu 2.12.2026)

- **Tausta:** H91 testasi kohtuutta yksilön elämään tyytyväisyydellä. Kysymys tarkentui: kantaako
  kohtuullinen ohjaus yhteiskuntaa paremmin kuin heikko tai voimakas, kun tuloksena on
  yhteiskunnan toimivuus (julkinen talous, syntyvyys, työllisyys, eriarvoisuus)?
- **Yksikkö:** maa. Mukana ovat ESS-maat, joille kaikki mittarit ovat saatavilla (EU-maat, Norja,
  Islanti ja Sveitsi; muut puuttuvien Eurostat-tietojen vuoksi pois).
- **Ohjauksen mittarit** (ESS 9–11, painotetut maakeskiarvot, paino anweight, kierrokset
  yhdistetty):
  - S1 sääntöjen ja perinteiden arvostus (K kuten H91; kierrokset 9–10)
  - S2 uskonnollisuus (`rlgdgr`)
  - S3 poliittinen sijainti (`lrscale`, keskiarvo).
- **H92b:n mittarit:**
  - P1 poliittinen polarisaatio (`lrscale`, painotettu keskihajonta)
  - P2 luottamus muihin (`ppltrst`)
  - P3 luottamus instituutioihin (`trstprl`, `trstlgl`, `trstplc` keskiarvo).
- **Toimivuuden mittarit** (Eurostat, keskiarvo 2018–2024; mitään ei ole katsottu ennen kirjausta):
  - O1 julkisen talouden rahoitusjäämä, % BKT:sta (gov_10dd_edpt1, B9, S13); suurempi parempi
  - O2 kokonaishedelmällisyys (demo_find TOTFERRT); suurempi parempi
  - O3 työllisyysaste 20–64 (lfsi_emp_a, EMP_LFS, PC_POP); suurempi parempi
  - O4 tuloerot, Gini (ilc_di12); pienempi parempi.
- **Vakiointi:** BKT asukasta kohden ostovoimakorjattuna (nama_10_pc, CP_PPS_EU27_2020_HAB,
  logaritmi, keskiarvo 2018–2024).

| Hypoteesi | Testi | Asetelma | Tukee / kumoaa |
|---|---|---|---|
| H92 Kohtuus: jokaisella ohjauksen muodolla on toimivuuden kannalta otollinen taso | T1 Täsmällisyys | Jokaiselle 12 parille (S1–S3 × O1–O4): O = a + b·S + c·S² + d·ln BKT. Pari täyttää ehdon, jos käyrän ääripiste on tuloksen paras kohta (c < 0, Ginissä c > 0), se on maiden 10. ja 90. persentiilin välillä, ja leave-one-out-virhe on pienempi kuin mallissa ilman neliötermiä | Tukee: ehto täyttyy vähintään neljässä parissa. Kumoaa: enintään yhdessä. Muuten: ei ratkea |
| H92b Luottamus ja yhtenäisyys kantavat | T1 Toisto | Jokaiselle 12 parille (P1–P3 × O1–O4): osittainen Spearman (ln BKT vakioitu), permutaatio 5 000, Benjamini–Hochberg. Ennuste: vähäinen polarisaatio ja suuri luottamus liittyvät parempaan toimivuuteen | Tukee: vähintään kaksi paria q < 0,1 ennustettuun suuntaan. Kumoaa: yhdessäkään parissa ei ole ennustettua suuntaa. Muuten: ei ratkea |

- **Kuvaileva:** Suomen ja muiden Pohjoismaiden sijainti jokaisella mittarilla.
- **Rajaus:**
  - Noin 30 maata: maatason testin voima on heikko.
  - Yhteys ei ole syy-yhteys. Toimiva yhteiskunta voi myös lisätä luottamusta ja muuttaa arvoja.
  - Arvot ovat ihmisten omia arvoja, eivät yhteisön ulkoista kontrollia.

## H92 ja H92b: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h92()`).
- **Poikkeamat:**
  - Maita on 24–29: rahoitusjäämä puuttuu Norjalta, Islannilta, Sveitsiltä ja muutamalta muulta
    (gov_10dd_edpt1). Iso-Britannia, Israel, Montenegro, Pohjois-Makedonia, Serbia ja Ukraina
    puuttuvat Eurostat-tietojen vuoksi. ESS:n maakoodi GR muutettiin Eurostatin EL:ksi.
  - S1 perustuu kierroksiin 9–10 (arvokysymysten puute, ks. H91).
- **H92 T1 täsmällisyys: kumoaa.** Kohtuuden ehto täyttyi yhdessä parissa kahdestatoista:
  vasemmisto–oikeisto-sijainti × rahoitusjäämä (lakipiste 5,24; maiden 10.–90. persentiili
  4,71–5,60).
- **H92b T1 toisto: ei ratkea.** Ennustettuun suuntaan 7 paria 12:sta; yksikään ei q < 0,1.
  Suurimmat: luottamus muihin × työllisyys ρ = +0,30 (q = 0,85), luottamus instituutioihin ×
  työllisyys ρ = +0,29 (q = 0,85).
- **Tilat:** H92 oletus (yksi kumoava testi heikolla asetelmalla ei säännön mukaan riitä kumottuun), H92b oletus.
- **Kuvaileva, Pohjoismaat** (S1 / S2 / S3 / polarisaatio / luottamus muihin / luottamus
  instituutioihin / rahoitusjäämä / TFR / työllisyys / Gini):
  - Suomi 3,95 / 4,51 / 5,54 / 2,22 / 6,85 / 7,25 / −2,51 / 1,35 / 76,8 / 24,1
  - Ruotsi 3,77 / 2,79 / 5,09 / 2,42 / 5,90 / 6,41 / −0,59 / 1,60 / 81,5 / 25,5
  - Norja 4,20 / 3,20 / 5,06 / 2,38 / 6,60 / 7,23 / – / 1,48 / 80,2 / 22,8
  - Tanska 4,33 / 3,91 / 5,04 / 2,28 / 6,93 / 7,16 / +2,94 / 1,62 / 79,0 / 23,9
- **Tulkinta:**
  - Ohjauksen voimakkuus (arvot, uskonnollisuus, poliittinen sijainti) ei maatasolla selitä
    yhteiskunnan toimivuutta, ei kohtuuden käyränä eikä suoraviivaisesti.
  - Luottamus kulkee työllisyyden kanssa odotettuun suuntaan, mutta heikosti.
  - Suomessa polarisaatio on Pohjoismaiden pienin ja luottamus niiden tasoa, mutta julkinen talous
    ja syntyvyys heikoimmat. Yhtenäisyys ei selitä Suomen eroja naapureihin.

## H93: hallituksen vasemmisto–oikeisto-kallistuma ja yhteiskunnan kehitys (kirjattu 2.12.2026)

- **Kysymys:** millaisia vaikutuksia vasemmisto- ja oikeistohallitukset tuottavat
  yhteiskuntaan? Testi on kaksisuuntainen: kumpaakaan suuntaa ei oleteta paremmaksi, ja
  tulokset raportoidaan molempiin suuntiin.
- **Aineisto:** Comparative Political Data Set 1960–2024 (Armingeon ym., päivitys 2026), 36
  OECD- ja EU-maata. Raakatiedosto on hakemistossa $CPDS_EXTRACT (oletus scan-data/cpds/, ei
  versionhallinnassa); vain lasketut tulokset julkaistaan. Ennen kirjausta aineistosta on katsottu
  vain sarakkeiden nimet, maat ja vuodet.
- **Kallistuma:** L = `gov_left1` − `gov_right1`, eli vasemmistopuolueiden ja
  oikeistopuolueiden osuus hallituksen paikoista (prosenttia, päivillä painotettu). Vaihteluväli
  −100 (täysin oikeistohallitus) … +100 (täysin vasemmistohallitus). Keskustapuolueet eivät vaikuta.
- **Jaksot:** neljän vuoden jaksot 1961–1964, 1965–1968, …, 2021–2024. Kallistuma on jakson
  vuosien keskiarvo.
- **Tulokset** (CPDS:n omat muuttujat):

  | Muuttuja | Mittari jaksolla | Käytännöllinen raja |
  |---|---|---|
  | `realgdpgr` | BKT:n reaalikasvun keskiarvo, % | 0,5 %-yks. |
  | `unemp` | Työttömyysasteen muutos jakson aikana, %-yks. | 1,0 |
  | `empratio` | Työllisyysasteen muutos, %-yks. | 1,0 |
  | `debt` | Julkisen velan muutos, % BKT | 5,0 |
  | `pbal` | Perusjäämän keskiarvo, % BKT | 1,0 |
  | `inflation` | Inflaation keskiarvo, % | 1,0 |
  | `postfisc_gini` | Tulonjaon Gini-kertoimen muutos, pistettä (0–100) | 1,0 |
  | `socexp_t_pmp` | Sosiaalimenojen muutos, % BKT | 1,0 |

  - **Muutokset:** jakson viimeisen vuoden arvo miinus edellisen jakson viimeisen vuoden arvo.
- **Malli:** tulos ~ L + muuttujan taso edellisen jakson lopussa + maan ja jakson kiinteät
  vaikutukset. Vaikutus = kerroin × 200 eli täyden vasemmistohallituksen ja täyden
  oikeistohallituksen ero yhden neljän vuoden jakson aikana.
- **Epävarmuus:** maaklusteroitu bootstrap, 1 000 toistoa; kaksisuuntainen p;
  Benjamini–Hochberg kahdeksan tuloksen yli.
- **Selvä vaikutus:** q < 0,1 ja vaikutuksen itseisarvo vähintään käytännöllinen raja.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Kaikki maat ja jaksot | Tukee: selvä vaikutus vähintään kahdessa tuloksessa (kumpaan suuntaan tahansa). Kumoaa: yhdessäkään tuloksessa vaikutuksen 90 %:n väli ei sulje pois nollaa. Muuten: ei ratkea |
| T2 Toisto | T1:n selvät vaikutukset erikseen jaksoilla 1961–1992 ja 1993–2024 | Tukee: kaikki selvät vaikutukset samansuuntaisia molemmilla puoliskoilla. Kumoaa: jokin selvä vaikutus vaihtaa suuntaa. Muuten (T1:ssä ei selviä vaikutuksia): ei ratkea |

- **Kuvaileva:** Pohjoismaat erikseen sekä Suomen hallitusten kallistuma jaksoittain.
- **Rajaus:**
  - Hallituksen väri ei ole satunnainen. Kiinteät vaikutukset ja lähtötaso vähentävät, mutta eivät
    poista, sitä että vasemmisto ja oikeisto nousevat valtaan erilaisissa tilanteissa. Tulos on
    yhteys, ei puhdas vaikutus.
  - Suomen hallitukset ovat usein laajoja koalitioita, joissa kallistuma on pieni.
  - Neljän vuoden jakso ei tavoita pitkän aikavälin vaikutuksia.

## H93: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h93()`). Ei poikkeamia kirjauksesta.
  Havaintoja 121–444 maa-jaksoa muuttujasta riippuen (Gini-sarja on lyhyin, 26 maata).
- **T1 täsmällisyys: kumoaa.** Täyden vasemmisto- ja täyden oikeistohallituksen ero yhden
  neljän vuoden jakson aikana (90 %:n väli; q):
  - BKT:n reaalikasvu +0,22 %-yks./v (−0,35 … +0,91; 0,94)
  - työttömyysasteen muutos +0,34 (−0,54 … +1,21; 0,94)
  - työllisyysasteen muutos −0,34 (−1,41 … +0,54; 0,94)
  - julkisen velan muutos +1,02 % BKT (−3,46 … +4,68; 0,94)
  - perusjäämä +0,09 (−0,50 … +0,69; 0,94)
  - inflaatio +0,13 (−1,06 … +0,83; 0,94)
  - Ginin muutos +0,64 (−0,18 … +1,34; 0,94)
  - sosiaalimenojen muutos +0,05 (−0,85 … +0,92; 0,94).
  - Yhdenkään väli ei sulje pois nollaa.
- **T2 toisto: ei ratkea** (ei selviä vaikutuksia vertailtavaksi).
- **Tila:** oletus.
- **Kuvaileva:** hallitusten keskimääräinen kallistuma 1961–2024: Suomi +6, Ruotsi +50, Norja
  +25, Tanska −6, Islanti −16. Suomessa kallistuma vaihteli jaksoittain −22:sta (1989–1992) +44:ään
  (1969–1972); 2009–2020 se oli oikealla (−15 … −21).
- **Tulkinta:** puolueväri ei tässä aineistossa ennusta yhteiskunnan kehitystä neljän vuoden
  kaudella. Erot ovat pieniä ja epävarmoja kumpaankin suuntaan.

## H94: hallituksen sijainti, tiukat vaalit ja pitkä aikaväli (kirjattu 2.12.2026)

- **Tausta:** H93 ei löytänyt puoluevärin vaikutusta CPDS:n kolmen puolueryhmän jaolla. H94
  käyttää tarkempaa hallituksen sijaintia, tiukkojen vaalien asetelmaa ja pidempää aikaväliä.
  Testi on kaksisuuntainen.
- **Aineistot:** ParlGov (Döring & Manow, vakaa versio 12.8.2024; $PARLGOV_EXTRACT, oletus
  scan-data/parlgov/) ja CPDS 1960–2024 kuten H93. Raakatiedostot eivät ole repositoriossa.
  ParlGovista on katsottu ennen kirjausta vain taulukot, kattavuus ja Suomen viimeisten
  hallitusten sijainnit.
- **Hallituksen sijainti:** hallituspuolueiden ParlGov-sijaintien (`left_right`, 0–10)
  paikkamäärillä painotettu keskiarvo. Vuoden arvo on vuoden aikana toimineiden hallitusten
  päivillä painotettu keskiarvo; hallitus toimii alkupäivästään seuraavan hallituksen
  alkupäivään.
- **Vaikutuksen yksikkö:** vasemmistohallituksen (sijainti 3,5) ja oikeistohallituksen (6,5) ero.
  Positiivinen = suurempi vasemmistohallituksen aikana.
- **Tulokset, käytännölliset rajat, mallit ja epävarmuus** kuten H93 (kahdeksan CPDS-muuttujaa,
  maan ja jakson kiinteät vaikutukset, lähtötaso vakioitu, maaklusteroitu bootstrap 1 000,
  Benjamini–Hochberg).
- **Tiukat vaalit (T2):**
  - Eduskuntavaalit 1960–2019 maissa, jotka ovat sekä ParlGovissa että CPDS:ssä.
  - Vasemmistoblokki = puolueet, joiden sijainti on alle 5; oikeistoblokki = yli 5.
  - Ero M = vasemmistoblokin ääniosuus miinus oikeistoblokin ääniosuus (%-yks.).
  - Tiukat vaalit: |M| < 5. Vasemmisto "voittaa", jos M > 0.
  - Tulos: muutos vaalivuodesta neljä vuotta eteenpäin (kasvussa, perusjäämässä ja inflaatiossa
    vuosien t+1…t+4 keskiarvo).
  - Malli: tulos ~ voitto + M + voitto × M (paikallinen lineaarinen); vaikutus = voiton kerroin.
  - Ensimmäinen vaihe raportoidaan: kuinka paljon niukka voitto siirtää seuraavan neljän vuoden
    hallituksen sijaintia.
- **Pitkä aikaväli (T3):** kahdeksan vuoden jaksot (1961–1968 … 2017–2024), muuten kuten T1.
  Muutosmuuttujien käytännölliset rajat kaksinkertaistetaan; keskiarvomuuttujien rajat pysyvät.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Neljän vuoden jaksot, ParlGov-sijainti | Tukee: selvä vaikutus (q < 0,1 ja vähintään käytännöllinen raja) vähintään kahdessa tuloksessa. Kumoaa: yhdessäkään tuloksessa 90 %:n väli ei sulje pois nollaa. Muuten: ei ratkea |
| T2 Luonnollinen koe | Tiukat vaalit | Sama sääntö |
| T3 Toisto | Kahdeksan vuoden jaksot | Sama sääntö |

- **Rajaus:**
  - Koalitiomaissa niukka voitto siirtää hallitusta vain osittain, joten T2:n vaikutus on
    laimea; ensimmäinen vaihe kertoo, kuinka laimea.
  - Puolueiden sijainti on kiinteä koko ajalle.
  - Puolueet, joilta puuttuu sijainti, jäävät blokkien ulkopuolelle.

## H94: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h94()`). Ei poikkeamia kirjauksesta.
- **T1 täsmällisyys: kumoaa.** Neljän vuoden jaksot, vasemmisto- (3,5) ja oikeistohallituksen
  (6,5) ero: BKT:n kasvu −0,03, työttömyyden muutos +0,34, työllisyyden muutos −0,33, velan muutos
  +1,40, perusjäämä −0,00, inflaatio −0,16, Ginin muutos +0,35, sosiaalimenojen muutos +0,14.
  Yhdenkään 90 %:n väli ei sulje pois nollaa.
- **T2 luonnollinen koe: ei ratkea.** 111 tiukkaa vaalia 1960–2019 (Gini 24 vaalia, 12 maata).
  Ensimmäinen vaihe: niukka vasemmiston voitto siirsi seuraavan neljän vuoden hallituksen
  sijaintia +0,56 (−0,52 … +1,52), eli ei vasemmalle. Tulokset: työttömyyden muutos −1,65
  (−3,18 … −0,16), työllisyyden muutos +2,44 (+0,78 … +4,10); muiden välit sisältävät nollan.
  Mikään ei q < 0,1 (pienin q 0,19).
- **T3 toisto: kumoaa.** Kahdeksan vuoden jaksot: BKT:n kasvu −0,22, työttömyys +0,43, työllisyys
  −0,76, velka +1,83, perusjäämä −0,43, inflaatio −0,11, Gini +1,38, sosiaalimenot +0,94; kaikkien
  välit sisältävät nollan.
- **Tila:** kumottu (kaksi kumoavaa testiä).
- **Tulkinta:**
  - Hallituksen sijainti vasemmisto–oikeisto-akselilla ei ennusta yhteiskunnan kehitystä neljän
    tai kahdeksan vuoden aikana.
  - Tiukat vaalit eivät koalitiomaissa ratkaise hallituksen väriä (ensimmäinen vaihe puuttuu),
    joten tiukkojen vaalien erot työllisyydessä eivät kerro hallituksen vaikutuksesta.

## H95: rakenteelliset uudistukset vai hallituksen väri (kirjattu 2.12.2026)

- **Tausta:** H93–H94:n mukaan hallituksen puolueväri ei ennusta yhteiskunnan kehitystä.
  Kysymys: vaikuttavatko lakiuudistukset enemmän kuin hallituksen väri?
- **Ennen kirjausta tiedossa:** Erkaantumiskartan luokituksessa yksikään Suomen kymmenestä
  erkaantumisesta ei ylittänyt lakiuudistusten 90. persentiilin rajaa, ja kahdeksan osui
  kirjatun ulkoisen iskun kohdalle. Siksi testi tehdään kaikilla sarjoilla ja vuosilla, ei vain
  erkaantumisilla. Sarjojen ja hallitusten sijainnin välisiä yhteyksiä ei ole laskettu.
- **Aineistot:**
  - Erkaantumiskartan 69 sarjaa: Suomen ero muihin Pohjoismaihin vuosittain
    (src/data/erkaantuminen.json, `countries.FI.gap`).
  - Finlexin hallituksen esitysten otsikot 1996–2019 ($FINLEX_EXTRACT).
  - ParlGov: Suomen hallituksen sijainti vuosittain (kuten H94).
- **Lakiuudistusten osuma:** otsikko sisältää jonkin sarjan aihepiirin hakusanoista.
  Aihepiirit:
  - Työ → `tyo`; Koulutus → `koulutus`; Talous ja Julkinen talous → `talous`; Terveys →
    `terveys`; Toimeentulo → `sosiaaliturva` (hakusanat kuten Erkaantumiskartassa).
  - Uudet ryhmät, kirjattu nyt: Asuminen ja velka → `asuminen` (asunto, asumistu, vuokra,
    kiinteistö, laina); Väestö ja perhe → `perhe` (lapsilisä, vanhempain, äitiys, isyys,
    päivähoi, varhaiskasvatu, kotihoidon tu, perhe).
- **Muuttujat** vuosille t = 1999–2016 (jotta t+3 ≤ 2019):
  - **R** (uudistusten määrä) = aihepiirin hallituksen esitykset vuosina t−3…t.
  - **C** (hallituksen värin muutos) = |hallituksen sijainti(t) − sijainti(t−4)|.
  - **Y** (eron liike) = |ero(t+3) − ero(t)| jaettuna sarjan kolmen vuoden muutosten
    keskihajonnalla.
- **Tunnusluvut:** ρ_R ja ρ_C = Spearman-korrelaatio sarjan sisällä järjestettyjen arvojen
  välillä (sarjan omat sijaluvut), kaikki sarjat yhdessä.
- **p-arvot:** Y:n vuosia siirretään sarjan sisällä kehämäisesti (2 000 kierrosta).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Ajoitus | Ennustavatko aihepiirin lakiuudistukset eron liikettä seuraavien kolmen vuoden aikana? | Tukee: ρ_R > 0 ja p < 0,05. Kumoaa: ρ_R ≤ 0. Muuten: ei ratkea |
| T2 Täsmällisyys | Ennustavatko uudistukset enemmän kuin hallituksen värin muutos? | Tukee: ρ_R − ρ_C ≥ 0,1 ja erotuksen p < 0,05. Kumoaa: ρ_R ≤ ρ_C. Muuten: ei ratkea |

- **Kuvaileva:** ρ_C erikseen sekä aihepiireittäin ρ_R.
- **Rajaus:**
  - Hallituksen esitysten määrä mittaa lainsäädännön aktiivisuutta, ei uudistusten suuruutta.
  - Liike voi olla kumpaan suuntaan tahansa; testi ei kerro, paransivatko uudistukset vai
    heikensivät.
  - Suomessa on vain yksi hallituksen sijainnin sarja, joten C vaihtelee vain ajassa.

## H95: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h95()`). 64 sarjaa (viisi jäi pois liian
  lyhyen sarjan tai puuttuvan aihepiirin vuoksi), 1 042 sarja-vuotta.
- **T1 ajoitus: kumoaa.** ρ_R = −0,09 (p = 0,99). Aihepiireittäin: asuminen ja velka −0,08,
  julkinen talous −0,22, koulutus +0,27, talous −0,19, terveys −0,19, toimeentulo +0,04, työ −0,14,
  väestö ja perhe +0,01.
- **T2 täsmällisyys: kumoaa.** ρ_C = +0,03; ρ_R − ρ_C = −0,12 (p = 0,99).
- **Tila:** kumottu.
- **Tulkinta:**
  - Lainsäädännön vilkkaus samalla alalla tai hallituksen värin vaihdos eivät ennusta Suomen eron
    liikettä naapureihin kolmen vuoden aikana.
  - Tulos sopii Erkaantumiskartan havaintoon, että erkaantumiset osuivat ulkoisiin iskuihin.
  - Esitysten määrä ei mittaa uudistusten suuruutta, ja vilkas lainsäädäntö voi seurata muutosta
    eikä edeltää sitä.

## H96: suurten rakenneuudistusten vaikutus (kirjattu 2.12.2026)

- **Tausta:** H93–H95:n mukaan hallituksen väri tai lainsäädännön määrä eivät ennusta Suomen
  kehitystä. Kysymys: muuttavatko harvat suuret rakenneuudistukset Suomen suuntaa
  tavoittelemallaan alalla?
- **Uudistukset** (valittu ennen laskentaa niiden tunnettuuden ja selvän tavoitemittarin
  perusteella; vuosi = voimaantulo):

  | R | Uudistus | Vuosi | Tavoitemittari (Suomi miinus Ruotsin, Tanskan ja Norjan keskiarvo) | Odotettu suunta |
  |---|---|---|---|---|
  | R1 | Työeläkeuudistus (joustava eläkeikä 63–68, kannustinkarttuma, työttömyysputken ikärajan nosto) | 2005 | Työllisyysaste 55–64 (lfsi_emp_a, EMP_LFS, PC_POP) | ylös |
  | R2 | Työeläkeuudistus (alimman eläkeiän asteittainen nosto, putken poisto) | 2017 | Työllisyysaste 60–64 (lfsa_ergan, citizen TOTAL) | ylös |
  | R3 | Yhteisöveron alennus 24,5 → 20 % | 2014 | Yritysten investoinnit, % BKT (nasa_10_ki P51G_RAT_GDP_BUS) | ylös |
  | R4 | Kilpailukykysopimus (työajan pidennys, sosiaaliturvamaksujen siirto) | 2017 | Nimelliset yksikkötyökustannukset, ln (AMECO PLCD) | alas |

- **Vaikutus:** E = (eron muutos vuodesta T vuoteen T+5) − (eron muutos vuodesta T−5 vuoteen T),
  eli suunnan muutos uudistuksen jälkeen. Kun viimeinen vuosi puuttuu, käytetään viimeisintä
  saatavilla olevaa ja jakso lyhenee (vähintään kolme vuotta jälkeen).
- **Tavallinen vaihtelu (plasebo):** sama E kaikille muille vuosille T saman sarjan sisällä,
  pois lukien vuodet, jotka ovat alle kolmen vuoden päässä uudistuksesta.
- **Uudistus vaikutti**, jos E on odotettuun suuntaan ja ylittää plasebojen 90. persentiilin
  (suuntaan korjattuna).
- **Hallituksen värin vaihdokset (vertailu):** vuodet, joina Suomen hallituksen ParlGov-sijainti
  muuttui vähintään 1,0 yksikköä edellisestä vuodesta. Niille lasketaan sama E kaikilla neljällä
  mittarilla, ja vaihdos "vaikutti", jos |E| ylittää plasebojen |E|:n 90. persentiilin.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | Neljä uudistusta, kukin omalla mittarillaan | Tukee: vähintään kaksi neljästä vaikutti. Kumoaa: enintään yksi vaikutti, ja vähintään kahdessa E oli väärään suuntaan. Muuten: ei ratkea |
| T2 Täsmällisyys | Uudistusten vaikuttaneiden osuus verrattuna värin vaihdosten vaikuttaneiden osuuteen (kaikki vaihdokset × neljä mittaria) | Tukee: uudistusten osuus vähintään 0,25 suurempi. Kumoaa: uudistusten osuus enintään värin vaihdosten osuus. Muuten: ei ratkea |

- **Rajaus:**
  - Neljä uudistusta on pieni määrä. Valinta painottuu tunnettuihin uudistuksiin, joiden
    vaikutuksia on tutkittu, mikä voi suosia väitettä.
  - Naapurimaiden omat uudistukset ja kriisit (2008–2009, 2020) vaikuttavat eroon.
  - Vuoden 2017 eläkeuudistus testattiin jo H23:ssa toisella asetelmalla (ikäryhmittäinen annos).

## H96: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h96()`).
- **Poikkeamat:**
  - R1: lfsi_emp_a alkaa Suomelle vasta 2009, joten 55–64-vuotiaiden työllisyysaste otettiin
    samasta työvoimatutkimuksesta taulukosta lfsa_ergan (citizen TOTAL), kuten R2.
  - R3: Norjalta puuttuu yritysinvestointien suhde; vertailukohta on Ruotsin ja Tanskan
    keskiarvo.
  - R4: AMECO-muuttujan tarkka koodi on 3.1.0.0.PLCD (indeksi kansallisessa valuutassa).
- **T1 luonnollinen koe: tukee.** E (suunnan muutos, odotettuun suuntaan positiivinen) ja
  tavallisen vaihtelun 90. persentiili:
  - R1 eläkeuudistus 2005: E = −4,67 (raja +4,91) → väärä suunta
  - R2 eläkeuudistus 2017: E = +8,23 (raja +6,09; suurempi kuin 94 % muista vuosista) → vaikutti
  - R3 yhteisöveron alennus 2014: E = +3,04 (raja +0,79; suurempi kuin kaikki muut vuodet) →
    vaikutti
  - R4 kilpailukykysopimus 2017: E = +0,076 eli yksikkötyökustannukset nousivat suhteessa
    (odotettu suunta alas) → väärä suunta.
- **T2 täsmällisyys: tukee.** Hallituksen värin vaihdokset 1995, 2019, 2020, 2023 ja 2024; niistä
  laskettavissa olleista 9 mittari-vuodesta 1 ylitti tavallisen vaihtelun (11 %), uudistuksista
  2/4 (50 %).
- **Tila:** tuettu.
- **Tulkinta:**
  - Suuret uudistukset voivat muuttaa suuntaa, hallituksen väri ei juuri muuta.
  - Tulos on kaksijakoinen: kaksi uudistusta muutti suuntaa selvästi, kaksi meni väärään
    suuntaan. Vuoden 2005 eläkeuudistusta edelsi jo alkanut nousu, ja kilpailukykysopimuksen
    palkkamaltti ajoittui osin sopimusta edeltäviin vuosiin.
  - Investointien käänne 2015–2019 osui myös talouden yleiseen elpymiseen.

## H96b: suurten uudistusten testi laajennettuna (kirjattu 2.12.2026)

- **Tausta:** H96 (tuettu) kattoi neljä uudistusta. Laajennus lisää viisi uudistusta, joilla on
  selvä tavoitemittari ja riittävä aineisto (viisi vuotta ennen, vähintään kolme vuotta jälkeen).
  Uusien uudistusten arvoja ei ole katsottu ennen kirjausta.
- **Lisätyt uudistukset:**

  | R | Uudistus | Vuosi | Tavoitemittari (Suomi miinus Ruotsin, Tanskan ja Norjan keskiarvo) | Odotettu suunta |
  |---|---|---|---|---|
  | R5 | Subjektiivisen varhaiskasvatusoikeuden rajaus | 2016 | Varhaiskasvatuksessa olevat alle 3-vuotiaat, % (ilc_caindformal, Y_LT3, H1-29 + H_GE30) | alas |
  | R6 | Varhaiskasvatusoikeuden palautus | 2020 | Sama | ylös |
  | R7 | Takuueläke | 2011 | Köyhyys- tai syrjäytymisriski 65+, % (ilc_peps01, Y_GE65) | alas |
  | R8 | Nuorisotakuu | 2013 | Ei työssä eikä koulutuksessa 15–24, % (edat_lfse_20) | alas |
  | R9 | Oppivelvollisuuden laajennus | 2021 | Koulutuksen keskeyttäneet 18–24, % (edat_lfse_14, POP) | alas |

- **Menetelmä** kuten H96: E = suunnan muutos (viisi vuotta jälkeen, vähintään kolme) miinus viisi
  vuotta ennen; "vaikutti", jos E on odotettuun suuntaan ja ylittää saman sarjan muiden vuosien
  90. persentiilin. Hallituksen värin vaihdokset kuten H96, nyt kaikilla yhdeksällä mittarilla.
- **Kaikki yhdeksän uudistusta (R1–R9) yhdessä:**

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Luonnollinen koe | R1–R9 | Tukee: vähintään neljä yhdeksästä vaikutti (sattumalta odotettavissa noin yksi). Kumoaa: enintään yksi vaikutti. Muuten: ei ratkea |
| T2 Täsmällisyys | Uudistusten vaikuttaneiden osuus verrattuna värin vaihdosten osuuteen kaikilla mittareilla | Tukee: uudistusten osuus vähintään 0,2 suurempi. Kumoaa: enintään yhtä suuri. Muuten: ei ratkea |
| T3 Toisto | Pelkät uudet uudistukset R5–R9 | Tukee: vähintään kaksi viidestä vaikutti. Kumoaa: ei yksikään. Muuten: ei ratkea |

- **Rajaus:**
  - R5 ja R6 koskevat samaa mittaria vastakkaisiin suuntiin; jos kumpikin vaikuttaa, se vahvistaa
    yhteyttä.
  - R6:n ja R9:n jälkeen on vain 3–4 vuotta aineistoa, ja koronavuodet 2020–2021 osuvat niihin.
  - ilc_peps01 päättyy vuoteen 2020 (vanha määritelmä); R7:n jakso mahtuu siihen.

## H96b: tulokset

- **Laskettu:** 2.12.2026 (scripts/naytto/build.py, `h96b()`).
- **Poikkeama:** T2:n vertailussa ero oli täsmälleen 0,20; liukulukujen pyöristys tulkitsi sen
  ensin rajan alittavaksi. Vertailuun lisättiin toleranssi, jolloin kirjattu ehto "vähintään
  0,2" täyttyy.
- **Uudistukset** (E ja tavallisen vaihtelun raja):
  - R1 eläkeuudistus 2005: −4,67 (+4,91) → väärä suunta
  - R2 eläkeuudistus 2017: +8,23 (+6,09) → vaikutti
  - R3 yhteisöveron alennus 2014: +3,04 (+0,79) → vaikutti
  - R4 kilpailukykysopimus 2017: +0,08 (+0,07) → väärä suunta
  - R5 varhaiskasvatusoikeuden rajaus 2016: +6,07 (+11,25) → väärä suunta
  - R6 varhaiskasvatusoikeuden palautus 2020: +0,17 (+13,23) → ei erotu
  - R7 takuueläke 2011: −2,50 köyhyysriskissä (raja −0,13) → vaikutti
  - R8 nuorisotakuu 2013: −1,07 (+2,43) → ei erotu
  - R9 oppivelvollisuuden laajennus 2021: +5,68 keskeyttäneissä (+4,97) → väärä suunta.
- **T1 luonnollinen koe: ei ratkea** (3/9 vaikutti).
- **T2 täsmällisyys: tukee.** Värin vaihdoksista 2/15 ylitti tavallisen vaihtelun (13 %),
  uudistuksista 3/9 (33 %).
- **T3 toisto: ei ratkea** (uusista 1/5 vaikutti).
- **Tila:** ehdokas.
- **Havainto (ei muuta tulosta):** Eurostatin työvoimatutkimuksen menetelmä muuttui vuonna 2021.
  R9:n ja R6:n jälkeiset luvut voivat osin johtua siitä.
- **Tulkinta:** kolme yhdeksästä uudistuksesta muutti suuntaa odotetusti ja selvästi. Onnistuneet
  kohdistuivat suoraan rahaan tai ikärajoihin (eläkeikä, yhteisövero, takuueläke).
  Palveluihin ja käyttäytymiseen kohdistuneet (varhaiskasvatus, nuorisotakuu,
  oppivelvollisuus) eivät erottuneet tai menivät väärään suuntaan. Tämä on jälkikäteinen havainto,
  ei testi.

## H97: rahaan ja ikärajoihin kohdistuvat uudistukset onnistuvat useammin kuin palveluihin kohdistuvat (kirjattu 2.12.2026)

- **Tausta:** H96b:ssä kaikki kolme vaikuttanutta uudistusta kohdistuivat suoraan rahaan tai
  ikärajoihin, ja palveluihin kohdistuneet eivät erottuneet. Havainto tehtiin tulosten jälkeen,
  joten se testataan nyt uudella uudistusjoukolla. Yhtään H96–H96b:n uudistusta ei käytetä.
- **Luokitus ennen laskentaa:**
  - **Raha ja ikärajat:** uudistus muuttaa suoraan etuuden tasoa tai kestoa, veroa tai
    ikärajaa.
  - **Palvelut:** uudistus muuttaa palvelun järjestämistä, saatavuutta tai sisältöä.
- **Uudistukset** (Suomi miinus Ruotsin, Tanskan ja Norjan saatavilla olevien keskiarvo; arvoja
  ei ole katsottu ennen kirjausta):

  | U | Uudistus | Vuosi | Luokka | Tavoitemittari | Odotettu suunta |
  |---|---|---|---|---|---|
  | M1 | Ansiosidonnaisen päivärahan enimmäiskeston lyhennys (500 → 400 päivää) | 2017 | raha | Pitkäaikaistyöttömien osuus työttömistä, 15–74 (une_ltu_a, LTU, PC_UNE) | alas |
  | M2 | Asuntolainan korkovähennyksen asteittainen alentaminen | 2012 | raha | Kotitalouksien velka, % tuloista (nasa_10_ki DIR_S14_S15) | alas |
  | M3 | Yrittäjävähennys | 2017 | raha | Yrittäjien osuus työllisistä, 15–64 (lfsa_esgan SELF / lfsa_egan, citizen TOTAL) | ylös |
  | P1 | TE-palvelu-uudistus (palvelulinjat, palvelujen uudelleenjärjestely) | 2013 | palvelut | Työttömistä seuraavalla neljänneksellä töissä, % (lfsi_long_q UNE_EMP, vuosikeskiarvo) | ylös |
  | P2 | Terveydenhuoltolaki (hoitoon pääsy, hoitopaikan valinta) | 2011 | palvelut | Lääkärinhoidon tarve täyttymättä hinnan, matkan tai jonon vuoksi, 16+ (hlth_silc_08, TXP_TFAR_WLIST, TOTAL) | alas |
  | P3 | Ammatillisen koulutuksen reformi | 2018 | palvelut | Ei työssä eikä koulutuksessa 20–24, % (edat_lfse_20, NEMP) | alas |

- **Menetelmä** kuten H96: suunnan muutos viisi vuotta jälkeen (vähintään kolme) miinus viisi
  vuotta ennen; "vaikutti", jos odotettuun suuntaan ja yli saman sarjan muiden vuosien 90.
  persentiilin.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Vaikuttaneiden osuus luokittain | Tukee: rahauudistuksista vaikutti vähintään kaksi kolmesta ja palveluuudistuksista enintään yksi. Kumoaa: palveluuudistuksista vaikutti vähintään yhtä suuri osuus kuin rahauudistuksista. Muuten: ei ratkea |

- **Rajaus:**
  - Kolme ja kolme uudistusta on pieni joukko; tulos on suuntaa antava.
  - P3:n jakso osuu Eurostatin työvoimatutkimuksen menetelmämuutokseen (2021).
  - Uudistusten valinta perustuu tunnettuuteen ja mittarin saatavuuteen.

### H97: tulokset (laskettu 2.12.2026)

- **Poikkeama:** P1:n sarja (lfsi_long_q, Suomi miinus naapurit) alkaa 2010 ja P2:n (hlth_silc_08)
  2008, joten kirjattua viiden vuoden esijaksoa ei ole. Saatavuutta ei tarkistettu ennen kirjausta.
  Kirjatulla tavalla P1 ja P2 ovat "ei laskettavissa" eivätkä vaikuttaneita. Herkkyystarkasteluna
  ne laskettiin lyhyemmällä esijaksolla (kolme vuotta, skaalattuna viiteen). Herkkyystarkastelu
  ei muuta kirjattua tulosta.
- **T1 täsmällisyys: ei ratkea.** Rahauudistuksista vaikutti 1/3, palveluista 0/3 (laskettavissa 1).

  | U | E (odotettuun suuntaan +) | 90 %:n raja | Vertailuvuosia | Tulos |
  |---|---|---|---|---|
  | M1 keston lyhennys 2017 | +4,47 | +2,94 | 4 | vaikutti |
  | M2 korkovähennys 2012 | −12,46 | −14,72 | 18 | väärä suunta |
  | M3 yrittäjävähennys 2017 | +0,32 | +1,16 | 18 | ei erotu |
  | P1 TE-palvelut 2013 | – | – | 7 | ei laskettavissa (herkkyys: +5,90 > −1,43, vaikuttaisi) |
  | P2 terveydenhuoltolaki 2011 | – | – | 9 | ei laskettavissa (herkkyys: +6,58 > −0,01, vaikuttaisi) |
  | P3 ammatillinen reformi 2018 | −0,07 | −3,25 | 13 | väärä suunta |

  - Herkkyystarkastelussa palveluista vaikuttaisi 2/3, mikä täyttäisi kumoamisehdon
    (palvelujen osuus ≥ rahan osuus).
  - P2:n lyhyt esijakso alkaa vuodesta 2008. Sen EU-SILC-arvossa on menetelmämuutos
    (ks. Selittämätön), joten P2:n herkkyystulos on epävarma.
  - M1:n raja perustuu vain neljään vertailuvuoteen.
- **Status: oletus.** H96b:n jälkikäteinen jako (raha ja ikärajat onnistuvat, palvelut eivät) ei
  toistunut uudella joukolla. Herkkyystarkastelu viittaa pikemmin päinvastaiseen.

## H98: työttömyysturvan taso pidentää työttömyyttä – annos–vaste (kirjattu 2.12.2026)

- **Tausta:** H96–H97:n uudistustestit käyttivät tapahtumaa (uudistus tehtiin / ei tehty).
  H97:n jälkeen todennäköisin selitys onnistumiselle on uudistuksen suoruus. H98 mittaa
  uudistuksen annoksen suoraan: kuinka suuren osan tuloista työttömyysturva korvaa ja kuinka
  paljon työn vastaanottamisesta jää käteen.
- **Aineisto:** OECD TaxBEN (sdmx.oecd.org, DF_NRR ja DF_PTRUB), Suomi, Ruotsi, Tanska ja Norja
  2001–2025. Haetut tiedostot tallennetaan kansioon $TAXBEN_EXTRACT (oletus scan-data/taxben/).
  Ennen kirjausta on katsottu vain ulottuvuudet ja kattavuus, ei arvoja.
- **Annos D1 (nettokorvausaste, %):** TaxBEN NHIDU. Kaikkien seuraavien solujen keskiarvo:
  - kotitaloudet: yksin asuva ilman lapsia (S_C0) sekä pari ja kaksi lasta, puoliso ei
    ansiotuloja eikä etuutta (C_C2, NOEARN_UNEMP_WO_CONBEN)
  - aiempi palkka 67 % ja 100 % keskipalkasta
  - työttömyyden kesto 2, 12, 24 ja 60 kuukautta
  - toimeentulotuki ja asumistuki mukana (YES/YES).
- **Annos D2 (työhön siirtymisen efektiivinen veroaste, %):** TaxBEN TLBDSNJ (DF_PTRUB).
  Kaikkien seuraavien solujen keskiarvo:
  - uuden työn palkka 67 % keskipalkasta
  - samat kotitaloudet kuin D1:ssä
  - työttömyyden kesto 2 ja 12 kuukautta
  - toimeentulotuki ja asumistuki mukana
  - ei tilapäistä työhönpaluuetuutta.
- **Tulokset:**
  - **Y1:** pitkäaikaistyöttömien (≥ 12 kk) osuus työttömistä, 15–74 (Eurostat une_ltu_a
    2009–). Ennen vuotta 2009 käytetään sarjaa une_ltu_a_h, jota siirretään maittain
    päällekkäisten vuosien keskimääräisellä erolla.
  - **Y2:** työttömistä seuraavalla neljänneksellä työssä, % (lfsi_long_q UNE_EMP,
    vuosikeskiarvo vähintään kolmesta neljänneksestä, 2010–).
- **Malli:** paneeli maa × vuosi: Y(t) = maa + vuosi + β·D(t−1).
  - Vuosivaikutukset poistavat yhteiset suhdanteet. Vaikutus raportoidaan 10 %-yksikön
    annoksen muutosta kohden.
  - p (yksisuuntainen) kehämäisellä siirrolla: D-sarjaa siirretään maittain satunnaisesti
    vähintään kolme vuotta, 2 000 toistoa, siemen 98.

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Annos–vaste | D1 → Y1 | Tukee: β > 0 ja p < 0,05. Kumoaa: β ≤ 0. Muuten: ei ratkea |
| T2 Annos–vaste | D2 → Y2 | Tukee: β < 0 ja p < 0,05. Kumoaa: β ≥ 0. Muuten: ei ratkea |

- **Rajaus:**
  - TaxBEN kuvaa säännöt mallikotitalouksille, ei todellisia saatuja etuuksia eikä niiden
    kattavuutta.
  - Neljä maata on pieni paneeli. Vaikutus tunnistuu maiden sisäisistä muutoksista, joita
    voi olla vähän.
  - Eurostatin työvoimatutkimuksen sarjoissa on katkos vuonna 2021.

## H99: talouspolitiikan suunta vaikuttaa, vaikka yleinen vasemmisto–oikeisto-sijainti ei näyttänyt vaikuttavan (kirjattu 2.12.2026)

- **Tausta:** H93–H94 eivät löytäneet hallituksen värin vaikutusta. Yksi
  vasemmisto–oikeisto-luku voi kuitenkin peittää sen, että hallitus muutti talouspolitiikan
  suuntaa mutta ei arvokysymysten suuntaa, tai päinvastoin. Chapel Hill Expert Survey (CHES)
  erottaa nämä akselit, ja arviot muuttuvat ajassa. Testi on kaksisuuntainen.
- **Aineistot:**
  - CHES trendiaineisto 1999–2024 (1999-2024_CHES_dataset_meansV2.csv; $CHES_EXTRACT,
    oletus scan-data/ches/).
  - ParlGov ja CPDS kuten H94.
  - Raakatiedostot eivät ole repositoriossa.
  - Ennen kirjausta on katsottu vain sarakkeet, aaltovuodet (1999, 2002, 2006, 2010, 2014,
    2019, 2024) ja ParlGov–CHES-yhdistyksen kattavuus, ei sijainteja.
- **Puolueen sijainti:** CHES lrecon (talous, 0–10), galtan (arvot, 0–10) ja lrgen (yleinen,
  0–10).
  - Aaltojen välillä arvot interpoloidaan lineaarisesti puolueittain. Ensimmäistä aaltoa
    ennen ja viimeisen jälkeen sijainti pidetään vakiona.
  - Puolue yhdistetään CHES-tietoon ParlGovin `chess`-tunnuksella.
- **Hallituksen sijainti:** hallituspuolueiden paikkamäärillä painotettu keskiarvo; vuoden arvo
  päivillä painotettuna kuten H94.
  - Vuosi otetaan mukaan, jos CHES-sijainnin saaneilla puolueilla on vähintään 75 % vuoden
    hallituspaikoista (päivillä painotettuna).
- **Jaksot:** neljän vuoden jaksot 2000–2003 … 2020–2023 (kuusi jaksoa). Mukana ovat CPDS:n
  maat, joilla on ParlGov- ja CHES-tieto.
- **Tulokset, käytännölliset rajat ja malli** kuten H94 T1:
  - kahdeksan CPDS-muuttujaa
  - maan ja jakson kiinteät vaikutukset, lähtötaso vakioitu
  - maaklusteroitu bootstrap 1 000, Benjamini–Hochberg
  - siemen 99.
- **Vaikutuksen yksikkö:** sijaintien 3,5 ja 6,5 ero (vasen miinus oikea, kerroin × −3).

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Täsmällisyys | Talousakseli lrecon yksin | Tukee: selvä vaikutus (q < 0,1 ja vähintään käytännöllinen raja) vähintään kahdessa tuloksessa. Kumoaa: yhdessäkään tuloksessa 90 %:n väli ei sulje pois nollaa. Muuten: ei ratkea |
| T2 Toisto | lrecon ja galtan samassa mallissa, arvioidaan lrecon | Sama sääntö |
| T3 Täsmällisyys | Peittääkö yleinen akseli? lrgen samassa otoksessa | Tukee: T1:ssä vähintään kaksi selvää vaikutusta ja lrgen-mallissa vähemmän kuin T1:ssä. Kumoaa: T1:n selviä vaikutuksia ei ole enemmän kuin lrgen-mallissa. Muuten: ei ratkea |

- **Kuvaileva lisä:** Suomen, Ruotsin ja Tanskan hallitusten sijainti molemmilla akseleilla
  vuosittain. Norja ei ole CHES:ssä.
- **Rajaus:**
  - Asiantuntija-arviot ovat suhteellisia oman maan puoluekenttään.
  - Kuusi jaksoa on lyhyt aika.
  - Tulokset ovat talouden ja julkisen talouden mittareita, joten galtan-akselin vaikutusta
    arvoihin ei testata.

### H98: tulokset (laskettu 2.12.2026)

- **Laskettu:** scripts/naytto/build.py, `h98()`. Ei poikkeamia kirjauksesta.
  - Y1:n vanhan sarjan siirrot: Suomi +5,26, Ruotsi −1,33, Tanska 0,00 (sarjat samat
    päällekkäisinä vuosina), Norja +6,08 %-yks.
  - D1 on 16 mallisolun keskiarvo, D2 neljän.
- **T1 annos–vaste: ei ratkea.** Kun nettokorvausaste nousee 10 %-yks., pitkäaikaistyöttömien
  osuus nousee seuraavana vuonna +1,34 %-yks. (p = 0,281; 96 maa-vuotta, 2002–2025).
- **T2 annos–vaste: tukee.** Kun työhön siirtymisen efektiivinen veroaste nousee 10 %-yks.,
  työttömistä seuraavalla neljänneksellä työllistyvien osuus muuttuu −6,49 %-yks.
  (p = 0,001; 64 maa-vuotta, 2010–2025).
- **Jälkikäteiset herkkyystarkastelut** (eivät kirjattuja testejä, eivät muuta tulosta):

  | Tarkastelu | T1 | T2 |
  |---|---|---|
  | Ilman Suomea | +3,95 | −8,08 |
  | Ilman Ruotsia | −1,60 | +0,02 |
  | Ilman Tanskaa | +0,16 | −5,95 |
  | Ilman Norjaa | +1,92 | −9,35 |
  | Vain vuodet ennen 2021 | −0,32 | −2,87 |

  T2:n yhteys nojaa suurelta osin Ruotsiin.
- **Status: ehdokas.**

### H99: tulokset (laskettu 2.12.2026)

- **Laskettu:** scripts/naytto/build.py, `h99()`.
- **Poikkeamat:**
  - Vuoden sijainti lasketaan vain, jos CHES-sijainnin saaneet hallitukset kattavat vuodesta
    vähintään 300 päivää. Tätä ei kirjattu.
  - Puolueet, joilla on nolla paikkaa, ohitetaan. Tämä on tekninen korjaus.
- **T1 täsmällisyys: kumoaa.** 25 maata. Yhdenkään tuloksen 90 %:n väli ei sulje pois nollaa;
  selviä vaikutuksia 0.
  - Suurimmat erot (vasen hallitus miinus oikea): julkinen velka −4,29 % BKT:sta
    (−10,01 … +0,51), työllisyysaste +0,80 %-yks. (−0,15 … +2,02).
- **T2 toisto: ei ratkea.** Kun arvoakseli on mallissa, työllisyysasteen muutos on
  +1,41 %-yks. (90 % väli +0,04 … +2,50). q = 0,58, joten selviä vaikutuksia on 0.
- **T3 täsmällisyys: kumoaa.** Yleinen akseli lrgen: selviä vaikutuksia 0. Talousakselilla
  selviä vaikutuksia ei ole enemmän kuin yleisellä akselilla.
- **Kuvaileva:** Suomen hallitusten talous- ja arvoakseli ovat liikkuneet yhdessä.
  - Talousakseli: 2020–2022 noin 4,1; 2024 7,95.
  - Arvoakseli: 2020–2022 noin 3,4; 2024 6,8.
- **Status: kumottu.**

## H100: VM:n budjettiehdotukset ovat lähempänä EK:n kuin SAK:n tavoitteita (kirjattu 4.12.2026)

- **Kirjattu:** 4.12.2026, ennen kuin yhtäkään lähdettä on luettu. Käyttäjän kysymys: maksattiko EK
  etujaan valtionvelalla? Ensimmäinen lenkki testataan erikseen: toteutuvatko VM:n ehdotuksissa
  EK:n tavoitteet useammin kuin SAK:n. Henkilökytkökset ja vertailukohdat (EU-komissio,
  arviointineuvosto) jätetään käyttäjän päätöksellä pois.
- **Väite:** VM:n talousarvioehdotus toteuttaa EK:n julkisia budjettitavoitteita useammin kuin SAK:n.
- **Aineisto:**
  - VM: valtiovarainministeriön talousarvioehdotus (elokuu) ja sen tiedote, budjettivuodet
    2016–2026. Ei hallituksen lopullista esitystä.
  - EK ja SAK: järjestön viimeisin julkinen budjetti- tai budjettiriihitavoite, joka on julkaistu
    ennen kyseisen vuoden VM:n ehdotusta. Jos järjestöltä ei löydy vuodelta tavoitteita, vuosi jää
    pois sen osalta, ja puuttuvat vuodet raportoidaan. Lähteiksi kelpaavat järjestön omat sivut ja
    niiden arkistoversiot (web.archive.org).
  - Jos käytettävissä on alle viisi vuotta, joilta löytyvät molempien järjestöjen tavoitteet,
    testejä ei lasketa; tulos raportoidaan kuvailevana.
- **Luokittelu (järjestys lukitaan):**
  1. Ensin poimitaan järjestöjen tavoitteet, ennen VM:n ehdotusten lukemista. Tavoite on
     konkreettinen vaatimus, jolla on suunta (esim. "ansiotuloveroa kevennettävä",
     "työttömyysturvaa ei saa heikentää", "alijäämää pienennettävä"). Yleiset arvolauseet ilman
     suuntaa eivät ole tavoitteita.
  2. Sitten luetaan VM:n ehdotus ja jokaiselle tavoitteelle annetaan arvo: +1 toteutuu (ehdotus
     liikkuu vaadittuun suuntaan), 0 ei muutosta tai ei mainintaa, −1 vastaan (ehdotus liikkuu
     vastakkaiseen suuntaan).
  3. "Ei saa heikentää" -tyyppinen torjuntatavoite saa arvon +1, jos heikennystä ei ehdoteta, ja −1,
     jos ehdotetaan.
  4. Jos ehdotus kertoo toimen euromääräisen vaikutuksen, se kirjataan.
- **Luotettavuus:** käyttäjä tarkistaa satunnaisotoksen (20 %, vähintään 15 tavoitetta) sekä
  tavoitteiden poiminnan että arvon. Jos yhtäpitävyys on alle 80 %, tulokset merkitään
  "luokittelu epävarma".

| Testi | Asetelma | Tukee / kumoaa |
|---|---|---|
| T1 Toteutumisaste | Keskiarvoarvo EK − SAK, kaikki vuodet yhdessä; 90 %:n väli bootstrapilla, otanta vuosittain | Tukee: ero ≥ 0,2 ja väli ei sisällä nollaa. Kumoaa: ero ≤ 0. Muuten: ei ratkea |
| T2 Vastakkaiset kysymykset | Kysymykset, joissa EK ja SAK vaativat samana vuonna vastakkaista suuntaa; ratkaistuista (arvo ≠ 0) EK:n suuntaan menneiden osuus, binomitesti 1/2:ta vastaan | Tukee: osuus ≥ 2/3 ja p < 0,05. Kumoaa: osuus ≤ 1/2. Muuten: ei ratkea |
| T3 Toisto | T1 erikseen kolmen hallituksen aikana (Sipilä: budjetit 2016–2019, Rinne/Marin: 2020–2023, Orpo: 2024–2026) | Tukee: ero > 0 kaikissa kolmessa. Kumoaa: ero ≤ 0 vähintään kahdessa. Muuten: ei ratkea |

- **Status-sääntö:** tuettu, jos T1 ja T2 tukevat ja T3 ei kumoa; kumottu, jos T1 kumoaa; muuten
  ehdokas.
- **Kuvaileva:** toteutuneiden tavoitteiden euromääräinen vaikutus budjettiin järjestöittäin
  (lisäsivätkö toteutuneet tavoitteet alijäämää vai pienensivätkö); tavoitteiden lukumäärä
  aihepiireittäin.
- **Rajaukset:**
  - Toteutuminen ei ole vaikutusvaltaa. VM voi päätyä samaan kuin EK omista lähtökohdistaan
    (budjettisäännöt, oma talousanalyysi). Tulos kertoo samansuuntaisuudesta, ei siitä, kuka
    vaikutti kehen.
  - Muutosta vaativa tavoite toteutuu harvemmin kuin nykytilan puolustaminen. Kuvailevana
    raportoidaan erikseen muutos- ja torjuntatavoitteiden toteutumisaste kummallekin järjestölle.
  - VM:n ehdotus tehdään hallituksen kehysten sisällä, joten se heijastaa myös hallituksen linjaa.

### H100: muutos ennen aineiston lukemista (kirjattu 4.12.2026)

- **Syy:** saatavuustarkistus (vain otsikot ja päivämäärät, ei sisältöjä) osoitti, että EK ja SAK
  julkaisevat budjettitavoitteensa hallituksen budjettiriihtä varten, yleensä VM:n elokuisen
  ehdotuksen jälkeen. Alkuperäisellä aikasäännöllä EK:lta löytyisi tavoitteet noin kolmelta vuodelta,
  jolloin testejä ei laskettaisi. Alkuperäinen kirjaus jää voimaan sellaisenaan; sen tulos raportoidaan
  (vuosien määrä), ja varsinaiset testit lasketaan alla olevilla asetelmilla A ja B. Käyttäjä hyväksyi
  muutoksen.
- **Tavoitteiden aikaikkuna (A ja B):** järjestön julkaisut 1.5. – budjettiriihen alkua edeltävä päivä
  samana vuonna. Riihen alkupäivä tarkistetaan valtioneuvoston tai VM:n tiedotteesta; jos sitä ei saada,
  käytetään päivää ennen ensimmäistä EK:n tai SAK:n riihen tuloksia kommentoivaa tiedotetta. Myös
  järjestön yhteiset kannanotot muiden järjestöjen kanssa (esim. elinkeinoelämän järjestöt,
  palkansaajakeskusjärjestöt) lasketaan sen tavoitteiksi.
- **Asetelma A (ensisijainen): VM:n talousarvioehdotus.** Tavoitteet, jotka vastaavat suoraan VM:n
  ehdotukseen (esim. "VM:n ehdottama leikkaus on peruttava"), jätetään A:sta pois, koska ne
  luokittuisivat automaattisesti arvoon −1. Ne ovat mukana B:ssä. Poistettujen määrä raportoidaan
  järjestöittäin.
- **Asetelma B (toissijainen): hallituksen talousarvioesitys** (varsinainen esitys, ei lisätalousarviot).
- **Suunnan vertailukohta:** ehdotus liikkuu tavoitteen suuntaan, jos se muuttaa veroa, etuutta tai
  määrärahaa vaadittuun suuntaan voimassa olevaan lakiin tai edellisen vuoden talousarvioon nähden,
  sellaisena kuin asiakirja itse muutoksen kuvaa. Aiemmin päätettyjen muutosten toimeenpano lasketaan
  mukaan. Julkisen talouden linjaa koskevat tavoitteet ("alijäämää pienennettävä", "velkaantuminen
  taitettava", "elvytettävä") luokitellaan asiakirjan oman budjettitalouden alijäämäluvun mukaan
  edelliseen vuoteen verrattuna.
- **Testit:** T1–T3 ja status-sääntö kuten alkuperäisessä kirjauksessa, erikseen A:lle ja B:lle. Status
  annetaan A:n perusteella; B raportoidaan rinnalla.
- **Kuvaileva lisäys:** toteutumisasteen ero A − B järjestöittäin (näkyykö kallistus virkamiesvalmistelussa
  vai poliittisessa vaiheessa).

### H100: tulokset (laskettu 4.12.2026)

Aineisto: 144 tavoitetta (EK 72, SAK 72), budjetit 2016–2026. Luokittelu `scripts/naytto/h100/coding.tsv`,
testit `scripts/naytto/h100/tests.py` → `scripts/naytto/h100/results.json` (bootstrap 2 000 toistoa,
siemen 100). Asetelma A kattaa 121 tavoitetta (budjetit 2017–2026, koska VM:n ehdotusta 2016 ei ole
julkaistu), B kaikki 144.

- **Luotettavuus:** käyttäjä tarkisti satunnaisotoksen, 29 tavoitetta (20 %, siemen 100,
  `docs/h100-tarkistusotos.md`) ennen testien laskemista. Yhtäpitävyys 29/29 = 100 %.
- **Alkuperäinen aikasääntö:** EK:n tavoitteita ennen VM:n ehdotusta olisi löytynyt noin kolmelta
  vuodelta, joten alkuperäisellä asetelmalla testejä ei laskettu (kuten muutoksessa todettiin).
- **A:sta poistetut reaktiiviset tavoitteet** (vastaavat suoraan VM:n ehdotukseen): EK 9, SAK 11.

| Testi | A: VM:n ehdotus | B: hallituksen esitys |
|---|---|---|
| T1 Toteutumisaste | EK +0,115 (n 61), SAK +0,050 (n 60); ero +0,065, 90 %:n väli −0,19 … +0,32 → **ei ratkea** | EK −0,014 (n 72), SAK +0,056 (n 72); ero −0,069, väli −0,34 … +0,20 → **kumoaa** |
| T2 Vastakkaiset kysymykset | ratkenneita 6, EK:n suuntaan 2 (0,33), p = 0,89 → **kumoaa** | ratkenneita 6, EK:n suuntaan 2 (0,33), p = 0,89 → **kumoaa** |
| T3 Toisto | Sipilä (2017–2019) −0,01; Rinne/Marin −0,33; Orpo +0,47 → **kumoaa** (ero ≤ 0 kahdessa) | Sipilä −0,16; Rinne/Marin −0,56; Orpo +0,41 → **kumoaa** |

- **Status (sääntö A:n perusteella): ehdokas.** Kirjattu sääntö antaa tilan "kumottu" vain, jos T1 kumoaa;
  A:ssa T1 ei ratkea, joten sääntö päätyy kohtaan "muuten ehdokas". Yksikään testi ei kuitenkaan tue:
  T2 ja T3 kumoavat, ja B:ssä myös T1 kumoaa. Ks. poikkeama 4.
- **T2:n parit** (`scripts/naytto/h100/pairs.tsv`): 2018 työn verotuksen kevennyksen koko (A: SAK),
  2021 finanssipolitiikan linja (SAK), 2021 yritystuet (SAK), 2021 lisäpäivät (vain B: SAK),
  2022 työttömyysturva (SAK), 2023 ansiotuloverotus (ratkeamaton: molemmat +1, koska kevennys oli
  indeksitarkistus ja sote-neutralointi eikä "iso kevennys"), 2024 sosiaaliturvan heikennykset (EK),
  2024 menosäästöt (EK). EK:n suuntaan ratkenneet kysymykset ovat molemmat Orpon hallituksen
  ensimmäisestä budjetista.
- **Kuvaileva, toteutuneiden tavoitteiden euromääräinen vaikutus budjettitalouteen** (+ vahvistaa;
  vain tavoitteet, joille asiakirja antaa euromäärän):
  - A: EK 16 tavoitetta yhteensä −1 826 M€, SAK 19 tavoitetta −236 M€. EK:n summasta −893 M€ on
    vuoden 2023 ansiotuloverotus, josta indeksitarkistus −495 ja sote-uudistuksen neutralointi −319;
    ilman niitä EK −1 012 M€.
  - B: EK 19 tavoitetta −2 401 M€, SAK 27 tavoitetta −1 185 M€.
  - Molempien järjestöjen toteutuneet tavoitteet heikensivät budjettitasapainoa; EK:n enemmän, koska sen
    tavoitteet ovat useammin veronkevennyksiä ja menolisäyksiä, SAK:n useammin torjuntoja (euro 0).
- **Kuvaileva, muutos- ja torjuntatavoitteet** (+1-osuus): A: EK muutos 31 % (n 49), torjunta 50 %
  (n 12); SAK muutos 31 % (n 39), torjunta 48 % (n 21). B: EK 31 % / 35 %, SAK 41 % / 42 %.
- **Kuvaileva, aihepiirit** (A, keskiarvo): EK verot +0,29 (17), etuudet +0,08 (12), menot +0,05 (21),
  linja +0,17 (6), koulutus −0,20 (5); SAK verot +0,32 (19), etuudet −0,12 (16), menot −0,08 (12),
  linja +0,50 (4), koulutus −0,22 (9).
- **Kuvaileva, A − B samoilla tavoitteilla:** EK +0,115 → +0,131 (4 tavoitteen arvo muuttui), SAK
  +0,050 → +0,033 (8 muuttui). Riihi ei kallistanut kokonaiskuvaa kumpaankaan suuntaan.
- **Tulkinta:** VM:n ehdotus ei ole järjestelmällisesti lähempänä EK:ta kuin SAK:ta. Kallistus vaihtuu
  hallituksen mukaan: Rinne/Marinin aikana ehdotukset olivat lähempänä SAK:ta, Orpon aikana EK:ta, ja
  Sipilän aikana ero oli nolla. Tämä sopii siihen, että VM laatii ehdotuksen hallituksen kehysten ja
  ohjelman sisällä. Samansuuntaisuus ei kerro vaikutusvallasta kumpaankaan suuntaan.

**Poikkeamat ja täsmennykset**

1. **Budjettiin kuulumattomat tavoitteet:** vain tavoitteet, joiden toteutuminen näkyy talousarviossa,
   poimittiin (esim. työehtosopimuksia koskevat vaatimukset jätettiin pois).
2. **Yhteiset kannanotot ja blogit:** järjestön yhteiset kannanotot muiden järjestöjen kanssa ja
   järjestön sivuilla julkaistut blogit laskettiin sen tavoitteiksi.
3. **Reaktiivisten tavoitteiden B-sääntö:** arvo ratkaistiin sen mukaan, säilyivätkö juuri VM:n
   ehdottamat leikkaukset hallituksen esityksessä. Osittainen peruminen: jos suurin osa euroista säilyi,
   arvo −1.
4. **Status-säännön aukko:** kirjattu sääntö ("muuten ehdokas") ei ennakoinut tilannetta, jossa
   yksikään testi ei tue mutta kaksi kumoaa. Tila raportoidaan kirjatun säännön mukaisena (ehdokas)
   ja aukko näkyvästi. Näyttöverkon yleinen sääntö (kaksi kumoavaa testiä → kumottu) antaisi tilaksi
   "kumottu".
5. **T2:n parien muodostus:** parit muodostettiin tavoitetekstien perusteella vasta luokittelun jälkeen,
   jolloin luokittelija tiesi arvot, mutta ennen testien laskemista. Ratkaisu: pari ratkeaa sen
   järjestön suuntaan, jonka arvo on suurempi; tasapeli on ratkeamaton.
6. **Luokittelun käytännöt:**
   - Ansiotuloverotuksen indeksitarkistus on nykytila, ei kevennys (johtopäätökset eivät muutu, jos se
     lasketaan kevennykseksi).
   - Automaattiset palkka- ja indeksitarkistukset eivät ole muutoksia.
   - Laajan alueen tavoitteet ("koulutuksesta ei leikata") ratkaistaan pääluokan summan ja nimettyjen
     säästöerien mukaan. Kertaluonteisen erän päättyminen ei ole leikkaus laajassa tavoitteessa, mutta
     on, jos tavoite koskee juuri sitä kohdetta (esim. Migrin perusrahoitus).
   - Sekalaiset erät ratkaistaan nettoeuromäärän etumerkin mukaan.
7. **Riihen alkupäivä:** jos sitä ei saatu tiedotteesta, käytettiin varasääntöä (päivä ennen ensimmäistä
   riihen tuloksia kommentoivaa tiedotetta).
8. **Korjaus B-luokittelun aikana:** S23-4 (työssäoloehdon euroistamisen heikennykset peruttava) sai
   A:ssa ensin arvon +1. VM:n omat perustelut kertovat työssäoloehdon muuttuvan tuloperusteiseksi ja
   lisäpäivien poistuvan, joten arvo korjattiin −1:ksi ennen otostarkistusta ja testejä.
9. **Asiakirjojen ero 2022:** elpymis- ja palautumissuunnitelman (RRF) erät ovat vain hallituksen
   esityksessä, eivät VM:n ehdotuksessa. Tämä vaikuttaa B-arvoihin S22-2, S22-9 ja E22-5.

## H75 jatko: kriisisopeutuminen 1921–2024 (14.12.2026)

- **Rekisteröinti ja tulokset:** docs/kriisisopeutuminen.md (rekisteröity 13.12.2026, ajettu
  14.12.2026).
- **Asetelma:** H75:n väite yleistettiin kaikkiin Pohjoismaiden taantumiin, joissa BKT asukasta
  kohden laski vähintään 2 % ja joiden ikkuna t−3…t+8 on sotavuosien ulkopuolella. Aineistona oli
  GMD 2026_09. Jaksoja oli 12, joista Suomen 4.
- **Tulokset:**
  - S1 (rahoitusjäämä t+6…t+8 vs. t−3…t−1): ei ratkea. Suomi −3,1 %-yks. (B) ja −2,2 (Bv)
    vertailumaita heikompi, p 0,24–0,26.
  - S2 (palautusosuus): ei testattavissa.
  - S3 (velan nousu): ei ratkea, +17,0 %-yks., p 0,13.
  - S4 (menosuhde): ei ratkea, +3,4 %-yks., p 0,29.
  - Kokonaisarvio on kesken.
- **Herkkyys (kasvun jälki huomioitu):** S1 kumoaa. Suomen heikompi kriisin jälkeinen rahoitusjäämä
  vastaa sen syvempää BKT-jälkeä.
- **H75:n tila ei muutu** (kumottu). Tämä testi ei tue väitettä, että Suomen julkinen talous
  reagoisi kriisiin naapureita heikommin. Ero näkyy kokonaisjäljessä, joka seuraa heikommasta
  kasvusta.
