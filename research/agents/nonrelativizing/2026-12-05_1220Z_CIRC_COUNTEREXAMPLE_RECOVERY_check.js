// CIRC-CER: exhaustive small binary-projected polynomial games. Node >=18.
"use strict";
const assert = require("node:assert/strict");
function run() {
 const totals={games:0,targets:0,dualChecks:0,subsetComparisons:0,recoverySteps:0,rankChecks:0};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 for(const [m,mod,maxK] of [[2,7,3],[3,11,4]]) {
  const M=1<<m, all=1<<M;
  const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&M)a^=mod}return c};
  const inv=a=>{assert(a);for(let b=1;b<M;b++)if(mul(a,b)===1)return b;throw Error("not invertible")};
  const ev=(p,x)=>{let v=0;for(let j=p.length-1;j>=0;j--)v=mul(v,x)^p[j];return v};
  const word=p=>{let v=0;for(let x=0;x<M;x++)v|=(ev(p,x)&1)<<x;return v};
  const masks=Array.from({length:all},(_,i)=>i).sort((a,b)=>pop(a)-pop(b)||a-b);
  for(let k=1;k<=maxK;k++){
   totals.games++;
   const gens=[];
   for(let j=0;j<k;j++)for(let b=0;b<m;b++){const p=Array(k).fill(0);p[j]=1<<b;gens.push(word(p))}
   let C=new Set([0]);for(const g of gens)C=new Set([...C,...[...C].map(c=>c^g)]);
   const cs=[...C],dual=masks.filter(h=>gens.every(g=>(pop(h&g)&1)===0));
   // For each k-subset, projection surjective.
   for(const S of masks.filter(s=>pop(s)<=k)){assert.equal(new Set(cs.map(c=>c&S)).size,1<<pop(S));totals.rankChecks++}
   for(let y=0;y<all;y++){
    if(C.has(y))continue;
    totals.targets++;
    const h=dual.find(h=>pop(h&y)&1);assert(h!==undefined);
    assert(pop(h)>=k+1);assert(pop(h)<=Math.log2(C.size)+1);totals.dualChecks++;
    const S=masks.find(S=>cs.every(c=>((c^y)&S)!==0));assert.equal(pop(S),pop(h));totals.subsetComparisons++;
    // Every codeword must admit a mismatch in the minimum dual support.
    for(const c of cs){assert((c^y)&h);totals.dualChecks++}
    // Run both endpoint counterexample choices; interpolation must recover k+1 fresh bits.
    for(const last of [false,true]){
     let P=[0],L=[1],seen=0;
     for(let t=0;t<=k;t++){
      const diff=word(P)^y;assert(diff);assert.equal(diff&seen,0);
      let x=last?31-Math.clz32(diff):31-Math.clz32(diff&-diff);
      const v=1^(ev(P,x)&1);assert.equal(v,(y>>x)&1);seen|=1<<x;
      totals.recoverySteps++;
      if(t===k)break;
      const c=mul(v^ev(P,x),inv(ev(L,x)));
      while(P.length<L.length)P.push(0);
      for(let j=0;j<L.length;j++)P[j]^=mul(c,L[j]);
      const next=Array(L.length+1).fill(0);
      for(let j=0;j<L.length;j++){next[j]^=mul(x,L[j]);next[j+1]^=L[j]}
      L=next;
      assert.equal((word(P)^y)&seen,0);
      assert(P.length<=k);
     }
     assert.equal(pop(seen),k+1);
    }
   }
  }
 }
 console.log(JSON.stringify(totals));
 return totals;
}
if(typeof module!=="undefined")module.exports=run;
if(typeof require!=="undefined"&&require.main===module)run();
