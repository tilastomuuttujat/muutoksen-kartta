# Turso-sarjojen auditointi – esirekisteröinti

Kirjattu 13.12.2026 ennen ensimmäistä ajoa. Muutokset ja tulokset lisätään loppuun uusina merkintöinä, vanhoja ei muokata.

## Miksi

Tilastomaasto v0.5 (docs/tilastomaasto-v05.md) yhdisti vividin laaturekisterin 381 sarjaan. Ilman luokitusta jäi 648 sarjaa, joista 494 on Turson indikaattorivientiä (`turso-export`). Ne eivät ole pelkkää StatFiniä. Lähteinä ovat:
- Tilastokeskus
- Eurostat
- Sotkanet
- Ruokavirasto
- Rikosseuraamuslaitos
- muutama tutkimus- ja kokoomalähde.

Tämä auditointi luokittelee ne, jotta skannerikelpoisten sarjojen joukkoa ei rajaisi yksi lähde.

## Rajaus ja aineisto

- **Ei uutta hakua.** Turso ei ole tämän ympäristön verkosta tavoitettavissa. Auditointi tehdään tallessa olevasta aineistosta, eikä se hae alkuperäislähteitä uudelleen.
- **Metatiedot:** src/data/perinto-turso.json. Se on Turson vienti tauluista public__indicator_series ja public__indicator_values, ja siinä on 525 sarjaa: tunniste, nimi, yksikkö, aikaperuste, lähdeosoitteet, huomautus ja arvot.
- **Havainnot:** v0.4:n havaintovarasto (public/maasto-v04/dataset.bin).
- **Ajankohta:** säännöt kirjoitettiin, kun metatietokentät (yksiköt, aikaperusteet, lähdepalvelimet, huomautusten sanasto) oli käyty läpi, mutta ennen kuin yhtäkään sarjaa oli luokiteltu.
- **Luokkien nimet** ovat samat kuin vividissä (A–D), mutta auditointi ei ole vividin auditointi. Vivid nojaa havaintokohtaisiin tarkistusmerkintöihin, joita tässä aineistossa ei ole. Luokan lähde näkyy jokaisessa sarjassa (`vivid` tai `auditointi`).

## Tarkistukset (lukittu)

Jokainen 494 valitusta Turso-sarjasta tarkistetaan seuraavasti.

**1. Arvojen eheys.** Jokaisen perinto-turso.json-arvon on vastattava v0.4:n havaintoa vuodelleen (suhteellinen ero ≤ 10⁻⁶). Yksikin ero → D (provenienssi).

**2. Metatiedot.** Nimi ja yksikkö ovat ei-tyhjiä ja taajuus on vuosi. Muuten → D (metatieto).

**3. Lähde.** Jokaisella sarjalla on vähintään yksi HTTPS-lähdeosoite. Palvelin luokitellaan:
- **virallinen julkaisija:** stat.fi ja sen alipalvelimet (pxdata, statfin, otos, pxweb2), ec.europa.eu, sotkanet.fi, www.ruokavirasto.fi, www.rikosseuraamus.fi
- **tutkimus- tai kokoomalähde:** www.doria.fi, gmd-releases.s3.ap-southeast-2.amazonaws.com (Global Macro Database), ourworldindata.org, splash-db.eu
- **muu:** kaikki muut, esimerkiksi tiedostojakopalvelut, github.com ja ruoka-apu.fi.

Jos lähteitä on useita, ratkaisee heikoin. Muu → D (provenienssi). Tutkimus- tai kokoomalähde → C.

**4. Arvon laji.** Kirjainkoosta riippumaton haku nimestä ja huomautuksesta:
- `arvio|estimoi|mallinn|imputoi|ennust|projek|skenaar` → C ja havaintolaji "sis. arvioita"
- `ennakko|alustav` → havaintolaji "sis. ennakkotietoja". Luokkaa tämä ei muuta, mutta sarja ei ole skannerikelpoinen.
- muuten havaintolaji "havainto".

**5. Kattavuus.** Vähintään 10 numeerista vuotta ja vähintään 80 % sarjan oman havaintovälin vuosista. Muuten → B.

**Luokka:** heikoin osuva, järjestyksessä D > C > B. Jos mikään ei osu, luokka on A.

## Skannerikelpoisuus (lukittu)

Turso-sarja on skannerikelpoinen, jos kaikki seuraavat ehdot täyttyvät:
- luokka on A
- havaintolaji on "havainto"
- aikaperuste (`yearBasis`) on `calendar`. Valmistumis- ja syntymävuoden mukaan järjestetyt sarjat eivät ole kalenterivuosia, eikä niitä voi kohdistaa kriisivuosiin.
- sarja ei ole kaksoiskappale.

**Kaksoiskappale:** vuosimuutosten korrelaatio on yli 0,97 vähintään 15 yhteisellä muutoksella (sama raja kuin /skannerissa) jonkin jo skannerikelpoisen sarjan kanssa. Vertailukohtia ovat ensin vividin kautta kelpaavat sarjat ja sitten Turso-sarjat tunnisteen aakkosjärjestyksessä. Ensimmäinen pysyy kelpoisena, ja myöhempi merkitään kaksoiskappaleeksi.

## Tiedoksi merkittävät, luokkaan vaikuttamattomat

- arkistoitu taulu (StatFin_Passiivi)
- useasta taulusta yhdistetty sarja (lähdeosoitteita useampi kuin yksi)
- huomautuksen maininta koostumuksen muutoksesta.

Nämä näkyvät sarjan tiedoissa.

## Mitä auditointi ei tee

- Se ei tarkista yksittäisten lukujen oikeellisuutta alkuperäislähdettä vasten.
- Se ei tunnista tilastojen menetelmäkatkoja, joita huomautuksissa ei mainita.
- A-luokka tarkoittaa, että sarja läpäisi nämä tarkistukset. Se ei tarkoita hyväksyttyä päämittaria.

## Tulokset 13.12.2026 (ensimmäinen ajo)

`python3 scripts/maasto-v05/auditoi.py` → scripts/maasto-v05/laatu-auditointi.json. Luvut on **tarkistettu datasta**, ja src/lib/turso-auditointi.test.ts tarkistaa ne.

**Arvojen eheys.** Kaikki 11 445 arvoa täsmäsivät v0.4:n havaintoihin. Kaikilla 494 sarjalla on yksikkö.

**Luokat:**

| Luokka | Sarjoja | Syy |
|---|---|---|
| A | 452 | Läpäisi kaikki tarkistukset |
| B | 6 | Kattavuus ei riitä |
| C | 33 | Tutkimus- tai kokoomalähde tai arvioita |
| D | 3 | Lähde "muu" |

D-luokan kolme ovat /nayton johdettuja laskelmia (tuottavuus, reaaliset palkansaajakorvaukset, perusturvan suhteellinen tulo), joiden lähdeosoite on github.com.

**Lähteet:** virallinen julkaisija 472, tutkimus- tai kokoomalähde 19, muu 3.

**Havaintolajit:** havainto 464, sis. arvioita 14, sis. ennakkotietoja 16.

**Aikaperuste:** kalenterivuosi 317, valmistumisvuosi 164, syntymävuosi 13. Valmistumis- ja syntymävuoden mukaiset sarjat eivät ole skannerikelpoisia, vaikka ne olisivat A-luokkaa.

**Kaksoiskappaleet:** 48 sarjaa. Näistä 8 on vividin kautta kelpaavan sarjan kaksoiskappaleita ja 40 aiemman Turso-sarjan kaksoiskappaleita. Sääntö (yli 0,97 vuosimuutosten korrelaatio) poistaa sekä samat tiedot eri lähteestä että erillisiä mutta lähes samoin liikkuvia sarjoja, kuten alueen ja koko maan sarjan tai saman ilmiön eri ikäryhmät.

**Skannerikelpoisia: 224.**

**Tiedoksi:** 21 sarjaa on yhdistetty useasta taulusta, ja 6 tulee arkistoidusta taulusta, jonka huomautus mainitsee koostumuksen muutoksen.

**Mitä tämä tarkoittaa kriisivertailulle (havainto, ei testi).** Skannerikelpoisia sarjoja, jotka kattavat vähintään 80 % kriisin ympäristön vuosista:

| Kriisi (vuodet) | Skannerin vienti | Turso | Huomio |
|---|---|---|---|
| 1918 (1910–1925) | 17 | 0 | lähes kaikki rikos- ja oikeustilastoja |
| 1930 (1925–1940) | 11 | 0 | lähes kaikki rikos- ja oikeustilastoja |
| 1990 (1984–1998) | 38 | 18 | |
| 2008 (2002–2016) | 107 | 100 | |

Kriisivertailun voi siis tehdä skannerikelpoisilla sarjoilla luotettavasti vain vuosille 1990 ja 2008. Varhaiset kriisit vaativat joko laajemman laatuehdon tai historiallisten sarjojen erillisen auditoinnin.
