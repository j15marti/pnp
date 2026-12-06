// ATC-M49-LAF finite checks, deterministic seed. Node.js
"use strict";
let seed=20261205;
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
let checks=0;
function ck(x,msg){checks++;if(!x)throw Error(msg);}
function par(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function subs(m){let cur=[{v:[0],b:[]}],all=[cur];for(let k=1;k<=m;k++){let next=new Map();for(const s of cur)for(let a=1;a<(1<<m);a++)if(!s.v.includes(a)){let v=s.v.concat(s.v.map(x=>x^a)).sort((a,b)=>a-b);let key=v.join(",");if(!next.has(key))next.set(key,{v,b:s.b.concat(a)});}cur=[...next.values()];all.push(cur);}return all;}
function images(m,b){return Array.from({length:1<<m},(_,x)=>b.reduce((y,a,i)=>y|(par(a&x)<<i),0));}
let fiberCases=0,partitionCases=0;
for(let m=1;m<=4;m++){
 let N=1<<m,groups=subs(m);
 for(let k=1;k<=m;k++){
  let maps=groups[k].map(s=>images(m,s.b)), K=1<<k, c=(N/K-1)/(N-1);
  for(let mask=1;mask<(1<<N);mask++){
   let F=[];for(let x=0;x<N;x++)if(mask&(1<<x))F.push(x);
   let M=F.length,coll=0,maxIm=0,top=Array(k).fill(0);
   for(const map of maps){let cnt=Array(K).fill(0);for(const x of F)cnt[map[x]]++;coll+=cnt.reduce((a,b)=>a+b*b,0)/(M*M);maxIm=Math.max(maxIm,cnt.filter(Boolean).length);cnt.sort((a,b)=>b-a);let acc=0;for(let i=0;i<K;i++){acc+=cnt[i];if((i&(i+1))===0 && i<K-1)top[Math.log2(i+1)]+=acc/M;}}
   coll/=maps.length;ck(Math.abs(coll-(1/M+(1-1/M)*c))<1e-9,"collision");
   for(let r=0;r<k;r++){let t=1<<r;if(maxIm<=t)ck(M<2*t,"fiber threshold");let bound=t/K+Math.sqrt(t*(1-t/K)*(1-1/K)/M);ck(top[r]/maps.length<=bound+1e-9,"average list bound");}
   fiberCases++;
  }
  for(let trial=0;trial<60;trial++){
   let L=1+Math.floor(rng()*N),cells=Array.from({length:L},()=>[]);for(let x=0;x<N;x++)cells[Math.floor(rng()*L)].push(x);
   cells=cells.filter(c=>c.length);
   for(let r=0;r<k;r++){let t=1<<r,success=0;for(const map of maps)for(const F of cells){let cnt=Array(K).fill(0);for(const x of F)cnt[map[x]]++;cnt.sort((a,b)=>b-a);success+=cnt.slice(0,t).reduce((a,b)=>a+b,0);}success/=maps.length*N;
   ck(success<=t/K+Math.sqrt(t*(1-t/K)*(1-1/K)*cells.length/N)+1e-9,"partition bound");partitionCases++;}
  }
 }
}
let example=null;
for(let trial=0;trial<100000&&!example;trial++){let F=[0];while(F.length<9){let x=Math.floor(rng()*32);if(!F.includes(x))F.push(x);}let d=new Set();for(let x of F)for(let y of F)d.add(x^y);if(d.size===32)example=F.sort((a,b)=>a-b);}
if(example){for(let s of subs(5)[4]){let map=images(5,s.b);ck(new Set(example.map(x=>map[x])).size<=8,"difference cover");}}
console.log(JSON.stringify({fiberCases,partitionCases,checks,example}));
