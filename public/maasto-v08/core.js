'use strict';
const HYPOTHESES=[
{id:'productivity',title:'Tuottavuus ja työpanos',a:'fi.atlas1960.productivity_esa2010',b:'fi.statfin15ai.total.e2.74806f3194',ad:1,bd:-1,mode:'improve',mechanism:'Tuottavuus paranee mutta kokonaistyöpanos vähenee.',gap:'Työpanoksen vähentyminen voi olla myös myönteistä vapaa-aikaa tai väestömuutosta. Tarvitaan työllisyys, työtuntien jakautuminen ja tulojen kehitys.'},
{id:'income_debt',title:'Toimeentulon suoja ja julkinen velka',a:'fi.turning.index1975.household_disposable_real_per_capita',b:'gmd.2026_09.gen_govdebt_gdp',ad:1,bd:1,mode:'maintain',mechanism:'Reaalitulo asukasta kohti säilyy samalla, kun julkinen velkasuhde kasvaa.',gap:'Velkasuhteeseen vaikuttavat BKT, korkomenot ja muut julkiset menot. Tarvitaan vero-, etuus- ja velkavirrat.'},
{id:'employment_ltu',title:'Työllisyys ja pitkäaikaistyöttömyys',a:'eurostat.erkaantuminen.lfsa_ergan.e1',b:'eurostat.erkaantuminen.une_ltu_a.e4',ad:1,bd:1,mode:'improve',mechanism:'Kokonaistyöllisyys vahvistuu, vaikka pitkäaikaistyöttömyys kasvaa.',gap:'Ryhmien sisään- ja ulosvirrat sekä mittarien nimittäjät on tarkistettava; sama henkilö ei välttämättä siirry ryhmästä toiseen.'},
{id:'employment_housing',title:'Nuorten työllisyys ja asumisrasitus',a:'safe_corridor.employment_rate_25_29',b:'safe_corridor.housing_cost_overburden_25_29',ad:1,bd:1,mode:'improve',mechanism:'25–29-vuotiaiden työllisyys paranee, mutta asumiskustannusrasitus lisääntyy.',gap:'Tarvitaan tulot, vuokrat, omistusasuminen sekä samojen kotitalouksien seuranta.'},
{id:'employment_mh',title:'Nuorten työllisyys ja mielenterveyskuntoutus',a:'indicator_import.nuorisotyottomyys_1524',b:'youth.mh_rehab_total_0_24',ad:-1,bd:1,mode:'improve',mechanism:'Nuorisotyöttömyys laskee samalla, kun mielenterveyskuntoutujien määrä kasvaa.',gap:'Ikäryhmät ja mittarien yksiköt eroavat. Kuntoutusmäärä voi kasvaa paremman saatavuuden vuoksi. Tarvitaan väestöön suhteutettu tarve ja palvelujen käyttö.'},
{id:'income_benefits',title:'Toimeentulo ja etuusriippuvuus',a:'fi.turning.index1975.household_disposable_real_per_capita',b:'fi.atlas1960.cash_benefits_to_disposable',ad:1,bd:1,mode:'maintain',mechanism:'Reaalitulo säilyy samalla, kun rahamääräisten etuuksien osuus kasvaa.',gap:'Etuuksien osuus ei yksin mittaa riippuvuutta; ikääntyminen ja eläkkeet voivat selittää muutosta. Tarvitaan väestöryhmäkohtainen tulonmuodostus.'}
];
const FIRST=1850,LAST=2025,finite=x=>typeof x==='number'&&Number.isFinite(x);
function eligible(r,q){
 if(r.audit?.aikaperuste&&r.audit.aikaperuste!=='calendar')return false;
 // Exact named indicators may be flagged as statistically near-duplicates of another indicator.
 // Do not hide them in exploratory all mode; the strict filter uses the audited sk flag.
 return q==='scanner'?r.sk===true:q==='ab'?['A','B'].includes(r.q):true;
}
function get(r,y){const c=r?.cells?.[y];return c&&finite(c[1])&&!['held','missing','duplicate_coordinate'].includes(c[8])?c[1]:null}
function delta(r,y,w){let a=get(r,y-w),b=get(r,y);if(a===null||b===null)return null;for(let t=y-w+1;t<y;t++)if(get(r,t)===null)return null;return b-a}
function median(xs){let a=xs.slice().sort((a,b)=>a-b),i=a.length>>1;return !a.length?null:a.length%2?a[i]:(a[i-1]+a[i])/2}
function scale(r,w,from,to){let ds=[];for(let y=from+w;y<=to;y++){let d=delta(r,y,w);if(d!==null)ds.push(Math.abs(d))}return {n:ds.length,s:ds.length>=10?median(ds):null}}
function scan(a,b,o){
 if(!a||!b||a.id===b.id)return {reason:'Sarja puuttuu tai sama sarja.',rows:[],hits:0,n:0};
 const {from,to,w,lag,ad,bd,mode,threshold}=o,sa=scale(a,w,from,to),sb=scale(b,w,from,to);
 if(!(sa.s>0&&sb.s>0))return {reason:'Vähintään 10 muutosta ja positiivinen tyypillinen muutossuuruus tarvitaan kummallekin.',rows:[],hits:0,n:0,sa,sb};
 let rows=[];
 for(let y=from+w;y+lag<=to;y++){
  let da=delta(a,y,w),db=delta(b,y+lag,w);if(da===null||db===null)continue;
  let az=ad*da/sa.s,bz=bd*db/sb.s;
  // Maintained = not materially worse, not proof that a policy protected it.
  let good=mode==='maintain'?az>=-0.25:az>=threshold,worse=bz>=threshold;
  let earlier=delta(b,y-w,w),prior=earlier===null?null:bd*earlier/sb.s;
  rows.push({y,by:y+lag,da,db,az,bz,good,worse,hit:good&&worse,prior});
 }
 // Odotettu osumamäärä, jos A:n ja B:n ehdot toteutuisivat toisistaan riippumatta samoissa ikkunoissa.
 const n=rows.length,ga=rows.filter(r=>r.good).length,wb=rows.filter(r=>r.worse).length;
 return {rows,hits:rows.filter(r=>r.hit).length,n,sa,sb,expected:n?ga*wb/n:null};
}
function runs(rows){let out=[];for(let r of rows.filter(x=>x.hit)){let last=out.at(-1);if(last&&last.to+1===r.y){last.to=r.y;last.n++;last.rows.push(r)}else out.push({from:r.y,to:r.y,n:1,rows:[r]})}return out}
if(typeof module!=='undefined')module.exports={HYPOTHESES,eligible,get,delta,scale,scan,runs};
