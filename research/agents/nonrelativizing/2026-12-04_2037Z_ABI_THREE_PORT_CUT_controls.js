"use strict";
function test(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 let seed=83721;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 let tests=0,sat=0,ext=0;
 for(let z=0;z<1000;z++){
  const n=1+rnd(9),m=1+rnd(7),C=Array.from({length:m},()=>[]),occ=Array.from({length:n},()=>[]);
  for(let i=0;i<n;i++){let a=rnd(m),b=rnd(m);occ[i].push([a,rnd(2)]);if(a!==b&&rnd(2))occ[i].push([b,rnd(2)]);for(let [c,s] of occ[i])C[c].push([i,s])}
  let yes=false;for(let u=0;u<(1<<n);u++)if(C.every(c=>c.reduce((r,[i,s])=>r+(((u>>i)&1)^s),0)===1)){yes=true;break}
  let mandatory=(1<<m)-1,k=m,edges=[];
  for(let O of occ){let [a,s]=O[0];if(O.length===1)edges.push([a,k++]);else{let [b,t]=O[1];if(s===t)edges.push([a,b]);else{mandatory|=1<<k;edges.push([a,k],[b,k]);k++}}}
  const memo=new Map();function match(mask){let missing=mandatory&~mask;if(!missing)return true;if(memo.has(mask))return memo.get(mask);let bit=missing&-missing;for(let [a,b] of edges){let e=(1<<a)|(1<<b);if((e&bit)&&!(e&mask)&&match(mask|e)){memo.set(mask,true);return true}}memo.set(mask,false);return false}
  assert(yes===match(0),"matching");tests++;sat+=yes;
 }
 for(let n=1;n<=10;n++)for(let s=0;s<(1<<n);s++){
  const val=a=>a.reduce((r,x,j)=>r*((s>>j&1)?x:(1-x+3)%3)%3,1);
  assert(val(Array(n).fill(2))!==0,"zero test");
  for(let j=0;j<n;j++){let a=Array(n).fill(2);a[j]=0;assert((val(a)===0)===!!(s>>j&1),"recovery");ext++}
 }
 return {matchingTests:tests,sat,extensionCoordinateTests:ext,discrepancies:0};
}
console.log(test());
