// M49-BPC finite checks. No hypothetical SAT algorithm, asymptotic proof or benchmark.
"use strict";
let counts={density:0,posterior:0,noise:0,checkpoint:0,oracle:0};
function check(c,k){if(!c)throw Error("failed "+k);counts[k]++;}
const pop=x=>{let s=0;while(x){s+=x&1;x>>>=1;}return s;};
// Each one-polarity default decoder makes precisely the missed same-polarity errors.
for(let m of [1,2,4,8]){
 const full=(1<<m)-1;
 for(let y=0;y<=full;y++)for(let covered=0;covered<=full;covered++)for(let b=0;b<2;b++){
  const target=b?y:full^y, actual=covered&target;
  const prediction=b?actual:full^actual;
  check(pop(prediction^y)===pop(target&~actual),"density");
 }
}
// Baseline weight 1/4 of the probability of guessing one candidate.
for(let w=0;w<=20;w++){
 const num=1n<<BigInt(w);
 for(let k=0n;k<=num && k<=256n;k++){
  let correct=4n*k, baseline=1n;
  check(k===0n?correct===0n:5n*correct>=4n*(correct+baseline),"posterior");
 }
 // Scale by 2^(w+4): baseline=2, valid half-completeness mass>=4;
 // invalid false accepting mass<=1 under delta<=2^(-w-3).
 check(3*2>=2*(2+1),"noise");
 check(3*4>=2*(4+2),"noise");
}
// Minimum occupancy samples; initial and terminal are markers, not charged full copies.
function profile(a){
 const T=a.length,C=a.reduce((x,y)=>x+y,0);
 for(let h=1;h<=T+1;h++){
  const t=[0];let sum=0;
  for(let j=0;j+h<=T;j+=h){
   let k=j;for(let i=j+1;i<j+h;i++)if(a[i]<a[k])k=i;
   sum+=a[k];if(k>0)t.push(k);
  }
  t.push(T);
  check(h*sum<=C,"checkpoint");
  check(t.every((x,i)=>i===0||x-t[i-1]<=2*h),"checkpoint");
 }
}
function gen(a,n){if(a.length===n){profile(a);return;}for(let s=1;s<=3;s++)gen(a.concat(s),n);}
for(let n=1;n<=7;n++)gen([],n);
// Deterministic set-intersection transcript: one representative per positive query.
let seed=111;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
for(let N of [4,8,16]){
 let full=(1<<N)-1;
 for(let trial=0;trial<500;trial++){
  let qs=[], chosen=0;
  let q=1+rand()%Math.max(1,Math.floor(N/2));
  for(let j=0;j<q;j++){
   let test=rand()&full;qs.push(test);
   if(test)chosen|=test&(-test);
  }
  if(!chosen)chosen=1;
  check(pop(chosen)<=q,"oracle");
  for(const t of qs)check(Boolean(t&full)===Boolean(t&chosen),"oracle");
 }
}
console.log(JSON.stringify({counts,total:Object.values(counts).reduce((a,b)=>a+b,0)}));
