// Namespaced snapshots of the three previous calculation cores.
const C6=(()=>{
const EPISODES=[
{id:"nalka",label:"Nälkävuodet",from:1866,to:1868},
{id:"1918",label:"Sisällissota",from:1917,to:1919},
{id:"1930",label:"1930-luvun lama",from:1929,to:1932},
{id:"sota",label:"Sodat",from:1939,to:1945},
{id:"lama",label:"1990-luvun lama",from:1990,to:1993},
{id:"2009",label:"Finanssikriisi",from:2008,to:2010},
{id:"korona",label:"Pandemia",from:2020,to:2021}];
const LAST=2025,FIRST=1850, OFFSETS=Array.from({length:14},(_,i)=>i-3), H=[3,5,10];
const median=a=>{if(!a.length)return null;let s=[...a].sort((a,b)=>a-b),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2};
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const valid=c=>c&&Number.isFinite(c[1])&&!['held','missing','duplicate_coordinate'].includes(c[8]);
const quality=(r,q)=>q==='all'||(q==='ab'?['A','B'].includes(r.q):r.sk===true);
function series(r){
 const vals=Object.entries(r.cells).filter(([y,c])=>+y>=FIRST&&+y<=LAST&&valid(c)).map(([y,c])=>[+y,c[1]]);
 const log=vals.every(([,v])=>v>0), m=new Map(vals.map(([y,v])=>[y,log?Math.log(v):v]));
 const changes=[];for(const [y,v] of m)if(m.has(y-1))changes.push(Math.abs(v-m.get(y-1)));
 changes.sort((a,b)=>a-b);const scale=changes.length?changes[Math.floor((changes.length-1)/2)]:0;
 return {r,m,scale,log};
}
function prepare(s,e){
 if(!(s.scale>0))return null;
 const p=[];for(let y=e.from-12;y<e.from;y++)if(s.m.has(y))p.push([y-e.from,s.m.get(y)]);
 if(p.length<8)return null;
 const x=mean(p.map(v=>v[0])),y=mean(p.map(v=>v[1])),den=p.reduce((a,v)=>a+(v[0]-x)**2,0);
 if(!den)return null;
 const slope=p.reduce((a,v)=>a+(v[0]-x)*(v[1]-y),0)/den,intercept=y-slope*x;
 const dev=year=>s.m.has(year)?(s.m.get(year)-intercept-slope*(year-e.from))/s.scale:null;
 let shock=null,peak=null;for(let yr=e.from;yr<=e.to;yr++){const d=dev(yr);if(d!==null&&(shock===null||Math.abs(d)>Math.abs(shock))){shock=d;peak=yr}}
 return {s,dev,shock,peak};
}
function classify(r){return r>1.2?'syveni':r>1/3?'jalki':r>=-1/3?'palasi':'ylitti'}
function cohort(rows,e,mode,h){
 const end=Math.min(LAST,Math.max(e.from+10,e.to+h)),start=e.from-3;
 return rows.map(s=>prepare(s,e)).filter(Boolean).filter(t=>{
 if(mode==='all')return true;
 let n=0;for(let y=start;y<=end;y++)if(t.dev(y)!==null)n++;
 return n/(end-start+1)>=.8;
 });
}
function point(rows,year){
 if(year>LAST||year<FIRST)return null;
 const a=rows.map(t=>t.dev(year)).filter(v=>v!==null),n=a.length;
 return {n,total:rows.length,share:n>=3?100*a.filter(v=>Math.abs(v)>=2).length/n:null,depth:n>=3?median(a.map(Math.abs)):null,signed:n>=3?median(a):null};
}
function trace(rows,e,h){
 if(e.to+h>LAST)return null;
 const candidates=rows.filter(t=>t.shock!==null&&Math.abs(t.shock)>=2);
 const observed=candidates.filter(t=>t.dev(e.to+h)!==null);
 const counts={palasi:0,jalki:0,syveni:0,ylitti:0};for(const t of observed)counts[classify(t.dev(e.to+h)/t.shock)]++;
 return {n:observed.length,shocked:candidates.length,counts,rows:observed};
}
function profile(rows,e,mode,h){
 const c=cohort(rows,e,mode,h);return {e,c,points:OFFSETS.map(t=>point(c,e.from+t)),traces:H.map(n=>trace(c,e,n))};
}

return {EPISODES,OFFSETS,H,series,quality,prepare,cohort,point,trace,profile,classify};
})();

const C7=(()=>{
'use strict';
const LAGS=Array.from({length:11},(_,i)=>i-5), MIN_N=3, MIN_PAIR=20, FROM=1850, TO=2025;
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const years=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
const med=a=>{const s=a.slice().sort((x,y)=>x-y),i=s.length>>1;return s.length?s.length%2?s[i]:(s[i-1]+s[i])/2:null};
const clip=x=>Math.max(-4,Math.min(4,x));
function quality(r,q){
 // Calendar-year exclusion also applies to exploratory quality levels.
 if(r.audit?.aikaperuste&&r.audit.aikaperuste!=='calendar')return false;
 if(r.audit?.kaksoiskappale)return false;
 return q==='scanner'?r.sk===true:q==='ab'?['A','B'].includes(r.q):true;
}
function value(r,y){const c=r.cells[y];return c&&finite(c[4])&&!['held','missing','duplicate_coordinate'].includes(c[8])?clip(c[4]):null}
function profile(rows,a,b,mode){
 const ys=years(a,b),pool=mode==='fixed'?rows.filter(r=>ys.filter(y=>value(r,y)!==null).length>=.8*ys.length):rows;
 return {pool,points:new Map(ys.map(y=>{
  const v=pool.map(r=>value(r,y)).filter(finite),n=v.length,N=pool.length;
  const usable=n>=MIN_N&&(mode!=='fixed'||n>=.8*N);
  return [y,{n,N,stress:usable?100*v.filter(x=>Math.abs(x)>=2).length/n:null,signed:usable?med(v):null,depth:usable?med(v.map(Math.abs)):null}];
 }))};
}
function corr(x,y,min=MIN_PAIR){
 if(x.length!==y.length||x.length<min)return null;
 const mx=x.reduce((s,v)=>s+v,0)/x.length,my=y.reduce((s,v)=>s+v,0)/y.length;
 let xx=0,yy=0,xy=0;for(let i=0;i<x.length;i++){const a=x[i]-mx,b=y[i]-my;xx+=a*a;yy+=b*b;xy+=a*b}
 return xx>1e-12&&yy>1e-12?Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))):null;
}
function lagScan(a,b,from,to,metric){
 const at=(p,y)=>p.points.get(y)?.[metric];
 // All eleven lags use the SAME anchor years; both sides have a full +/-5 year neighbourhood.
 const anchors=years(from+5,to-5).filter(y=>LAGS.every(k=>finite(at(a,y+k))&&finite(at(b,y+k))));
 const calculate=(src,min)=>LAGS.map(k=>({k,r:corr(src.map(y=>at(a,y)),src.map(y=>at(b,y+k)),min)}));
 const rs=calculate(anchors,MIN_PAIR);
 const rank=rs.filter(x=>finite(x.r)).sort((u,v)=>Math.abs(v.r)-Math.abs(u.r)||Math.abs(u.k)-Math.abs(v.k)||u.k-v.k);
 const best=rank[0]??null,zero=rs.find(x=>x.k===0)?.r??null;
 let split=null;
 if(best&&anchors.length>=30){
  const n=Math.floor(anchors.length/2),halves=[anchors.slice(0,n),anchors.slice(n)];
  const values=halves.map(z=>calculate(z,15).find(x=>x.k===best.k)?.r??null);
  split=values;
 }
 return {anchors,rs,best,zero,gain:best&&finite(zero)?Math.abs(best.r)-Math.abs(zero):null,split};
}
function firstSignal(p,start,end,threshold=25){
 const pre=years(start-3,start-1).filter(y=>finite(p.points.get(y)?.stress));
 const preSignal=pre.some(y=>p.points.get(y).stress>=threshold);
 const seen=years(start,end).find(y=>finite(p.points.get(y)?.stress)&&p.points.get(y).stress>=threshold);
 return {year:seen??null,preSignal,preN:pre.length,seenN:years(start,end).filter(y=>finite(p.points.get(y)?.stress)).length};
}

return {LAGS,MIN_PAIR,quality,value,profile,corr,lagScan,firstSignal};
})();

const C8=(()=>{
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
 return {rows,hits:rows.filter(r=>r.hit).length,n:rows.length,sa,sb};
}
function runs(rows){let out=[];for(let r of rows.filter(x=>x.hit)){let last=out.at(-1);if(last&&last.to+1===r.y){last.to=r.y;last.n++;last.rows.push(r)}else out.push({from:r.y,to:r.y,n:1,rows:[r]})}return out}

return {HYPOTHESES,eligible,get,delta,scale,scan,runs};
})();

if(typeof module!=='undefined')module.exports={C6,C7,C8};
