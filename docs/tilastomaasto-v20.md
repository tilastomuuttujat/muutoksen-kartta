# Tilastomaasto v1.1–v2.0 — tutkimuksesta ratkaisuihin (13.12.2026)

Yksi julkaistu työpöytä, viisi erillistä näkymäankkuria (/maasto-v20/#v11 … #v20). Uusi analyysi on tutkiva, ei ennakkorekisteröity testi. Lähdecommit 08cb405babacd26c333e9391f5e6def1b7d566a4. Aiemmat näkymät ja tutkimusrekisterit säilyvät.

## v1.1 Pohjoismaat
20 täsmätunnisteella valittua sarjaa Erkaantumiskartan tasoista, toimituksellinen ryhmittely neljään kykyyn. Valitse FI + SE/DK/NO tai kaikki. Samat alku- ja loppuvuodet kaikilta, ≥80 % yhteisiä kalenterivuosia, ei imputointia; puuttuvat estävät vertailun eivätkä muutu nollaksi. G1 (reaalinen BKT/asukas) ja E5 (tuottavuus) omaan alkuvuoteen suhteutettu prosenttimuutos, koska raaka-arvojen tasot eivät välttämättä ole vertailukelpoisia. E11 vuodet, muut %-yksiköt. FI−verrokkien mediaani kuvaileva, ei kausaaliväite. Lähteen aiempi hyväksytty eriytyvä taite erikseen. Oletus 2008–2024: 16/20 laskettavaa. BKT asukasta kohti muutoksen ero −14,29 %-yks., velka/BKT +51,48 %-yks. Luvut eivät kerro syytä. E4, E24, E25 ja vastavalmistuneiden työllisyys eivät täytä oletusikkunan kaikkien maiden peittoa.

## v1.2 Mekanismit
Toimitukselliset hakupolut neljään kykyyn ja uudistuksiin (23+ nimettyä Näyttöverkon tunnistetta). Näytä alkuperäiset testitulokset, asetelmat, päivät, ennusteet ja vastanäyttö ilman uutta tuomiota. Kytkennät eivät ole kausaalisia väitteitä. Linkit alkuperäiseen Näyttöverkkoon, päätökset ja selitykset.

## v1.3 Vastakokeet
V1.0:n täsmällinen core.js, valittavat kahden jakson päätevuodet, 5/10/15/20 vuotta × kaikki/A–B/skannerikelpoiset = 12 tutkivaa rajausta. Jokaisessa sama mittari molemmissa ikkunoissa. Vauhtisuunnan lukumäärä, n, harvat piilotetaan v1.0-säännöllä. Ei parhaan rajauksen valintaa eikä riippumattomien testien väitettä. Neljän maan 10-vuotisten ikkunoiden kuvaileva vertailu erillinen: eri mittaristo ei ole replikaatio. Uusin ennakkorekisteröity kriisilinssi näkyy sellaisenaan A1–A10, ei muutoksia luokkiin.

## v1.4 Rekisteri
152 JSON:ssa tallennettua hypoteesia (testit, ennusteet, otsikot ja rekisteröintipäivä lähdekoodista). Haku, suodatus testin tuloksen mukaan, tarkempi sisältö. Testimääristä ei muodosteta uutta Näyttöverkon kokonaisluokitusta. Uudet luonnokset paikallisesti selaimeen ja JSON-vienti/tuonti, ei palvelintallennusta. Ei todellinen ennakkorekisteröinti ennen erillistä kirjattua commitia.

## v2.0 Ratkaisujen arviointi
Neljä ratkaisuhypoteesia (yhteisökortteli, palvelusopimus työpaikkana, resurssipoolit, automaatio). Neljä kykykohtaista tulosmittaria, käyttäjän lähtö/tavoite/toteuma samassa yksikössä. Tavoitteen suunta tarkistetaan; puuttuva ei ole nolla. Ei yhdistettyä pistettä eikä tavoitteen saavuttamisen kausaaliväitettä. Käyttäjän syöttämä vertailukelpoinen reaalinen resurssikustannus kolmelle erilliselle toimijalle, vähennyslasku, vastakkaisten kustannussuuntien varoitus. Ei rahoitussiirtojen kaksinkertaista laskentaa. Läheisten ajankäyttö erikseen. Vastetarkistus ja JSON-suunnitelman vienti. Ei automaattisia politiikkavaikutuksia tai ennusteita.

## Tekninen ylläpito ja testit
node scripts/maasto-v20/build-data.mjs → public/maasto-v20/data.json (tiivistelmä alkuperäisistä repo-JSON:eista ja lähdekoodista). Päivitä SOURCE-commit, kun aineistot vaihtuvat. node public/maasto-v20/test.mjs, lisäksi src/lib/maasto-v20.test.ts. Testattu yhteinen peitto, valuuttaneutraali muutos, puuttuva verrokki, alkuperäiset kriisiluokat ja vastanäyttö, kustannusten siirtymä, tavoitesuunta ja luonnoksen skeema. Paikallinen simuloidun DOM:n käynnistys läpäisty v0.4:n havaintojen testikorvikkeella; tuotanto käyttää v0.5:ttä. Todellista live-selainrenderöintiä ei vielä varmistettu. Ei tietokantamuutoksia tai uutta ulkoista tietoa.

## Muutos 13.12.2026: arvioinnin korjaukset

- **v1.1, alkuvuoden herkkyys.**
  - Oletusikkunan alkuvuosi 2008 on Suomen BKT:n asukasta kohti huippuvuosi, ja se antaa vaihteluvälin ääripään.
  - Taulukkoon lisättiin sarake "Alkuvuosi ±3": sama vertailu alkuvuosilla a−3…a+3, loppuvuosi kiinteä (`startRange` tiedostossa core.mjs).
  - Oletusikkunalla (2005–2011 → 2024) tulokset ovat:
    - BKT asukasta kohti: Suomi − verrokkien mediaani −14,3 … −8,8 %-yks.
    - velka/BKT: +33,9 … +51,5 %-yks.
  - Yllä mainitut −14,29 ja +51,48 ovat siis vaihteluvälin ääripäitä. Suunta säilyy kaikilla alkuvuosilla.
- **v1.1, puuttuva maa.** Jos valitulta maalta ei ole sarjaa lainkaan, taulukossa lukee "ei aineistoa: maa" eikä vain "ei vertailua". Esimerkiksi vastavalmistuneiden työllisyydestä puuttuu Norja.
- **v1.3, pienet mittarimäärät.** Lisättiin huomautus: kussakin kyvyssä on tyypillisesti 2–4 mittaria, joten 12 rajauksen yhtäpitävyys ei ole luotettavuusnäyttöä.
- **v1.3, kriisilinssi.**
  - A9:n mittari näytetään nimellä "Palautumisaika ikkunassa t…t+5 (raja 5 v)" ja A10:n nimellä "Jäljen itseisarvo |J|". Aiemmin niiden kohdalla näkyivät raakatunnukset K5 ja absJ.
  - Arkkityyppien arviot (1 tukee vain pandemian osalta, 2 tukee, 3 kaatui) näytetään taulukon yläpuolella kriisilinssi.json-tiedostosta.
- **Selaintarkistus.** Sivu on ladattu selaimessa (Chromium) ilman konsolivirheitä, ja kaikki osiot piirtyvät. Yllä oleva maininta, ettei selainrenderöintiä ole varmistettu, ei enää pidä paikkaansa.
