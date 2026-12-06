// M49-LFO finite controls; not an implementation of infinite oracle diagonalization.
"use strict";
let checks=0;
const ok=(x)=>{if(!x)throw Error("assertion "+checks);checks++};
const pc=x=>{let z=0;while(x){z+=x&1;x>>>=1}return z};
const choose=(n,k)=>{let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return Math.round(z)};
for(let d=1;d<=8;d++){
 const D=1<<d;
 for(let a=0;a<D;a++){
  let hist=Array(d+1).fill(0);
  for(let x=0;x<D;x++){hist[d-pc(a^x)]++;ok((d-pc(a^x))+pc(a^x)===d)}
  for(let k=0;k<=d;k++)ok(hist[k]===choose(d,k));
 }
}
// Weighted prediction probabilities (integer quarters) and exact tails.
let seed=173;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
for(let k=0;k<128;k++){
 let d=8, probs=Array.from({length:d},()=>rnd()%5), total=0,tail=0;
 for(let x=0;x<(1<<d);x++){
  let s=0;for(let j=0;j<d;j++)s+=((x>>j)&1)?probs[j]:4-probs[j];
  let sc=0;for(let j=0;j<d;j++)sc+=((~x>>j)&1)?probs[j]:4-probs[j];
  ok(s+sc===4*d);total+=s;if(s>=3*d)tail++;
 }
 ok(total===2*d*(1<<d));
 ok(tail/(1<<d)<=Math.exp(-2*d*.25*.25)+1e-12);
}
// Toy length-local completion and canonical multilinear extension over F5.
function toy(A,cap){
 let layers=[ [0] ];
 for(let l=1;l<=cap;l++){
  let q=[];for(let i=0;i<(1<<l);i++){
   if(i<(1<<(l-1)))q.push(A[l-1][i]);
   else q.push(layers[l-1][i%(1<<(l-1))]^layers[0][0]);
  }layers.push(q);
 }return layers;
}
function mle(y,z){
 let s=0;for(let x=0;x<y.length;x++){let t=y[x];for(let j=0;j<z.length;j++)t=t*(((x>>j)&1)?z[j]:1-z[j])%5;s=(s+t)%5}return (s+5)%5;
}
for(let n=1;n<=3;n++){
 const A=Array.from({length:n+1},(_,l)=>Array.from({length:1<<l},()=>rnd()&1));
 const base=toy(A,n);
 for(let v=0;v<(1<<(1<<n));v++){
  const B=A.map(x=>x.slice());B[n]=B[n].map((_,i)=>(v>>i)&1);
  const test=toy(B,n);
  ok(JSON.stringify(base)===JSON.stringify(test));
  for(let t=0;t<10;t++){let z=Array.from({length:n},()=>rnd()%5);ok(mle(base[n],z)===mle(test[n],z))}
 }
}
for(let n=12;n<=512;n++){
 const D=2**n,r=Math.floor(D/(n*n)),d=D-Math.ceil(3*Math.log2(n+2))-2;
 const logApprox=Math.log(n)+(r+1)*Math.LN2-2*D/(n*n);
 ok(logApprox<Math.log(.5));
 ok(Math.log(n)+(1-Math.ceil(3*Math.log2(n+2))-2)*Math.LN2<Math.log(.5));
}
// Exact truncation: actual success can exceed fair-abort success by at most rho/2.
for(let den=1;den<=16;den++)for(let l=0;l<=den;l++)for(let a=0;a<=den-l;a++)for(let b=0;b<=l;b++){
 const real=(a+b)/den,trunc=(a+l/2)/den;ok(real<=trunc+l/(2*den)+1e-12);
}
console.log(JSON.stringify({checks,failures:0}));
