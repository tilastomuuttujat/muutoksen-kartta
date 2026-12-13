import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
export const SOURCE='08cb405babacd26c333e9391f5e6def1b7d566a4';
export function buildData(root=process.cwd()){
 const read=p=>readFileSync(resolve(root,p),'utf8'),json=p=>JSON.parse(read(p));
 const d=json('src/data/erkaantuminen.json'),n=json('src/data/naytto.json'),s=read('src/lib/naytto.ts'),k=json('src/data/kriisilinssi.json'),p=json('src/data/synteesi-pilotti.json');
 const mapping={protect:['E11','E12','E13','E14','E16','E19'],restore:['E1','G2','E4','E3','eurostat.nordics.edat_lfse_24.recent_graduates'],renew:['E5','G3','E6','E20','E18'],finance:['G8','E24','G1','E25']};
 const ids=new Set(Object.values(mapping).flat());
 const nordic={built:d.built,mapping,series:d.series.filter(x=>ids.has(x.id)).map(x=>({id:x.id,name:x.name,source:x.source,log:x.log,levels:x.levels,countries:Object.fromEntries(Object.entries(x.countries).map(([c,v])=>[c,v?{tau:v.tau,p:v.p,break:v.break,diverging:v.diverging}:null]))}))};
 let meta={};for(let m of s.matchAll(/id:\s*"(h[0-9]+[a-z]*)",\s*title:\s*"([^"]+)"[\s\S]*?registered:\s*"([^"]+)"/g))meta[m[1]]={title:m[2],registered:m[3]};
 let register=Object.entries(n.hypotheses).filter(([id,v])=>/^h\d/.test(id)&&Array.isArray(v.tests)).map(([id,v])=>({id,title:meta[id]?.title||id.toUpperCase(),registered:meta[id]?.registered||null,tests:v.tests.map(t=>({id:t.id,design:t.design,result:t.result,summary:t.summary,date:t.date})),predictions:(v.predictions||[]).map(p=>({id:p.id,target:p.target,year:p.year,registered:p.registered,lo:p.lo,hi:p.hi,actual:p.actual}))}));
 return {sourceCommit:SOURCE,nordic,register:{built:n.built,items:register},crisis:{groups:k.osaA.ryhmat,tests:k.osaA.ennusteet,archetypes:k.osaA.arkkityypit,partB:k.osaB},pilot:{q1:p.q1.V1,q4:{arvio:p.q4.arvio,dk:p.q4.V6_tanska}}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)writeFileSync('public/maasto-v20/data.json',JSON.stringify(buildData())+'\n');
