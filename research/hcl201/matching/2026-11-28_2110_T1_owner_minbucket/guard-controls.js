
function restrict(F,p){let a=new Map(p);return pack(F.map(f=>{let s=f.s.filter(v=>!a.has(v));return {s,o:f.o,m:mask(s.length,w=>bit(f.m,f.s.reduce((r,v,j)=>r+((a.has(v)?a.get(v):w>>s.indexOf(v)&1)<<j),0)))}}))}
function guardSearch(F,k,cap){
 let V=sort(F.flatMap(f=>f.s)),scores=V.map(v=>[v,F.filter(f=>f.s.includes(v)).length]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]),nodes=0,total=0,checks=0,scans=0,maxPeak=0,leafs=[],open=[];
 function go(p,depth){if(total>=cap){open.push(p);return false}let f=restrict(F,p),r=mb(f,k);total+=r.work;scans+=r.scans;maxPeak=Math.max(maxPeak,r.peak);nodes++;let v=verifyMB(r);checks+=v.evals;if(r.lb>0){leafs.push({p,r});return true}if(depth===4){open.push(p);return false}let x=scores.find(([x])=>!p.some(([y])=>y===x))[0];let a=go([...p,[x,0]],depth+1),b=go([...p,[x,1]],depth+1);return a&&b}
 let ok=go([],0);return {status:ok?"UNSAT":"UNKNOWN",nodes,total,checks,scans,maxPeak,leafs,open,order:scores.slice(0,4)};
}
function tests(R){let result=[];for(let q of R){let c=q.cases.find(c=>c.kind==="native"),F=c.residual.map(([s,m,o])=>({s,m:BigInt("0x"+m),o}));let r=guardSearch(F,9,15000000);result.push({name:q.name,original:c.original,chartHash:sha(J(c.residual)),...r})}
 let controls=[];for(let n of [5,9,17,33,65,129])for(let sat of [false,true]){let F=Array.from({length:n},(_,i)=>{let a=i,b=(i+1)%n,s=sort([a,b]),neq=!(sat&&i===n-1);return {s,o:[i],m:mask(2,w=>Boolean((w&1)^((w>>1)&1))===neq)}});let r=mb(F,3),v=verifyMB(r);if(r.lb!==Number(!sat))throw Error("cycle");controls.push({n,sat,lb:r.lb,work:r.work,scans:r.scans,check:v,source:serial(F),proof:r})}return {result,controls}}

// Load pinned check.js and runner.js then call tests(JSON.parse(rootsJson)).
