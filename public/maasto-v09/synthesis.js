'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):{C6,C7,C8};
const finite9=x=>typeof x==='number'&&Number.isFinite(x);
const count9=(rows,p)=>rows.filter(p).length;
function resolve9(rows,key){const match=rows.filter(r=>r.key===key);return match.length===1?match[0]:null}
function cohort9(rows,e,h){
 const series=rows.map(E.C6.series),c=E.C6.cohort(series,e,'fixed',h),t=E.C6.trace(c,e,h);
 // Tavalliset jaksot samoista sarjoista (docs/tilastomaasto-tutkivat-korjaukset.md).
 const ord=t?E.C6.ordinary(series,e,'fixed',h):null;
 return {c,t,n:c.length,shock:count9(c,x=>x.shock!==null&&Math.abs(x.shock)>=2),ord,versus:E.C6.versus(t,ord),composition:E.C6.composition(c)};
}
function pairTrace9(r,e,h){
 if(!r)return {state:'missing'};
 const t=E.C6.prepare(E.C6.series(r),e);
 if(!t||t.shock===null)return {state:'missing'};
 if(Math.abs(t.shock)<2)return {state:'small',shock:t.shock,peak:t.peak};
 const v=e.to+h<=2025?t.dev(e.to+h):null;
 return {state:v===null?'noFollowup':'trace',shock:t.shock,peak:t.peak,follow:v,kind:v===null?null:E.C6.classify(v/t.shock)};
}
function windowCounts9(rows){return {n:rows.length,hit:count9(rows,x=>x.hit),a:count9(rows,x=>x.good&&!x.worse),b:count9(rows,x=>!x.good&&x.worse),priorKnown:count9(rows,x=>x.hit&&x.prior!==null)}}
function shift9(a,b,hyp,e,o){
 const {from,to,w,lag,threshold,h}=o,scan=E.C8.scan(a,b,{from,to,w,lag,threshold,...hyp});
 if(scan.reason)return {reason:scan.reason,scan,pre:windowCounts9([]),post:windowCounts9([]),preYears:null,postYears:null,prior:0};
 // Same number of complete calendar years, disjoint from the shock in both A and B.
 // Partial/truncated windows compared on equal calendar lengths; missing observations stay visible.
 const len=Math.max(0,Math.min(h,e.from-from,to-e.to,2025-e.to));
 const preStart=e.from-len,preEnd=e.from-1,postStart=e.to+1,postEnd=e.to+len;
 const pre=scan.rows.filter(x=>x.y-w>=preStart&&x.by<=preEnd);
 const post=scan.rows.filter(x=>x.y-w>=postStart&&x.by<=postEnd);
 return {scan,pre:windowCounts9(pre),post:windowCounts9(post),preYears:len?[preStart,preEnd]:null,postYears:len?[postStart,postEnd]:null,prior:count9(post,x=>x.hit&&x.prior!==null&&x.prior>=threshold),postRows:post,preRows:pre};
}
function lagContext9(a,b,o){return a&&b?E.C7.lagScan(a,b,o.from,o.to,'stress'):null}
function candidateRule9(l){return !!(l?.best&&l.best.k>=1&&l.best.r>=.4&&l.gain!==null&&l.gain>=.1)}
function candidateChance9(profiles,o){
 // Sama seula 50 kertaa niin, että jokaisen parin B-profiili on siirretty kehämäisesti ajassa.
 const counts=E.C7.offsets(o.to-o.from+1).map(off=>{let n=0;for(const [a,pa] of profiles)for(const [b,pb] of profiles){if(a===b||!pa||!pb)continue;if(candidateRule9(E.C7.lagScan(pa,E.C7.shiftProfile(pb,o.from,o.to,off),o.from,o.to,'stress')))n++}return n});
 return {runs:counts.length,mean:counts.length?counts.reduce((s,x)=>s+x,0)/counts.length:null,counts};
}
function candidates9(profiles,crisis,o){
 const out=[];for(let [a,pa] of profiles)for(let [b,pb] of profiles){
  if(a===b)continue;let l=lagContext9(pa,pb,o);
  // Positive lag and positive association only; no automatic causal ranking.
  if(!candidateRule9(l))continue;
  const ca=crisis.get(a),cb=crisis.get(b),ta=ca?.t,tb=cb?.t;
  const split=l.split?.every(x=>finite9(x)&&x>0)?'Molemmat puoliskot +':l.split?'Ei samansuuntainen':'Ei puoliskovertailua';
  const chance=E.C7.chance(pa,pb,o.from,o.to,'stress',l.best.r);
  out.push({a,b,l,ca,cb,split,chance,bBurden:tb?.n>=3?(tb.counts.jalki+tb.counts.syveni)/tb.n:null,aBurden:ta?.n>=3?(ta.counts.jalki+ta.counts.syveni)/ta.n:null});
 }
 return out.sort((a,b)=>a.a.localeCompare(b.a,'fi')||a.b.localeCompare(b.b,'fi'));
}
function synth9(rows,e,o){
 const layerRows=rows.filter(r=>E.C7.quality(r,o.layerQuality)),hypRows=rows.filter(r=>E.C8.eligible(r,o.pairQuality)),domains=[...new Set(rows.map(r=>r.domain))].sort();
 const crisis=new Map(domains.map(d=>[d,cohort9(layerRows.filter(r=>r.domain===d),e,o.h)]));
 const profiles=new Map(domains.map(d=>[d,E.C7.profile(layerRows.filter(r=>r.domain===d),o.from,o.to,'fixed')]));
 const dossiers=E.C8.HYPOTHESES.map(hyp=>{
  const a=resolve9(hypRows,hyp.a),b=resolve9(hypRows,hyp.b);
  return {hyp,a,b,ta:pairTrace9(a,e,o.h),tb:pairTrace9(b,e,o.h),shift:shift9(a,b,hyp,e,o),lag:a&&b&&a.domain!==b.domain?lagContext9(profiles.get(a.domain),profiles.get(b.domain),o):null,ca:a?crisis.get(a.domain):null,cb:b?crisis.get(b.domain):null};
 });
 const candidates=candidates9(profiles,crisis,o),chance=candidateChance9(profiles,o);
 return {layerRows:layerRows.length,pairRows:hypRows.length,domains,crisis,profiles,dossiers,candidates,chance:{...chance,atLeast:chance.counts.filter(x=>x>=candidates.length).length}};
}
if(typeof module!=='undefined')module.exports={E,resolve9,cohort9,pairTrace9,shift9,windowCounts9,synth9,candidates9,candidateRule9,candidateChance9};
