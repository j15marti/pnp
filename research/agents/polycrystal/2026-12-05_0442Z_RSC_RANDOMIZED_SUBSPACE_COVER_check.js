// RSC-1/2 finite semantic controls (Node.js, no external deps).
const assert = require('assert');
let sets=0, rounds=0, dense=0, sparse=0, boundary=0;
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
for(let r=1;r<=4;r++){
 const U=1<<r, full=(1<<U)-1, d=Math.ceil(Math.log2(r+1)), m=1<<d;
 const shift=(A,s)=>{let b=0;for(let x=0;x<U;x++)if(A&(1<<x))b|=1<<(x^s);return b};
 const spans=new Set();
 function gen(H,j){if(j===d){spans.add(H);return;}for(let s=0;s<U;s++)gen(H|shift(H,s),j+1)}
 gen(1,0);
 for(let A=0;A<=full;A++){
  sets++;let B=full^A,H=1;
  for(let j=0;j<d;j++){
   let best=B, v=0;
   for(let s=0;s<U;s++){const C=B&shift(B,s);if(pop(C)<pop(best)){best=C;v=s}}
   assert(pop(best)*U<=pop(B)**2);
   B=best;H|=shift(H,v);rounds++;
  }
  let covered=0;for(let h=0;h<U;h++)if(H&(1<<h))covered|=shift(A,h);
  assert(B===(full^covered));
  if(pop(A)>=U/2){assert(B===0);dense++}
  if(pop(A)*m<U){
   for(const K of spans){
    let c=0;for(let h=0;h<U;h++)if(K&(1<<h))c|=shift(A,h);
    assert(c!==full);sparse++;
   }
  }
 }
 // Density equality can cover: A is coordinate subspace, H is complement.
 const a=Array.from({length:U/m},(_,i)=>i).reduce((v,i)=>v|(1<<i),0);
 let c=0;for(let j=0;j<m;j++)c|=shift(a,j*(U/m));
 assert(c===full);boundary++;
}
let adaptive=0;
for(let r=1;r<=12;r++){
 const U=1<<r;
 // For each fixed certificate c, V(c,z)=[c=z], accepts one seed.
 // Adaptive choice c=z accepts every seed. Check all diagonal positions.
 let fixed=0, revealed=0;
 for(let z=0;z<U;z++){fixed+=Number(z===0);revealed+=Number(z===z)}
 assert(fixed===1&&revealed===U);adaptive+=U;
}
console.log(JSON.stringify({sets,rounds,dense,sparse,boundary,adaptive,discrepancies:0}));