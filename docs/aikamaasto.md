# Aikamaasto – esirekisteröinti

Kirjattu 10.12.2026 ennen sivun julkaisua. Muutokset lisätään loppuun uusina merkintöinä, vanhoja ei muokata.

## Mitä sivu näyttää

/aikamaasto on zoomattava kartta 1850–2050. Vaakasuunnassa on vuosi. Pystysuunnalla on kaksi tilaa:

1. **Elämänalueet** (oletus): pystyakseli ryhmittyy viiteen kartan alueeseen (`LANES`), niiden alateemoihin (`SUBTHEMES` src/lib/maasto.ts) ja yksittäisiin tilastoihin. Rivien järjestys ja luokittelu ovat samat kuin /maasto-sivulla (`buildMaasto`), eli sivu ei luokittele mitään itse.
2. **Muutoksen suuruus**: jokainen piste on yhden tilaston yhden vuoden muutos sarjan omaan tavalliseen vaihteluun suhteutettuna.

Lähde: src/data/scanner.json (`ALL` src/lib/microscope.ts), vain ainutkertaiset sarjat (kaksoiskappaleet pois kuten /maasto).

## Laskusäännöt (lukittu)

- **Vuosimuutos** lasketaan vain peräkkäisille vuosille, joilla molemmilla on arvo. Jos sarjan kaikki arvot ovat positiivisia, muutos on suhteellinen (b/a − 1), muuten erotus (b − a).
- **Mittakaava**: mediaani ja kvartiiliväli/1,349 sarjan omista muutoksista. Jos kvartiiliväli on nolla, käytetään keskihajontaa. Jos sekin on nolla, sarja jätetään pois.
- Sarja otetaan mukaan, jos sillä on vähintään 15 muutosta (sama raja kuin skannerissa).
- **z = (muutos − mediaani) / mittakaava**, rajataan välille ±99 ja piirretään välille ±30 (symlog-asteikko).
- **Poikkeama ja käänne** ovat skannerin omat merkinnät (`cellOf`: 2 = poikkeava vuosi, 3 = poikkeava ja käänne, 1 = käänne). Sivu ei määrittele poikkeamaa uudelleen: z vain sijoittaa pisteen.
- **Lasku vai nousu**: poikkeama on lasku, jos z < 0.
- **Kaistan ruutu** (alue tai alateema, vuosi): n = tilastot, joilla on muutos, fl = poikkeavat (merkintä 2 tai 3), dn = niistä laskut. Ruutu piirretään, jos n ≥ 2. Tummuus = √min(1, fl/n / 0,5). Sävy = laskut, jos dn ≥ fl/2, muuten nousut.
- **Osuuspalkki**: vuoden poikkeavien osuus kaikista vuoden havainnoista, piirretään kun havaintoja on vähintään 10. Tumma, kun osuus on vähintään 25 %.
- **Tiheysruudut** (muutoksen suuruus -tila) suhteutetaan vuoden havaintomäärään (osuus, ei lukumäärä), jotta tilastojen määrän kasvu ei näytä muutokselta.
- **Tasot**: rivin korkeus näytöllä < 1,6 px → alueet, < 7 px → alateemat, muuten yksittäiset tilastot.

## Mitä sivu ei väitä

- Samanaikaisuus ei ole syy. Pilari kertoo, että moni asia muuttui poikkeuksellisesti samana vuonna, ei sitä, mikä aiheutti minkä.
- Nousu ei ole hyvä eikä lasku huono. Värit kertovat vain suunnan.
- Tyhjä kohta tarkoittaa, ettei mittauksia ole, ei sitä, ettei mitään tapahtunut.
- Vuodet 2026 jälkeen sisältävät vain skenaarioita, ei mittauksia.

## Muutos 10.12.2026: tyhjät rivit ja nimet

- **Tyhjät rivit**: Elämänalueet-tilassa rivin saa vain tilasto, jolla on vähintään yksi vuosimuutos näkyvällä aikavälillä (`layoutRows`). Alateemat ja alueet, joilla ei ole yhtään tällaista tilastoa, sekä piilotetut alueet jäävät pois. Asettelu lasketaan uudelleen, kun aikaväli muuttuu. Laskusäännöt, merkinnät ja värit eivät muutu.
- **Nimet**: kartalla ja hakemistossa näytetään luettava nimi (`displayTitle`). Siitä poistetaan kansantalouden tilinpidon koodit (esim. B1GPH, P51K, E2, S13), toimialaluokan numerot ja sanat "menona" tai "tulona", ja hintaperuste lyhennetään muotoon "käyvin hinnoin 1960–1975". Eurostatin taulukkotunnukset korvataan suomenkielisellä nimellä. Lähteen alkuperäinen nimi näytetään tilaston tiedoissa. Testi varmistaa, että jokainen luettava nimi on yksiselitteinen.
