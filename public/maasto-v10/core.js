'use strict';
const ABILITIES=[
{id:'protect',name:'Suojaava kyky',question:'Säilyvätkö terveys ja toimeentulo häiriöissä?',gap:'Terveys ja tulot ovat toteutuneita tuloksia, eivät yksin mittaa sosiaaliturvan vaikutusta. Tarvitaan palvelujen saatavuus, etuuksien riittävyys ja ryhmäkohtainen seuranta.',link:'kotitalouksien-kuntotesti'},
{id:'restore',name:'Palauttava kyky',question:'Palaavatko työ ja toimintakyky käyttöön?',gap:'Työllisyys ja työttömyys eivät seuraa samoja henkilöitä ajan yli. Tarvitaan työhön paluun kesto, työkyvyn palautuminen ja työmarkkinavirrat.',link:'siirtyman-kuntotesti'},
{id:'renew',name:'Uudistava kyky',question:'Syntyykö uutta tuotantoa ja osaamista?',gap:'Investoinnit, tuottavuus ja T&K eivät sellaisenaan osoita uuden työn tai yritysten syntyä. Tarvitaan investointien laatu, uudet yritykset ja työpaikkavirrat.',link:'uudistuvuuden-kuntotesti'},
{id:'finance',name:'Rahoittava kyky',question:'Säilyykö hyvinvoinnin rahoituspohja?',gap:'Velka, jäämä ja tuotanto eivät ratkaise optimaalista vero- tai menotasoa. Tarvitaan korkomenot, veropohjan rakenne, nettovarallisuus ja tulevien velvoitteiden arvio.',link:'velan-kuntotesti'}
];
// Exact selected series keys. Directions are a declared analytical convention, not welfare weights.
const SPEC=[
['protect','health','Imeväiskuolleisuus','statfin.12aq.v20261019.imr.sexSSS',-1,'Kuolleisuuden lasku on suotuisa; pitkä historiallinen mittari.'],
['protect','health','Elinajanodote','eurostat.erkaantuminen.demo_mlexpec.e11',1,'Väestön terveys; auditoitu nykysarja.'],
['protect','health','Historiallinen elinajanodote','owid.finland.life-expectancy.v20261026',0,'Historiallinen taustamittari; ei toista nykysarjan ääntä.'],
['protect','income','Reaalitulo asukasta kohti','fi.turning.index1975.household_disposable_real_per_capita',1,'Keskiarvo ei kuvaa tulonjakoa.'],
['protect','poverty','Köyhyysriskiaste','eurostat.erkaantuminen.ilc_li02.e14',-1,'Suhteellinen tuloraja muuttuu mediaanitulon mukana.'],
['protect','income','Nuorten aikuisten reaalinen mediaanitulo','nordic_income.fi_person_equivalised_disposable_cash_income_median_25_34',0,'Taustamittari 25–34-vuotiaille, ei toista keskimääräisen tulon ääntä.'],
['protect','income','Historiallinen reaalipalkka','fi.historical20261026.jst.real_wage_index',0,'Taustamittari; koskee palkkaa, ei kaikkien tuloja.'],
['restore','work','Työllisyysaste 15–64','fi.histlabour.lfs2019.employment_rate',1,'Työllisyysaste ei yksin mittaa työkykyä tai työpaikkoihin palaamista.'],
['restore','work','Työttömyysaste','fi.histlabour.lfs2019.unemployment_rate',-1,'Työttömyys voi laskea työvoimasta poistumisen vuoksi.'],
['restore','longterm','Pitkäaikaistyöttömyys','eurostat.erkaantuminen.une_ltu_a.e4',-1,'Tarkista lähteen nimittäjä ja luokitus.'],
['restore','youth','Työttömyysaste 25–29','safe_corridor.unemployment_rate_25_29',-1,'Nuorten aikuisten työmarkkinoille kiinnittyminen; ei sama kuin kuntoutus.'],
['renew','productivity','Työn tuottavuus','eurostat.erkaantuminen.nama_10_lp_ulc.e5',1,'Työtunnin tuotanto voi kasvaa työpaikkojen vähentyessä.'],
['renew','investment','Historiallinen investointiaste','fi.historical20261026.jst.iy',1,'Investointien suhde tuotantoon on panos, ei investoinnin tuloksellisuus.'],
['renew','innovation','T&K-menot / BKT','eurostat.erkaantuminen.rd_e_gerdtot.e6',1,'Panoksen kasvu ei takaa tuloksia.'],
['renew','skills','Korkeakoulutusaste 25–34','oecd.tertiary_attainment_25_34',1,'Tutkinto ei suoraan mittaa osaamisen hyödyntämistä.'],
['renew','investment','Yksityiset reaaliset investoinnit','fi.statfin15ai.total.p51kxs13.b4193efcb2',0,'Taustamittari absoluuttisesta investointimäärästä; ei toista investointiasteen ääntä.'],
['finance','debt','Julkinen velka suhteessa BKT:hen','indicator_import.valtionvelka_bktsta',-1,'Pienempi velkasuhde voi lisätä liikkumavaraa, mutta velan käyttö ja suhdanne ratkaisevat.'],
['finance','balance','Julkisyhteisöjen rahoitusjäämä','eurostat.erkaantuminen.gov_10dd_edpt1.e24',1,'Jäämän paraneminen ei aina tarkoita kestävää rahoitusta.'],
['finance','base','Reaalinen BKT asukasta kohti','owid.finland.gdp-per-capita-maddison-project-database.v20261026',1,'Tuotannollisen veropohjan välillinen mittari, ei verotulo.'],
['finance','revenue','Historialliset julkiset tulot / BKT','fi.historical20261026.jst.revenue_gdp',0,'Kattavuus muuttuu historiallisesti; korkeampi osuus ei ole yksiselitteisesti parempi.'],
['finance','revenue','Julkiset tulot / BKT','eurostat.erkaantuminen.gov_10a_main.e25',0,'Kertoo julkisen rahoituksen mittakaavasta; ei optimaalista veroastetta.'],
['finance','demography','Väestöllinen huoltosuhde','broad.population.dependency',0,'Ikärakenne ei suoraan mittaa taloudellista huoltosuhdetta tai työllisyyttä.']
].map(([ability,theme,name,key,direction,note])=>({ability,theme,name,key,direction,note}));
const finite10=x=>typeof x==='number'&&Number.isFinite(x);
function checkQuality(r,q){return r&&(!r.audit?.aikaperuste||r.audit.aikaperuste==='calendar')&&(q==='all'||(q==='ab'?['A','B'].includes(r.q):r.sk===true))}
function resolve10(rows,q){return SPEC.map(s=>{let matches=rows.filter(r=>r.key===s.key),r=matches.length===1?matches[0]:null;return {...s,row:checkQuality(r,q)?r:null,status:matches.length!==1?'Tunniste puuttuu tai moniselitteinen':!checkQuality(r,q)?'Laatuseula tai aikaperuste':null}})}
function val10(r,y){const c=r?.cells?.[y];return c&&finite10(c[1])&&!['held','missing','duplicate_coordinate'].includes(c[8])?c[1]:null}
function measure10(s,a,b){let x=val10(s.row,a),y=val10(s.row,b),n=0,N=b-a+1;for(let t=a;t<=b;t++)if(val10(s.row,t)!==null)n++;
 if(s.status||x===null||y===null||n/N<.8)return {s,a,b,x,y,n,N,state:'missing',delta:null};
 const delta=y-x,eps=1e-9*Math.max(1,Math.abs(x),Math.abs(y));return {s,a,b,x,y,delta,n,N,state:s.direction===0?'context':Math.abs(delta)<=eps?'stable':delta*s.direction>0?'favorable':'unfavorable'};
}
function counts10(ms,ability){let designated=ms.filter(x=>x.s.ability===ability&&x.s.direction!==0),valid=designated.filter(x=>x.state!=='missing'),themes=new Set(valid.map(x=>x.s.theme));return {N:designated.length,n:valid.length,themes:themes.size,f:valid.filter(x=>x.state==='favorable').length,u:valid.filter(x=>x.state==='unfavorable').length,s:valid.filter(x=>x.state==='stable').length,usable:valid.length>=2&&themes.size>=2}}
function pace10(p,ability){
 const seen=p.filter(x=>x.s.ability===ability&&x.s.direction!==0&&x.a.state!=='missing'&&x.b.state!=='missing');
 const values=seen.map(x=>{let a=x.a.delta*x.s.direction,b=x.b.delta*x.s.direction,eps=1e-9*Math.max(1,Math.abs(a),Math.abs(b));return Math.abs(b-a)<=eps?0:b>a?1:-1});
 return {n:seen.length,up:values.filter(x=>x>0).length,down:values.filter(x=>x<0).length,same:values.filter(x=>x===0).length,usable:seen.length>=2&&new Set(seen.map(x=>x.s.theme)).size>=2};
}
function compare10(resolved,A,B,mode){
 const p=resolved.map(s=>({s,a:measure10(s,...A),b:measure10(s,...B)}));
 const fixed=p.filter(x=>x.a.state!=='missing'&&x.b.state!=='missing'),common=new Set(fixed.map(x=>x.s.key));
 const a=p.map(x=>mode==='fixed'&&!common.has(x.s.key)?{...x.a,state:'missing',reason:'Ei yhteisessä joukossa'}:x.a),b=p.map(x=>mode==='fixed'&&!common.has(x.s.key)?{...x.b,state:'missing',reason:'Ei yhteisessä joukossa'}:x.b);
 return {a,b,p,common,summary:ABILITIES.map(z=>({ability:z.id,a:counts10(a,z.id),b:counts10(b,z.id),pace:pace10(p,z.id)}))};
}
function timeline10(resolved,span,mode){const ends=[];for(let y=1850+span;y<=2025;y+=10)ends.push(y);if(ends.at(-1)!==2025)ends.push(2025);
 const windows=ends.map(y=>({a:y-span,b:y,ms:resolved.map(s=>measure10(s,y-span,y))}));
 // Whole-history common cohort intentionally may be empty: never fill missing historical indicators.
 const fixed=new Set(resolved.filter(s=>windows.every(w=>w.ms.find(m=>m.s.key===s.key)?.state!=='missing')).map(s=>s.key));
 return windows.map(w=>({...w,ms:mode==='fixed'?w.ms.map(m=>fixed.has(m.s.key)?m:{...m,state:'missing'}):w.ms,summary:ABILITIES.map(z=>counts10(mode==='fixed'?w.ms.map(m=>fixed.has(m.s.key)?m:{...m,state:'missing'}):w.ms,z.id))}));
}
if(typeof module!=='undefined')module.exports={ABILITIES,SPEC,resolve10,val10,measure10,counts10,compare10,timeline10,checkQuality,pace10};
