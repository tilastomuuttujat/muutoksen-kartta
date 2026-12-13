export const COUNTRIES=['FI','SE','DK','NO'];
export const TITLES={protect:'Suojaava kyky',restore:'Palauttava kyky',renew:'Uudistava kyky',finance:'Rahoittava kyky'};
export const finite=x=>typeof x==='number'&&Number.isFinite(x);
export const med=a=>{let s=[...a].sort((x,y)=>x-y),i=s.length>>1;return !s.length?null:s.length%2?s[i]:(s[i-1]+s[i])/2};
export function compareCountries(s,a,b,countries){
 let maps=Object.fromEntries(countries.map(c=>[c,new Map(s.levels[c]||[])])),years=Array.from({length:b-a+1},(_,i)=>a+i);
 let common=years.filter(y=>countries.every(c=>finite(maps[c].get(y)))),ok=common.includes(a)&&common.includes(b)&&common.length/years.length>=.8;
 // GMD real GDP levels are national-currency levels; GDP and productivity use same-base growth.
 const relative=['G1','E5'].includes(s.id),unit=relative?'%':s.id==='E11'?'vuotta':'%-yks.';
 let changes={};for(let c of countries){let m=maps[c],x=m.get(a),y=m.get(b);changes[c]=ok&&(!relative||x>0)?relative?100*(y/x-1):y-x:null}
 const peers=countries.filter(c=>c!=='FI').map(c=>changes[c]);
 let gap=finite(changes.FI)&&peers.every(finite)&&peers.length?changes.FI-med(peers):null;
 const missing=countries.filter(c=>!(s.levels[c]||[]).length);
 return {a,b,common,N:years.length,ok,unit,relative,changes,gap,maps,missing};
}
// Alkuvuoden herkkyys: sama vertailu alkuvuosilla a−w…a+w (loppuvuosi kiinteä). Yksittäinen alkuvuosi voi osua
// suhdannehuippuun tai -pohjaan, joten ero raportoidaan myös vaihteluvälinä.
export function startRange(s,a,b,countries,w=3){
 let gaps=[];for(let x=a-w;x<=a+w;x++){if(x>=b)continue;let g=compareCountries(s,x,b,countries).gap;if(finite(g))gaps.push([x,g])}
 if(!gaps.length)return null;let v=gaps.map(g=>g[1]);return {lo:Math.min(...v),hi:Math.max(...v),n:gaps.length,from:gaps[0][0],to:gaps.at(-1)[0]};
}
export function resultCounts(item){let c={tukee:0,kumoaa:0,'ei-ratkea':0,'ei-testattu':0};for(let t of item.tests||[])if(Object.hasOwn(c,t.result))c[t.result]++;return c}
export function sensitivity(resolved,compare,a,b,spans=[5,10,15,20]){
 return spans.map(span=>({span,summary:compare(resolved,[a-span,a],[b-span,b],'fixed').summary}));
}
export function outcome(base,target,actual,direction){
 if(![base,target].every(finite))return 'Tavoite puuttuu';
 if(direction!==1&&direction!==-1)return 'Suunta puuttuu';
 if((target-base)*direction<=0)return 'Tavoitteen suunta ristiriidassa lähtötason kanssa';
 if(!finite(actual))return 'Ei seurantatulosta';
 return (actual-target)*direction>=0?'Tavoite saavutettu':(actual-base)*direction<0?'Kehitys väärään suuntaan':'Tavoite ei vielä saavutettu';
}
export function resourceCost(before,after){
 if(before.length!==after.length||!before.length||![...before,...after].every(x=>finite(x)&&x>=0))return null;
 const a=before.reduce((s,x)=>s+x,0),b=after.reduce((s,x)=>s+x,0);return {before:a,after:b,delta:b-a,parts:before.map((x,i)=>after[i]-x)};
}
export function validDraft(x){return x&&typeof x.id==='string'&&typeof x.question==='string'&&x.question.trim()&&typeof x.method==='string'&&x.method.trim()&&typeof x.refute==='string'&&x.refute.trim()&&typeof x.date==='string'&&['draft','planned','observed'].includes(x.state)}
