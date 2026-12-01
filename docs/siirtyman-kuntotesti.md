# Siirtymän kuntotesti – säännöt

Kirjattu 1.12.2026 ennen ensimmäistä laskentaa. Tätä dokumenttia ei muokata: muutokset ja tulokset
lisätään loppuun päivättyinä merkintöinä.

## Tarkoitus

Siirtymä kysyy, pääsevätkö ihmiset osaamisensa kanssa uuteen työhön, kun vanha työ loppuu. Kolmessa
aiemmassa kuntotestissä työ ja tuottavuus olivat Suomen heikoimmat kohdat, ja Näyttöverkon
hypoteesit H46–H57 käsittelivät siirtymää eri puolilta. Tämä testi kokoaa ne yhteen profiiliin.

Testi kattaa Suomen, Ruotsin, Tanskan ja Norjan. Rakenne ja tulossäännöt ovat samat kuin kasvun,
velan ja uudistuvuuden kuntotesteissä. Kokonaispistettä ei lasketa.

**Rajanveto uudistuvuuteen:** uudistuvuus kysyy, pysyykö työssä olevien osaaminen ajan tasalla.
Siirtymä kysyy, pääsevätkö työttömät ja työelämän reunalla olevat takaisin. Työttömien koulutus
kuuluu tähän.

## Kuusi kohtaa ja mittarit

Kaikki aineistot ovat Eurostatista. Taso on keskiarvo 2022–2024 ja suunta muutos keskiarvosta
2012–2014, ellei toisin mainita.

| Kohta | Mittari | Aineisto | Parempi | Taso / suunta |
|---|---|---|---|---|
| **1. Nopeus** – kuinka nopeasti työttömyydestä pääsee pois? | 1a Työttömistä seuraavalla neljänneksellä töissä, % | lfsi_long_q UNE_EMP, PC_UNE | suurempi | ka. 2022–2024 / 2012–2014 |
| | 1b Yli kaksi vuotta työttömänä olleiden osuus työttömistä, % | une_ltu_a VLTU, PC_UNE, 15–74 | pienempi | sama |
| **2. Kohtaanto** – kohtaavatko työttömät ja avoimet paikat? | 2a Beveridge-sijaintiluku ln(työttömyysaste) + ln(avointen paikkojen aste) | une_rt_a (15–74), jvs_a_rate_r2 B-N AVG_A | pienempi | sama |
| | 2b Korkeasti koulutettujen pitkäaikaistyöttömien osuus työttömistä, % | lfst_r_lfu2ltu ED5-8, PC_UNE, koko maa | pienempi | ka. 2022–2024, ei suuntaa (Suomen menetelmämuutos 2021) |
| **3. Palvelut** – auttaako julkinen raha paluuta? | 3a Työnvälityksen, koulutuksen ja koulutustuen osuus työttömyysmenoista, % | spr_exp_fun (kuten H53) | suurempi | viimeisimmät 3 vuotta / 2012–2014 |
| | 3b Samat menot työtöntä kohden, PPS | spr_exp_fun, lfsa_ugad | suurempi | sama |
| **4. Osaamisen päivitys reunalla** – päivitetäänkö niiden osaamista, joiden osaaminen vanhenee nopeimmin? | 4a Työttömien osallistuminen koulutukseen (4 viikkoa), 25–64, % | trng_lfse_02 UNE | suurempi | sama |
| | 4b Perusasteen varassa olevien osallistuminen koulutukseen, 25–64, % | trng_lfse_03 ED0-2 | suurempi | sama |
| **5. Kannustimet** – kannattaako työn vastaanottaminen? | 5a Työttömyysloukku: osuus bruttoansiosta, joka menee veroihin ja menetettyihin etuuksiin, kun työtön ottaa vastaan työn | earn_nt_unemtrp | pienempi | ka. 2022–2024 / 2012–2014 |
| | 5b Matalapalkkaloukku, yksin asuva, palkka 33 → 67 % keskiansiosta | earn_nt_lowwtrp P1_NCH_AW33-67 | pienempi | sama |
| **6. Ulkopuolelle jääminen** – jääkö osa kokonaan pois? | 6a Työttömistä seuraavalla neljänneksellä työvoiman ulkopuolella, % | lfsi_long_q UNE_INAC | pienempi | sama |
| | 6b Nuoret ilman työtä tai koulutusta (NEET), 15–29, % | edat_lfse_20 NEMP | pienempi | sama |

**Kohta 2a** käyttää samaa mittaria kuin hypoteesi H56. Testi on tässä kuitenkin
maavertailu, ei aikasarjatesti.

**Jos tasojakson vuodet puuttuvat:** käytetään viimeisimpiä kolmea saatavilla olevaa vuotta. Asia
kirjataan.

## Tulossäännöt

Säännöt ovat samat kuin muissa kuntotesteissä:
- **Kunnossa (2):** taso on vähintään muiden Pohjoismaiden mediaanin tasolla, eikä suunta ole
  heikentynyt yli 0,5 yksikköä.
- **Heikko (0):** taso on EU-mediaania heikompi ja suunta on heikentynyt. Jos suuntaa ei ole
  määritelty: taso on EU:n heikoimmassa neljänneksessä.
- **Huomio (1):** muut tapaukset.
- **Kohdan tulos:** mittarien keskiarvo pyöristettynä alaspäin.
- **Puuttuva tieto:** mittari jätetään pois, ja asia kirjataan.

## Rajaukset

- **Mittarit 1a ja 6a ovat samoja kuin kasvun kuntotestissä** (1a ja 4b). Ne kuuluvat
  molempiin, koska siirtymä on osa kasvun yhteiskunnallista hyötyä.
- **Palvelumenot (3a, 3b)** ovat sosiaalimenotilastosta, josta puuttuu osa aktiivisista toimista,
  kuten palkkatuki (vrt. H53).
- **Kannustinmittarit (5a, 5b)** on laskettu mallilaskelmina tietylle kotitaloustyypille. Ne
  eivät kuvaa kaikkia työttömiä.
- **Avointen paikkojen aste (2a)** kattaa vain yrityssektorin (B–N), koska Tanska julkaisee vain
  sen.
- **EU-vertailu:** nopeasti kasvavat uudet jäsenmaat vaikuttavat EU-mediaaneihin.
- **Mittarit eivät ole syy-yhteyksiä.**

## 1.12.2026: ensimmäinen laskenta

Laskettu skriptillä scripts/kuntotesti/siirtyma.py; tulokset ovat tiedostossa
src/data/siirtyman-kuntotesti.json.

**Poikkeama:** mittarille 1b (yli kaksi vuotta kestänyt työttömyys, une_ltu_a VLTU) ei saatu
perusjakson 2012–2014 arvoja, joten suuntaa ei voitu laskea. Tulos määräytyi tason perusteella.

**Tulokset** (kohdat 1–6):

| | 1. Nopeus | 2. Kohtaanto | 3. Palvelut | 4. Päivitys reunalla | 5. Kannustimet | 6. Ulkopuolelle jääminen |
|---|---|---|---|---|---|---|
| Suomi | huomio | huomio | huomio | huomio | huomio | huomio |
| Ruotsi | huomio | heikko | huomio | kunnossa | huomio | huomio |
| Tanska | kunnossa | kunnossa | huomio | huomio | huomio | huomio |
| Norja | kunnossa | kunnossa | huomio | huomio | huomio | huomio |

**Suomen mittarit** (muiden Pohjoismaiden mediaani / EU-mediaani):
- **1a:** työttömistä töihin neljänneksessä 30,1 % (+5,1); 37,1 / 25,8.
- **1b:** yli kaksi vuotta työttömänä olleita 12,6 % työttömistä; 5,8 / 15,3.
- **2a:** Beveridge-sijaintiluku 2,89 (+0,27); 2,70 / 2,51.
- **2b:** korkeasti koulutettujen pitkäaikaistyöttömiä 27,6 %; 20,7 / 28,1.
- **3a:** palvelujen osuus työttömyysmenoista 11,7 % (−2,9, heikkeni); 44,0 / 10,3.
- **3b:** palvelut työtöntä kohden 1 862 PPS (−511, heikkeni); 5 211 / 684.
- **4a:** työttömien koulutukseen osallistuminen 26,3 % (+8,0); 34,0 / 14,6.
- **4b:** perusasteen varassa olevien koulutus 18,9 % (+7,0); 19,7 / 4,4.
- **5a:** työttömyysloukku 72,1 % (−5,3); 81,0 / 75,4 → kunnossa.
- **5b:** matalapalkkaloukku 54,0 % (−1,3); 52,1 / 43,8.
- **6a:** työttömistä työvoiman ulkopuolelle 21,8 % (−5,3); 20,3 / 21,3.
- **6b:** NEET 15–29 9,6 % (−1,4); 6,7 / 10,0.

**Tulkinta:**
- Suomi on jokaisessa kohdassa muiden Pohjoismaiden ja EU:n välissä. Missään kohdassa se ei ole
  heikko, mutta ei myöskään kunnossa.
- Selvimmät erot Pohjoismaihin ovat:
  - yli kaksi vuotta kestänyt työttömyys (kaksinkertainen)
  - palvelujen osuus työttömyysmenoista (noin neljäsosa muiden mediaanista, ja laskussa).
- Kannustimissa Suomi on Pohjoismaiden parhaasta päästä: työttömyysloukku on pienempi kuin
  naapureissa. Kannustimet eivät siis selitä hitaampaa siirtymää.
- Tanska ja Norja ovat kunnossa nopeudessa ja kohtaannossa.
