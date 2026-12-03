// SBP-1 finite checker; node sbp_check.js
"use strict";
const assert = require("node:assert/strict");
function mul(a,b,s,mod){
 let z=0;
 while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&(1<<s))a^=mod;}
 return z;
}
function table(a,b,s,mod,M){
 let out=0,p=1;
 for(let i=0;i<M;i++){out|=(mul(a,p,s,mod)&1)<<i;p=mul(p,b,s,mod);}
 return out;
}
function pop(x){let n=0;while(x){x&=x-1;n++;}return n;}
let parityChecks=0,patternChecks=0,momentChecks=0,seedCount=0;
for(const [s,mod,M] of [[3,11,4],[4,19,8],[5,37,8]]){
 const Q=1<<s, total=Q*Q, freq=Array(1<<M).fill(0);
 for(let a=0;a<Q;a++)for(let b=0;b<Q;b++){freq[table(a,b,s,mod,M)]++;seedCount++;}
 for(let mask=1;mask<(1<<M);mask++){
  let sum=0;
  for(let f=0;f<freq.length;f++)sum+=freq[f]*(pop(mask&f)%2?-1:1);
  assert(Math.abs(sum)<=(M-1)*Q);parityChecks++;
  const r=pop(mask), K=2**r;
  for(let p=mask;;p=(p-1)&mask){
   let count=0;for(let f=0;f<freq.length;f++)if((f&mask)===p)count+=freq[f];
   assert(Math.abs(count*K-total)<= (M-1)*Q*K);patternChecks++;
   if(!p)break;
  }
  for(const k of [2,4,6]){
   let uniform=0,actual=0;
   for(let f=0;f<freq.length;f++){
    const power=(r-2*pop(f&mask))**k;
    uniform+=power;actual+=freq[f]*power;
   }
   assert(Math.abs(actual*freq.length-uniform*total)<= (M-1)*Q*freq.length*r**k);
   let pair=1;for(let j=1;j<k;j+=2)pair*=j;
   assert(uniform<=freq.length*pair*r**(k/2));momentChecks++;
  }
 }
}
console.log(JSON.stringify({seedCount,parityChecks,patternChecks,momentChecks,discrepancies:0}));
