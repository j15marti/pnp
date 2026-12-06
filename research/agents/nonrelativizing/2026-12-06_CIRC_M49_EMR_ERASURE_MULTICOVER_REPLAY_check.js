// CIRC-M49-EMR finite semantic controls, Node.js
"use strict";
const assert=require("node:assert/strict");
const pc=x=>{let r=0;for(;x;x&=x-1)r++;return r};
const vals=N=>Array.from({length:N},(_,i)=>i);
let cert=0,range=0,lower=0,local=0,fast=0,shell=0,rep=0;
for(const d of [1,2,3]){
 const N=1<<d, xs=vals(N);
 for(let cf=1;cf<(1<<N);cf++){
  const C=xs.filter(x=>cf>>x&1);
  let k=0;
  for(let j=1;j<=d;j++){
   let ok=xs.filter(S=>pc(S)===j).every(S=>xs.every(y=>C.some(a=>((a^y)&S)===0)));
   if(!ok)break;k=j;
  }
  for(const y of xs)for(let r=0;r<d;r++){
   const neg=C.every(a=>pc(a^y)>r);
   let min=d+1;
   for(const S of xs){
    const multi=C.every(a=>pc((a^y)&S)>r);
    const cert0=xs.every(x=>((x^y)&S)!==0||C.every(a=>pc(a^x)>r));
    assert.equal(multi,cert0);cert++;
    const cover=C.every(a=>xs.filter(E=>pc(E)<=r).every(E=>Boolean((a^y)&S&~E)));
    assert.equal(multi,cover);range++;
    if(multi)min=Math.min(min,pc(S));
   }
   if(neg){assert(min>=r+k+1);lower++}
  }
 }
 // all translation sets A containing zero, all nonempty fibers
 for(let af=1;af<(1<<N);af+=2){
  const A=xs.filter(a=>af>>a&1);
  for(let ff=1;ff<(1<<N);ff++){
   const F=xs.filter(y=>ff>>y&1);
   const best=F.map(y=>{
    let v=d;
    for(const S of xs)if(F.every(x=>((x^y)&S)!==0||Boolean(af>>(x^y)&1))){
      v=Math.min(v,pc(S));
      const y0=F.find(x=>((x^y)&S)===0);
      assert(A.includes(y^y0));rep++;
    }
    return v;
   });
   for(let t=0;t<=d;t++){
    const count=best.filter(v=>v<=t).length;
    const V=xs.filter(S=>pc(S)<=t).length;
    assert(count<=A.length*V);fast++;
   }
   for(const y of F)for(const z of F){
    assert.equal(Boolean(af>>(y^z)&1),Boolean(af>>(z^y)&1));local++;
   }
  }
 }
 // exact weight certificate around all centers and targets
 for(const a of xs)for(const y of xs)for(const z of xs){
  const t=pc(y^a), S=z^a;
  if(pc(S)===t&&((y^z)&S)===0)assert.equal(y,z);
  shell++;
 }
}
console.log(JSON.stringify({cert,range,lower,local,fast,shell,rep}));
