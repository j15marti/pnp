// BLC-1 finite tests; node blc_check.js
"use strict";
const assert = require("node:assert/strict");
let prefix=0, guard=0, ledger=0, entropy=0;
for(let n=1;n<=8;n++) for(let x=0;x<2**n;x++){
 const a=Array.from({length:n},(_,i)=>1+((x>>i)&1));
 const F=[0]; for(const v of a)F.push(F.at(-1)+v);
 for(let b=1;b<=n;b++){
  const m=Math.ceil(n/b), P=Array.from({length:m+1},(_,j)=>F[Math.min(n,j*b)]);
  for(let i=0;i<=n;i++){
   const j=Math.floor(i/b);
   assert.equal(P[j]+a.slice(j*b,i).reduce((s,v)=>s+v,0),F[i]);prefix++;
  }
  for(let j=0;j<=m;j++)for(const delta of [-1,1]){
   const Q=P.slice(); Q[j]+=delta;
   const ok=Q[0]===0&&Array.from({length:m},(_,l)=>Q[l+1]-Q[l]===a.slice(l*b,Math.min(n,(l+1)*b)).reduce((s,v)=>s+v,0)).every(Boolean);
   assert.equal(ok,false);prefix++;
  }
 }
}
// Local guard vs global guard; arbitrary outcomes even on invalid children.
for(let m=1;m<=6;m++)for(let G=0;G<2**m;G++)for(let S=0;S<2**m;S++){
 const full=2**m-1;
 assert.equal((G&S)===full,G===full&&S===full);
 assert.equal(((~G|S)&full)!==0,G!==full||S!==0);guard+=2;
}
// Encoding counting bound for arbitrary fixed global query masks: omitted
// one coordinate per nonfull block; block parity and unomitted bits recover it.
for(let n=4;n<=12;n++)for(let q=1;q<=Math.floor(n/4);q++){
 const m=Math.floor(n/(4*q)), L=4*q;
 for(let mask=0;mask<2**n;mask++){
  const seen=Array.from({length:n},(_,i)=>(mask>>i)&1);
  if(seen.reduce((s,v)=>s+v,0)>m*q)continue;
  const omitted=[];
  for(let j=0;j<m;j++){
   const i=seen.slice(j*L,(j+1)*L).indexOf(0);
   if(i>=0)omitted.push(j*L+i);
  }
  assert(omitted.length>=m-Math.floor(m/4));
  // reconstruct for deterministic representative of bit strings
  const x=(mask*7919+q*31)%(2**n), a=Array.from({length:n},(_,i)=>(x>>i)&1);
  const b=a.slice();for(const i of omitted)b[i]=null;
  for(const i of omitted){const j=Math.floor(i/L),start=j*L;
   const parity=a.slice(start,start+L).reduce((s,v)=>s^v,0);
   b[i]=parity^b.slice(start,start+L).reduce((s,v)=>s^(v??0),0);
  }
  assert.deepEqual(a,b);entropy++;
 }
}
// Exact integer-scaled ledger evaluation, candidate z at grid increments.
// Check closed form versus monotonic saturated fanout feasibility.
let seed=123456789;function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
for(let trial=0;trial<5000;trial++){
 const r=1+rand(6), d=Array.from({length:r},()=>rand(25)), g=Array.from({length:r},()=>rand(60)), w=rand(100), F=rand(30), R=rand(30), e=rand(30), a=rand(30);
 const z=Math.max(F,R,e,a,...d,(w+d.reduce((s,v)=>s+v,0))/(r+1),...g.map((v,i)=>(v+d.slice(i+1).reduce((s,t)=>s+t,0))/(r-i)));
 function feasible(x){const t=d.map(v=>x-v);return x>=Math.max(F,R,e,a,...d)&&w-t.reduce((s,v)=>s+v,0)<=x+1e-9&&g.every((v,i)=>v-t.slice(i+1).reduce((s,u)=>s+u,0)<=x+1e-9)}
 assert(feasible(z));assert(!feasible(z-1e-5));ledger++;
}
console.log(JSON.stringify({prefix,guard,entropy,ledger,discrepancies:0}));