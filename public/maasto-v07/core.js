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
// Sattumakalibrointi (docs/tilastomaasto-tutkivat-korjaukset.md): B:n vuosiprofiili siirretään
// kehämäisesti valitun jakson sisällä enintään 50 kiinteällä, erisuuruisella siirrolla (vähintään 5 v
// kumpaankin suuntaan). Siirto, jolla vertailua ei voi laskea, ei kuulu kierroksiin.
const CHANCE_RUNS=50;
function offsets(len,runs=CHANCE_RUNS){const span=len-10;if(span<1)return [];return [...new Set(Array.from({length:runs},(_,j)=>5+Math.floor(j*span/runs)))]}
function shiftProfile(p,from,to,off){
 const ys=years(from,to),len=ys.length;
 return {pool:p.pool,points:new Map(ys.map((y,i)=>[y,p.points.get(ys[(i+off)%len])]))};
}
function chance(a,b,from,to,metric,observed){
 // Kuinka usein siirretty B antaa vähintään yhtä suuren vahvimman |r|:n kuin havaittu.
 const offs=offsets(to-from+1);let runs=0,exceed=0;
 for(const off of offs){const l=lagScan(a,shiftProfile(b,from,to,off),from,to,metric);if(!l.best)continue;runs++;if(Math.abs(l.best.r)>=Math.abs(observed))exceed++}
 return {runs,exceed,share:runs?exceed/runs:null};
}
if(typeof module!=='undefined')module.exports={LAGS,MIN_PAIR,CHANCE_RUNS,quality,value,profile,corr,lagScan,firstSignal,offsets,shiftProfile,chance};
