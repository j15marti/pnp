// M49-ABC finite controls, not asymptotic verification.
"use strict";
let checks=0;
function ok(v){if(!v)throw Error("assertion "+checks);checks++}
let seed=17381;
function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function cover(n,k,tr){
 const q=Math.floor(n/(16*k)),B=Math.ceil(k*n/q),h=Math.floor(n/(8*B));
 if(!h)return;
 const supp=Array.from({length:2*n},()=>0n),count=new Uint32Array(2*n),bad=new Set();
 for(let t=0;t<tr.length;t++){let a=tr[t];supp[a]|=1n<<BigInt(Math.floor(t/q));count[a]++;if(t%q<h)bad.add(a)}
 let X=[],Y=[];for(let a=0;a<2*n;a++)if(!bad.has(a)&&count[a]<=4*k)(a<n?X:Y).push(a);
 ok(X.length>=5*n/8);ok(Y.length>=5*n/8);
 let pairs=0,expected=0;
 for(let a of X){let z=0;for(let b of Y)if(!(supp[a]&supp[b])){z++;let v=supp[a]|supp[b],d=0;while(v){v&=v-1n;d++}expected+=2**(-d)}ok(z>=3*n/8);pairs+=z}
 ok(pairs>=n*n/8);ok(expected+1e-7>=n*n/(8*2**(8*k)));
 // Actual color assignment and compatibility, without assuming every sample is good.
 let best=0;
 for(let t=0;t<32;t++){let mask=0n;for(let j=0;j<B;j++)if(rng(2))mask|=1n<<BigInt(j);let A=X.filter(a=>(supp[a]&~mask)===0n),C=Y.filter(a=>(supp[a]&mask)===0n);best=Math.max(best,Math.min(A.length,C.length));for(let a of A)ok(!bad.has(a)&&(supp[a]&~mask)===0n);for(let b of C)ok(!bad.has(b)&&(supp[b]&mask)===0n)}
 // No stochastic success claim; color expectation supplies existence.
}
for(let k=1;k<=4;k++)for(let t=0;t<6;t++){let n=256*k*k,len=t===0?0:Math.floor(k*n*(t===1?1:.8));let tr=Array.from({length:len},(_,i)=>t===1?i%(2*n):t===2?0:rng(2*n));cover(n,k,tr)}
// Multiset fingerprints: distinct count vectors give distinct formal polynomials.
const polys=new Map();
function poly(tr){let p=[1n];for(let a of tr){let z=Array(p.length+1).fill(0n);for(let i=0;i<p.length;i++){z[i]-=BigInt(a)*p[i];z[i+1]+=p[i]}p=z}return p.join(",")}
for(let l=0;l<=5;l++)for(let t=0;t<4**l;t++){let x=t,tr=[];for(let i=0;i<l;i++){tr.push(1+x%4);x=Math.floor(x/4)}let key=poly(tr),v=tr.slice().sort().join(",");if(polys.has(key))ok(polys.get(key)===v);else{polys.set(key,v);ok(true)}}
console.log(JSON.stringify({checks,failures:0}));