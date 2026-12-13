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
// Tavalliset jaksot (docs/tilastomaasto-tutkivat-korjaukset.md): samanpituiset ikkunat, joiden
// trendijakso, isku ja seuranta eivät osu mihinkään kriisiin; samat sarjat ja sama kokoonpanosääntö.
const ORD_MIN_N=5, ORD_MIN_WINDOWS=5;
function quantile(a,p){const s=[...a].sort((x,y)=>x-y);if(!s.length)return null;const i=(s.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return s[lo]+(s[hi]-s[lo])*(i-lo)}
function ordinary(rows,e,mode,h){
 const L=e.to-e.from,shares=[];
 for(let s=FIRST+12;s+L+h<=LAST;s++){
  const w={from:s,to:s+L},end=Math.max(s+10,s+L+h);
  if(EPISODES.some(x=>!(end<x.from||s-12>x.to)))continue;
  const t=trace(cohort(rows,w,mode,h),w,h);
  if(!t||t.n<ORD_MIN_N)continue;
  shares.push(Object.fromEntries(Object.keys(t.counts).map(k=>[k,100*t.counts[k]/t.n])));
 }
 const ranges=shares.length>=ORD_MIN_WINDOWS?Object.fromEntries(['palasi','jalki','syveni','ylitti'].map(k=>{const v=shares.map(x=>x[k]);return [k,{lo:quantile(v,.05),hi:quantile(v,.95),med:median(v)}]})):null;
 return {windows:shares.length,ranges};
}
function versus(t,o){
 // ▲ yli tavallisten jaksojen 95 %:n, ▼ alle 5 %:n; null jos vertailua ei ole.
 if(!t||t.n<3||!o?.ranges)return null;
 return Object.fromEntries(Object.keys(t.counts).map(k=>{const v=100*t.counts[k]/t.n,r=o.ranges[k];return [k,v>r.hi?'yli':v<r.lo?'alle':'tavallinen']}));
}
function composition(c){
 const n=new Map();for(const t of c){const k=t.s.r.theme||'Luokittelematon';n.set(k,(n.get(k)||0)+1)}
 const themes=[...n].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fi')).map(([theme,count])=>({theme,count,share:c.length?100*count/c.length:0}));
 return {themes,top:themes[0]??null,dominated:!!themes[0]&&c.length>0&&themes[0].count/c.length>=.5};
}
if(typeof module!=='undefined')module.exports={EPISODES,OFFSETS,H,series,quality,prepare,cohort,point,trace,profile,classify,quantile,ordinary,versus,composition};
