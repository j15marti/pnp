// RKB-1 semantic checker. Run: node <this file>.
"use strict";
const assert = (x,m)=>{if(!x)throw Error(m)};
let seed=20261204, rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
function basis(rows,w){
  const piv=new Map(), idx=[];
  rows.forEach((r,j)=>{let v=r;for(let b=(1<<w)-1;b>=0;b--)if((v>>>b)&1){if(piv.has(b))v^=piv.get(b);else{piv.set(b,v);idx.push(j);break}}});
  return idx;
}
let cases=0,checks=0,unsat=0,maxrank=0, bankCases=0, hidden=0;
for(let w=1;w<=4;w++){
  const A=1<<w, full=(1<<A)-1;
  const af=(c,k)=>{let z=0;for(let d=0;d<A;d++){let p=c;for(let j=0;j<w;j++)if((k>>j)&1)p^=(d>>j)&1;z|=p<<d}return z};
  const aff=[];for(let c=0;c<2;c++)for(let k=0;k<A;k++)aff.push(af(c,k));
  for(let iter=0;iter<1500;iter++){
    const width=1+rng(3),m=1+rng(40),rows=[];
    for(let j=0;j<m;j++){let v=full;for(let k=0;k<width;k++)v&=aff[rng(aff.length)];rows.push(v)}
    const ids=basis(rows,w); let R=0;for(let mask=0;mask<A;mask++){let n=0;for(let u=mask;u;u>>>=1)n+=u&1;if(n<=width)R++}
    assert(ids.length<=R,"rank");
    maxrank=Math.max(maxrank,ids.length);
    for(let d=0;d<A;d++){assert(rows.some(v=>v&(1<<d))===ids.some(j=>rows[j]&(1<<d)),"root equality");checks++}
    if(rows.reduce((u,v)=>u|v,0)===full)unsat++;
    cases++;
  }
}
// Exhaustive families of masks on two program bits; each key stores witness or basis.
for(let f=0;f<256;f++)for(let g=0;g<256;g++){
  const rows=[f&15,f>>4], other=[g&15,g>>4], solve=r=>r.reduce((u,v)=>u|v,0)!==15;
  function cert(r){if(solve(r)){for(let d=0;d<4;d++)if(!r.some(v=>v&(1<<d)))return {yes:true,d}}return {yes:false,ids:basis(r,2)}}
  function valid(r,c){return c.yes?!r.some(v=>v&(1<<c.d)):Array.from({length:4},(_,d)=>c.ids.some(j=>r[j]&(1<<d))).every(Boolean)}
  const a=cert(rows),b=cert(other);
  assert(valid(rows,a)&&valid(other,b),"separate keys");bankCases++;
  if(!valid(other,a)&&solve(rows)===solve(other))hidden++;
}
// One-hot witness template: each clause falsified at exactly one program; all required.
for(let w=1;w<=4;w++){const A=1<<w, rows=Array.from({length:A},(_,d)=>1<<d);assert(basis(rows,w).length===A,"one-hot rank");for(let i=0;i<A;i++)assert(rows.filter((_,j)=>i!==j).reduce((u,v)=>u|v,0)!==(1<<A)-1,"one-hot minimal")}
console.log(JSON.stringify({cases,checks,unsat,maxrank,bankCases,sameAnswerButIncompatibleCertificate:hidden,discrepancies:0}));