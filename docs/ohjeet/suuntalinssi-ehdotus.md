# Ehdotus: suuntalinssi peileihin 2 ja 3

Laadittu 18.12.2026. **Luonnos käyttäjän hyväksyttäväksi.** Mitään ei lasketa eikä näytetä, ennen kuin
käyttäjä on hyväksynyt luokituksen. Hyväksytty versio kirjataan päivättynä merkintänä tiedostoon
`docs/pohjoismainen-peili-3.md`.

## 1. Mikä suuntalinssi on

- Perusnäkymä pysyy arvottamattomana ("ylempänä ei tarkoita parempaa").
- Painikkeesta "Suuntalinssi" avautuva lisäkerros merkitsee **yksittäiset sarjat**, joiden suunnasta on
  laaja yksimielisyys: "Suomi edullisemmin" / "Suomi epäedullisemmin" kuin verrokkien keskiarvo.
  Merkintä kertoo myös perusteen (kohta 3).
- Kaikki muut sarjat jäävät harmaiksi: niistä linssi sanoo "ei arvoteta" ja syyn.
- Teemakäyriä ei käännetä eikä arvoteta, eikä mitään kokonaisarvosanaa lasketa
  ("Suomi pärjää X %:ssa"). Linssi näkyy paneelin sarjaluettelossa (ajurit), peili 2:n kartan riveillä ja
  sarjahakemistossa.

## 2. Periaate

Sarja arvotetaan vain, jos **kaikki** täyttyvät:

1. Suunta on sama yleisissä kansainvälisissä mittaristoissa (YK:n kestävän kehityksen tavoitteiden
   indikaattorit, OECD:n hyvinvointimittaristo, EU:n 2030-tavoitteet) tai on jo arvotettu peili 1:ssä
   (`docs/klusterinakyma.md`).
2. Suunta pätee koko tarkastelujaksolla, ei vain nykyään.
3. Suurempi (tai pienempi) arvo ei ole pelkkä panos (menot, resurssit), rakenne (osuudet, jotka summautuvat
   sataan) tai mittaustapa (tietoon tulleet rikokset).

## 3. Ehdotetut arvotetut sarjat (22)

Suunta: + = suurempi on edullisempi, − = pienempi on edullisempi.

| Teema | Sarja | Suunta | Peruste |
|---|---|---|---|
| Talous | `rGDP_pc` BKT/asukas, kasvu | + | Peili 1 |
| Talous | `rGDP_pc_USD` BKT/asukas, taso | + | Peili 1 |
| Talous | `mpd_gdppc` BKT/asukas, ostovoimakorjattu | + | Sama ilmiö kuin edellinen |
| Talous | `ltp_lp` työn tuottavuus | + | Peili 1 |
| Talous | `ltp_tfp` kokonaistuottavuus, kasvu | + | Peili 1 |
| Työ | `unemp` työttömyysaste | − | Peili 1; YK, EU |
| Työ | `pwt_emp_pop` työllisten osuus väestöstä | + | Peili 1 |
| Työ | `wdi_emp_15` työllisyysaste 15+ | + | Sama ilmiö kuin edellinen |
| Työ | `estat_emp2064` työllisyysaste 20–64 | + | EU:n 2030-tavoite |
| Työ | `estat_longunemp` pitkäaikaistyöttömien osuus | − | EU:n sosiaalinen tulostaulu |
| Työ | `jst_rpalkka` reaalipalkka, kasvu | + | Peili 1 |
| Koulutus | `pwt_hc` inhimillinen pääoma | + | Peili 1 |
| Koulutus | `undp_school` koulutusvuodet | + | YK:n inhimillisen kehityksen indeksi |
| Väestö | `gm_elinaika` elinajanodote | + | Peili 1; YK |
| Väestö | `gm_lapsikuol` alle 5-v. kuolleisuus | − | Peili 1; YK |
| Väestö | `wdi_infant` imeväiskuolleisuus | − | YK |
| Väestönkehitys | `vae_life_expectancy_historical` elinajanodote | + | Sama ilmiö kuin `gm_elinaika` |
| Instituutiot | `vdem_elect`, `vdem_lib`, `vdem_rights` demokratia ja oikeudet | + | V-Dem; YK |
| Instituutiot | `vdem_corr` poliittinen korruptio | − | V-Dem; YK |
| Turvallisuus | `unodc_homicide` henkirikokset | − | YK |

(V-Demin kolme demokratiaindeksiä on taulukossa yhdellä rivillä; sarjoja on yhteensä 22.)

## 4. Päätettävät kohdat (käyttäjän valinta)

| Kohta | Vaihtoehdot | Ehdotus |
|---|---|---|
| A. Julkinen velka ja alijäämä | (a) arvotetaan kuten peili 1:ssä (velka −, alijäämä −); (b) ei arvoteta, näytetään EU:n viitearvot 60 % ja 3 % BKT:sta | (b): velan sopiva taso riippuu korosta, kasvusta ja varoista; viitearvo kertoo saman ilman arvotusta. Peili 1 jää ennalleen. |
| B. Pitkä korko | (a) − kuten peili 1:ssä; (b) ei arvoteta | (b): korko heijastaa myös inflaatiota ja rahapolitiikkaa |
| C. Kansalaisyhteiskunta (V-Dem), 9 sarjaa | (a) kaikki +; (b) ei arvoteta | (a): kaikki on mitattu "enemmän vapautta / vähemmän repressiota" -suuntaan |
| D. Uusiutuvan energian osuus ja CO₂-päästöt | (a) uusiutuvat +, CO₂ − vuodesta 1990; (b) ei arvoteta | (b) toistaiseksi: peili 1 jätti päästöt arvottamatta, koska suunta ei päde koko jaksolla; vuosirajaus vaatisi uuden säännön |
| E. T&K-menot | (a) + (EU:n 3 %:n tavoite); (b) ei arvoteta | (b): menot ovat panos, eivät tulos |
| F. Toimialojen tuottavuuden kasvu | (a) + (paitsi julkiset palvelut O–Q); (b) ei arvoteta | (b): toimialatason kasvu heijastaa rakennemuutosta ja mittaustapaa |
| G. Internetin käyttäjät | (a) +; (b) ei arvoteta | (b): erot ovat käyttöönoton ajoituksia, ja ne katoavat |

## 5. Ei arvoteta (kaikki muut sarjat)

- **Rakenne:** Tuotanto, Kysyntä ja ulkomaankauppa, Verotus, Julkisen sektorin koko, Julkiset menot
  tehtävittäin, Kaupungistuminen, Vientisuunnat, Palvelukauppa, viennin volyymi ja vaihtosuhde,
  Työtuntien kasvu toimialoittain, väestön ikärakenne, syntyvyys ja muutto.
- **Panokset:** Hyvinvointi (menot, sairaalapaikat, lääkärit), koulutusmenot, kulttuurimenot.
- **Arvokysymykset:** Tulonjako (peili 1:n linjaus), työtunnit ja vapaa-aika, järjestäytymisaste.
- **Mittaustapa:** vankiluku ja tietoon tulleet pahoinpitelyt, kulttuuritilastot.
- **Hinnat ja rahoitus:** inflaatio, korot (ellei B:ssä valita a), asuntohinnat ja luotto.

## 6. Esitys

- Merkintä: ▲ Suomi edullisemmin / ▼ Suomi epäedullisemmin. Värinä ei käytetä vihreää ja punaista,
  vaan neutraalia tummaa ja vaaleaa sekä sanallista merkintää; peruste näkyy työkaluvihjeessä.
- Linssi ei muuta laskentaa, käyriä, ryhmiä eikä osuuksia. Sen voi aina sulkea.
- Lukijalle näytetään aina: "Suunta perustuu kansainvälisiin mittaristoihin; se ei kerro syistä."
