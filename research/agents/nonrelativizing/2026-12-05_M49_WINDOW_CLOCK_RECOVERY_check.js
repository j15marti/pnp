// M49-WCR finite checker. Run with node. Exact integer counting; no SAT benchmarks.
"use strict";
const assert=require("node:assert/strict");
function C(n,k){if(k<0||k>n)return 0n;k=Math.min(k,n-k);let v=1n;for(let i=1;i<=k;i++)v=v*BigInt(n-k+i)/BigInt(i);return v;}
let windows=0, pooled=0, acquisition=0, controls=0;
for(let T=1;T<=8;T++){
 for(let pat=0;pat<3**T;pat++){
  let u=pat, out=[],err=[];
  for(let j=0;j<T;j++){const a=u%3;u=Math.floor(u/3);out.push(a>0?1:0);err.push(a===2?1:0);}
  for(let h=1;h<=T+1;h++){
   let K=0,E=0,product=1n,deficit=0,M=0;
   for(let j=0;j<T;j++){M+=out[j];deficit+=out[j]*Math.max(0,h-j-1);}
   for(let t=0;t<T;t++){
    let l=0,e=0;for(let j=t;j<Math.min(t+h,T);j++){l+=out[j];e+=err[j];}
    K+=l;E+=e;product*=C(l,e);
   }
   assert.equal(K,h*M-deficit);windows++;
   assert.equal(E,err.reduce((s,v,j)=>s+v*Math.min(h,j+1),0));
   assert(product<=C(K,E));pooled++;
  }
 }
 for(let mask=0;mask<2**T;mask++){
  const a=Array.from({length:T},(_,j)=>((mask>>j)&1)*(j+1));
  for(let h=1;h<=T+1;h++){
   let total=0;for(let t=0;t<T;t++)total+=a.slice(t,t+h).reduce((s,x)=>s+x,0);
   assert.equal(total,a.reduce((s,x,j)=>s+x*Math.min(h,j+1),0));
   assert(total<=h*a.reduce((s,x)=>s+x,0));acquisition++;
  }
 }
}
// A delayed external stream saturates weighted acquisition while unweighted I is M.
for(let M=2;M<=128;M++){
 let h=M,T=2*M;
 let K=0,I=0,weighted=0;
 for(let t=0;t<T;t++){
  const l=Math.max(0,Math.min(t+h,T)-Math.max(t,M));
  K+=l;weighted+=l;
 }
 I=M;
 assert.equal(K,h*M);assert.equal(weighted,h*I);controls++;
}
// Union-bound counting on all intervals, lambda=2m+4.
for(let m=1;m<=10;m++){let M=2**m,lambda=2*m+4;assert(M*(M+1)/2*2**(-lambda)<1/16);controls++;}
console.log(JSON.stringify({windows,pooled,acquisition,controls,failures:0}));
