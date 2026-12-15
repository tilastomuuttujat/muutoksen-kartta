# Pohjoismaiden pitkät sarjat: täydennys GMD-otteeseen

Kirjattu 14.12.2026. Tämä on aineistopoiminta, ei analyysi: tiedostossa ei ole yhtään laskettua tulosta.
Täydennys tuo GMD-otteeseen (docs/pohjoismaat-macro.md) mittarit, joita siinä ei ole: tuottavuus ja
työtunnit, työllisyys ja palkat, koulutus, luotot ja pankkien rahoitusrakenne, tulonjako sekä väestö.

## Lähteet

| Tunnus | Aineisto | Viite | Lisenssi tai käyttöehto | Tarkistussumma (sha256) |
|---|---|---|---|---|
| `ltp` | Long-Term Productivity Database v2.7 (helmikuu 2026), `BCLDatabase_online_v2.7.xlsx` | Bergeaud, Cette & Lecat (2016), *Review of Income and Wealth* 62(3) | lähde mainittava (sivusto: "please cite") | `0942674f…7bd28c` |
| `pwt` | Penn World Table 11.0, `pwt110.xlsx`, doi:10.34894/FABVLR | Feenstra, Inklaar & Timmer (2015), *AER* 105(10) | CC BY 4.0 (muistinvarainen, tarkistamatta) | `7b337e94…142b3ab3` |
| `jst` | Jordà–Schularick–Taylor Macrohistory Database R6, `JSTdatasetR6.xlsx` | Jordà, Schularick & Taylor (2017), *NBER Macroeconomics Annual* 31 | **CC BY-NC-SA 4.0** (tarkistettu sivustolta 14.12.2026) | `c1bb91fe…9354981d` |
| `wid` | World Inequality Database, bulk-lataus (päivitetty 2.12.2026), `WID_data_{FI,SE,DK,NO}.csv` | WID.world; menetelmä Blanchet, Chancel & Gethin (2022) | tarkistamatta | FI `8e5e25b1…`, SE `8c86e98b…`, DK `60e4c6ef…`, NO `f87d4497…` |
| `nordic` | Nordic Statistics, kokonaishedelmällisyys (Tursossa `nordics.tfr_1950_2024`) | Nordic Statistics database | – | – |
| `eurostat` | Eurostat `demo_pjanbroad`, `demo_gind`, `demo_mlexpec` (Tursossa) | Eurostat | Eurostatin uudelleenkäyttöehdot | – |

Täydet tarkistussummat ovat skriptissä `scripts/pohjoismaat-taydennys/build.py`, ja skripti pysähtyy, jos
summa ei täsmää. Alkuperäistiedostoja ei tallenneta repoon. Poiminta toistetaan komennolla
`python3 -I scripts/pohjoismaat-taydennys/build.py <kansio>`; väestösarjat luetaan Tursosta.

**JST:n lisenssi:** JST-pohjaiset muuttujat (`jst_*`) saa käyttää vain ei-kaupallisesti, lähde mainiten, ja
niistä johdetut aineistot on jaettava samalla lisenssillä. Sivuston näkymien on mainittava lähde.

WID ladattiin hakemalla HTTP-osapyynnöillä vain neljän maan tiedostot 820 Mt:n paketista; tiedostot ovat
tavu tavulta paketin sisältöä.

## Rajaukset

- **Maat:** Suomi, Ruotsi, Tanska ja Norja.
- **Vuodet:** 1870–2024. Mitään ei interpoloida; puuttuva havainto on `null`.
- **WID vasta vuodesta 1980.** Suomen WID-sarjat ennen vuotta 1980 ovat vuosina 1920, 1930, 1940, 1948,
  1950 ja 1960 täsmälleen samat kuin Tanskan tai Norjan. WID:n menetelmäkuvaus kertoo, että ennen vuotta
  1980 sarja johdetaan verotilastojen trendistä. Suomen varhaiset luvut eivät siis ole vertailukelpoisia
  maakohtaisia arvioita, joten kaikki WID-muuttujat rajataan vuosiin 1980–2024 kaikille maille.
- **JST päättyy vuoteen 2020, Penn World Table vuoteen 2023.**
- **Kokonaishedelmällisyys** on 1950–1990 vain viiden vuoden välein (1950, 1955, …, 1990), sen jälkeen vuosittain.
- **Elinajanodote** (Eurostat) alkaa Suomelle vasta 1980.

## Muuttujat

| Tunnus | Nimi | Yksikkö | Ryhmä | Vertailu | Suomi |
|---|---|---|---|---|---|
| `ltp_lp` | Työn tuottavuus (BKT per työtunti) | USD 2010 PPP / tunti | tuottavuus | taso | 1890–2024 |
| `ltp_tfp` | Kokonaistuottavuus | indeksi | tuottavuus | oma | 1890–2024 |
| `ltp_h_pc` | Työtunnit asukasta kohden | tuntia / asukas | tuottavuus | taso | 1890–2024 |
| `pwt_avh` | Vuosityötunnit työllistä kohden | tuntia / työllinen | tuottavuus | taso | 1950–2023 |
| `pwt_emp_pop` | Työllisten osuus väestöstä | % | tyo | taso | 1950–2023 |
| `jst_rpalkka` | Reaalipalkka (nimellispalkka / kuluttajahinnat) | indeksi | tyo | oma | 1870–2020 |
| `pwt_hc` | Inhimillisen pääoman indeksi | indeksi | koulutus | taso | 1950–2023 |
| `jst_luotto` | Yksityinen luotto | % BKT:sta | rahoitus | taso | 1870–2020 |
| `jst_kotit` | Kotitalouksien luotto | % BKT:sta | rahoitus | taso | 1948–2020 |
| `jst_asuntol` | Asuntoluotot | % BKT:sta | rahoitus | taso | 1927–2020 |
| `jst_ltd` | Lainat suhteessa talletuksiin | % | rahoitus | taso | 1873–2020 |
| `pwt_labsh` | Työn tulo-osuus | % BKT:sta | tuloerot | taso | 1950–2023 |
| `wid_top10` | Ylimmän 10 %:n tulo-osuus (ennen veroja) | % | tuloerot | taso | 1980–2024 |
| `wid_top1` | Ylimmän 1 %:n tulo-osuus | % | tuloerot | taso | 1980–2024 |
| `wid_bot50` | Alimman 50 %:n tulo-osuus | % | tuloerot | taso | 1980–2024 |
| `wid_w10` | Ylimmän 10 %:n varallisuusosuus | % | tuloerot | taso | 1980–2024 |
| `tfr` | Kokonaishedelmällisyys | lasta / nainen | vaesto | taso | 1950–2024 |
| `ika65` | 65 vuotta täyttäneiden osuus | % väestöstä | vaesto | taso | 1960–2024 |
| `nettomuutto` | Nettomuutto | ‰ väestöstä | vaesto | taso | 1960–2024 |
| `elinaika` | Elinajanodote syntyessä | vuotta | vaesto | taso | 1980–2024 |

`vertailu` tarkoittaa samaa kuin GMD-otteessa: `taso` = tasoja voi verrata maiden välillä, `oma` = vertaa vain
muutosta omasta perusvuodesta.

## Johdetut muuttujat

- `jst_luotto`, `jst_kotit`, `jst_asuntol` = 100 · JST:n luottosarja / JST:n nimellinen BKT (molemmat samassa valuutassa).
- `jst_rpalkka` = JST:n nimellispalkkaindeksi / JST:n kuluttajahintaindeksi.
- `pwt_emp_pop` = 100 · työlliset / koko väestö. Nimittäjä on koko väestö, ei työikäiset, joten ikärakenne vaikuttaa.
- `pwt_labsh` = 100 · PWT:n `labsh`.
- `ika65` = 100 · 65 vuotta täyttäneet / koko väestö (Eurostat).

## Ristiintarkistukset (tarkistettu datasta 14.12.2026)

- **LTP ja GMD:** BKT asukasta kohden, kymmenen vuoden log-muutokset 1900–2024 viiden vuoden välein,
  neljä maata (n = 100): korrelaatio 0,993. Lisäksi tuntituottavuus × tunnit/asukas kasvaa Suomessa
  1950–2019 enintään 0,15 log-yksikköä eri tahtia kuin GMD:n BKT/asukas (testi).
- **PWT ja OECD (`DSD_HW@DF_AVG_ANN_HRS_WKD`, haettu sdmx.oecd.org):** vuosityötunnit 1980, 2000, 2019 ja
  2023 täsmäävät Suomelle ja Tanskalle enintään 6 tunnin erolla. Ruotsilla ero on 1980 11 tuntia ja
  Norjalla 2019–2023 noin 20 tuntia (OECD:n tarkistetut luvut).
- **Kopiot:** Suomen arvo on sama kuin jonkin verrokin samana vuonna vain yksittäisissä pyöristetyissä
  luvuissa (nettomuutto 5, elinajanodote 2, muut enintään 1). WID ennen 1980 rajattiin pois (ks. yllä).

## Lukuohjeet

- **Kokonaistuottavuuden taso** riippuu tuotantofunktion oletuksista; vertaa kasvua.
- **Inhimillisen pääoman indeksi** perustuu koulutusvuosiin ja niiden oletettuun tuottoon; se muuttuu hitaasti
  eikä mittaa osaamisen laatua.
- **WID:n tulo-osuudet** ovat ennen veroja ja tulonsiirtoja, aikuisten kesken tasan jaettuina. Ne yhdistävät
  kyselyaineistoja ja verotilastoja; WID merkitsee jokaiselle havainnolle laatuluokan (0–5).
- **JST:n luottosarjat** kattavat pankkiluotot; ne eivät ole täysin sama käsite kuin BIS:n kokonaisluotto.
- **Viimeiset vuodet** (LTP 2024, WID 2024) voivat perustua alustaviin tietoihin, ja ne voivat tarkentua.

## Täydennys 15.12.2026 (kirjattu ennen aineiston koontia)

Uudet lähteet:

| Tunnus | Aineisto | Lisenssi tai käyttöehto |
| --- | --- | --- |
| `gapminder` | Gapminder Fast Track, GitHub `open-numbers/ddf--gapminder--fasttrack`: `lex` (elinajanodote) ja `child_mortality_0_5_year_olds_dying_per_1000_born`. Gapminder kokoaa sarjat HMD:stä, kansallisista tilastoista ja YK:sta. | CC BY 4.0 Gapminderin käyttöehtojen mukaan (repossa ei lisenssitiedostoa; tarkistamatta) |
| `owid` | Our World in Data, GitHub `owid/co2-data`: `co2_per_capita` (Global Carbon Budget 2026) ja `energy_per_capita` (EIA ja Energy Institute, 1965–) | CC BY 4.0 (OWID:n README, tarkistettu 15.12.2026); alkuperäislähteiden ehdot erikseen |
| `oecd` | OECD Data Explorer, `OECD.ELS.SAE:DSD_TUD_CBC@DF_TUD`: ammattiliittojen järjestäytymisaste, % palkansaajista | OECD:n käyttöehdot |
| `jst` (lisää) | JST R6: `hpnom` ja `cpi` | CC BY-NC-SA 4.0 |

Uudet muuttujat:

| Tunnus | Nimi | Yksikkö | Ryhmä | Vertailu |
| --- | --- | --- | --- | --- |
| `gm_elinaika` | Elinajanodote syntyessä (pitkä sarja) | vuotta | vaesto | taso |
| `gm_lapsikuol` | Alle 5-vuotiaiden kuolleisuus | / 1 000 syntynyttä | vaesto | taso |
| `jst_asuntohinta` | Asuntojen reaalihinta (hpnom / cpi) | indeksi | rahoitus | oma |
| `oecd_tud` | Ammattiliittojen järjestäytymisaste | % palkansaajista | tyo | taso |
| `owid_co2` | Hiilidioksidipäästöt asukasta kohden | t / asukas | ymparisto | taso |
| `owid_energia` | Primäärienergian kulutus asukasta kohden | kWh / asukas | ymparisto | taso |

Säännöt:

- **Vuodet:** vain 1870–2024. Gapminderin myöhemmät vuodet ovat ennusteita ja jäävät pois.
- **Raakatiedostot** tallennetaan tarkistussummineen kuten aiemmin. Niitä ei viedä repoon.
- **Ristiintarkistus ennen käyttöä:** `gm_elinaika` verrataan Eurostatin sarjaan (`elinaika`, 1980–). Jos ero on jonain vuonna yli 1 vuoden jossain maassa, se kirjataan, eikä pitkää sarjaa oteta klusterikarttaan ennen selvitystä.
- **Kopiotarkistus:** sama kuin WID:lle. Suomen pitkiä sarjoja verrataan vuosittain muihin maihin. Jos arvot ovat identtisiä useana vuonna, ne katkaistaan kuten WID.
- **Pankkikriisit** (`crisisJST`) eivät ole jatkuvia sarjoja, joten niitä ei oteta tässä vaiheessa mukaan.

### Tarkistukset ja muutos 15.12.2026 (koonnin jälkeen, ennen klusterikarttaa)

- **`gm_elinaika` ja Eurostat:** suurin ero on 0,4 vuotta (Ruotsi 2024). Muissa maissa ero on enintään 0,3 vuotta (1960–2024). Raja (1 vuosi) ei ylity.
- **Kopiotarkistus:** Suomen ja Tanskan `gm_elinaika` on sama seitsemänä vuonna (1983–1988 ja 2022). Myös Eurostatissa arvot ovat samat tai 0,1–0,2 vuoden päässä toisistaan, joten kyse on todellisesta yhtäläisyydestä eikä kopiosta. Muissa uusissa sarjoissa samoja arvoja ei ole.
- **`jst_asuntohinta` jätetään pois.** Klusterikartassa on jo GMD:n `rHPI` (Asuntojen reaalihintojen kasvu, kasvu10). Sen ja JST-sarjan 10 vuoden log-kasvujen korrelaatio Suomessa 1980–2018 on 0,984, ja GMD ulottuu vuoteen 2024. Sarja olisi ollut päällekkäinen, ja tämän olisi pitänyt huomata ennen kirjausta.

## Täydennys 3, 15.12.2026 (kirjattu ennen aineiston koontia)

Ennen tätä merkintää katsottiin, mitä Gapminderin sarjoissa on saatavilla ja millä vuosilla. Siinä näkyivät jo koulutusindeksin ja patenttien arvot. Siksi näiden kahden hylkäys perustuu katsottuun aineistoon eikä ennalta kirjattuun sääntöön. Perusteet ovat alla.

Uusi sarja:

| Tunnus | Nimi | Lähde | Ryhmä | Vertailu |
| --- | --- | --- | --- | --- |
| `gm_tfr` | Kokonaishedelmällisyys (pitkä sarja) | Gapminder Fast Track `children_per_woman_total_fertility`, sama commit 1f82fd69 | vaesto | taso |

Pankkikriisit tulevat tapahtumiksi, eivät sarjaksi:

- Aineisto on JST R6 `crisisJST`, kriisin alkuvuodet maille FIN, SWE, DNK ja NOR. Ne tallennetaan json-tiedoston kenttään `kriisit`.
- Viimeinen vuosi on 2020, koska aineisto päättyy siihen.

Säännöt:

- **Ristiintarkistus:** `gm_tfr` verrataan Nordic Statisticsin sarjaan (`tfr`, Turso) kaikilta vuosilta, joilla molemmat ovat.
  - Jos ero on jonain vuonna yli 0,1, pitkää sarjaa ei oteta klusterikarttaan.
  - Muuten klusterikartan mittari `tfr` vaihtaa lähteekseen `gm_tfr`. Nordic-sarja jää jsoniin vertailua varten.
- **Kopiotarkistus:** sama kuin aiemmin.

Hylätyt:

- **OWID:n koulutusindeksi** (`owid_education_idx`, 1870–2017, keskimääräiset kouluvuodet). Syyt:
  - Suomen arvo 1870 on 0,1 vuotta, kun Ruotsin on 3,5. Ero on epäuskottavan suuri.
  - Suomen ja Ruotsin arvot ovat täsmälleen samat seitsemänä vuotena vuoden 2008 jälkeen.
  - Tanskan sarja laskee 1950–1960.
  - Ennen 1950-lukua havaintoja on vain joka viides vuosi.
  - Indeksi kirjataan täältä mahdolliseksi myöhemmäksi lähteeksi. Ensin se pitää selvittää alkuperäislähteestä (Lee & Lee 2016).
- **Patenttihakemukset** (Gapminder/WIPO, 1980–). Syyt:
  - Luku on kansallisen viraston kaikki hakemukset, myös ulkomaisten hakijoiden, joten se ei mittaa kotimaista keksintötoimintaa.
  - Sarja on lyhyt.

### Tulos 15.12.2026 (täydennys 3, koonnin jälkeen)

Tarkistettu datasta:

- **Ristiintarkistus:** `gm_tfr` poikkeaa Nordic Statisticsista kaikkina 172 yhteisenä maa-vuotena enintään 0,05 (raja 0,1). Mittari `tfr` käyttää nyt pitkää sarjaa.
- **Kopiotarkistus:** Suomen ja muun maan arvo on sama 1–4 vuotena 155:stä, Tanskalla eniten (4). Kyse on kahden desimaalin osumista eikä yhtenäisistä jaksoista, joten mitään ei katkaistu.
- **Pankkikriisit (JST):**

| Maa | Alkuvuodet |
| --- | --- |
| Suomi | 1877, 1900, 1921, 1931, 1991 |
| Ruotsi | 1878, 1907, 1922, 1931, 1991, 2008 |
| Tanska | 1877, 1885, 1908, 1921, 1987, 2008 |
| Norja | 1899, 1922, 1931, 1988 |

Muuttujia on nyt 26.
