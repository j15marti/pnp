'use strict';
function run(){
 const assert=(b)=>{if(!b)throw Error("assertion failed")};
 function rank(rows){const B=[];for(let x of rows){for(const y of B)x=Math.min(x,x^y);if(x){B.push(x);B.sort((a,b)=>b-a)}}return B.length}
 function subsets(n){return Array.from({length:1<<n},(_,x)=>Array.from({length:n},(_,i)=>i).filter(i=>x>>i&1))}
 function hasMinor(A,t,n){for(const R of subsets(n))if(R.length===t)for(const C of subsets(n))if(C.length===t){const M=R.map(i=>C.reduce((x,j,k)=>x|((A[i]>>j&1)<<k),0));if(rank(M)===t)return true}return false}
 let balances=0,thresholds=0,unitRows=0,probeSets=0;
 for(let code=0;code<512;code++){
  const A=[code&7,code>>3&7,code>>6&7],r=rank(A);
  for(let L=r;L<=4;L++){
   const E=[];
   for(let q=1;q<=L;q++){
    // Simulate the truth of the rank-upper-bound NP certificate predicate.
    // This is not a construction of an efficient verifier for its complement.
    const upper=!hasMinor(A,L-q+1,3);
    assert(upper===(r<=L-q));thresholds++;
    if(upper){E.push(1<<(q-1));unitRows++}
   }
   assert(rank(E)+r===L);balances++;
  }
 }
 for(let w=1;w<=4;w++){
  const n=1<<w;
  for(let seen=0;seen<(1<<n)-1;seen++){
   let j=0;while(seen>>j&1)j++;
   const zero=0, singleton=1<<j;
   assert((zero&seen)===(singleton&seen));assert(zero!==singleton);probeSets++;
  }
 }
 return {balances,thresholds,unitRows,probeSets}
}
console.log(JSON.stringify(run(),null,2));
