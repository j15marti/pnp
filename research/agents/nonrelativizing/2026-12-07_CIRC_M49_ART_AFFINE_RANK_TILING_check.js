// CIRC-M49-ART finite algebraic controls; node ART_check.js
"use strict";
const assert=require("node:assert/strict");
let checks=0;
const ck=(x)=>{assert(x);checks++};
const pop=x=>{let s=0;while(x){x&=x-1;s++}return s};
function span(rows){let s=new Set([0]);for(const x of rows)for(const y of [...s])s.add(x^y);return s}
const rank=rows=>Math.log2(span(rows).size);
const dot=(x,y)=>pop(x&y)&1;
let seed=42;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
for(let n=2;n<=5;n++){
 const lim=1<<n;
 const spaces=new Map();
 for(let z=0;z<256;z++){let S=span(Array.from({length:1+rnd(n)},()=>rnd(lim)));spaces.set([...S].sort((a,b)=>a-b).join(","),S)}
 for(const D of spaces.values()){
  if(D.size===1)continue;
  const r=Math.log2(D.size),d=Math.min(...[...D].filter(x=>x).map(pop));
  for(const E of spaces.values()){
   if(![...D].every(x=>E.has(x)))continue;
   const t=Math.log2(E.size)-r;
   for(let J=0;J<lim;J++){
    const small=[...E].filter(x=>(x&J)===x);
    const dualSmall=[...D].filter(x=>(x&J)===x);
    ck(Math.log2(small.length)<=t+Math.log2(dualSmall.length));
    if(pop(J)<d)ck(Math.log2(small.length)<=t);
    for(let a=0;a<3;a++){
     const L=span([rnd(lim),rnd(lim)]);
     const V=span([...L,...Array.from({length:n},(_,i)=>J&(1<<i))]);
     const rows=[...E].filter(x=>V.has(x));
     ck(rank(rows)<=Math.log2(L.size)+Math.log2(small.length));
    }
   }
   const K=Array.from({length:lim},(_,i)=>i).filter(y=>[...D].every(x=>!dot(x,y)));
   for(let a=0;a<Math.min(K.length,4);a++){
    let y=K[a],fiber=K.filter(v=>[...E].every(x=>dot(x,v)===dot(x,y)));
    ck(fiber.length===K.length/2**t);
    for(let z=0;z<8;z++){
     let u=rnd(lim),v=rnd(lim);
     let pairs=new Set(fiber.map(x=>dot(u,x)+2*dot(v,x)));
     ck([1,2,4].includes(pairs.size));
     if(pairs.size<=2){
      // AND is affine on any point or line in F2^2.
      ck(Array.from({length:8},(_,j)=>j).some(j=>[...pairs].every(x=>(((j&1)^dot(j>>1,x)))===((x&1)&(x>>1)))));
     }else{
      ck(fiber.filter(x=>dot(u,x)===dot(u,y)).length*2===fiber.length);
     }
    }
   }
  }
 }
}
// Explicit row-at-a-time scan: code check using one parity register.
// Every accepting path tests only dual forms, so t=0.
for(let n=3;n<=9;n++){
 for(let z=0;z<100;z++){
  let D=span(Array.from({length:1+rnd(n)},()=>rnd(1<<n)));
  if(D.size===1)continue;
  let basis=[],cur=span([]);
  for(const a of D)if(!cur.has(a)){basis.push(a);cur=span(basis)}
  const r=basis.length,d=Math.min(...[...D].filter(x=>x).map(pop));
  const Q=basis.reduce((s,x)=>s+pop(x),0),q=d-1;
  ck(Q-1>=q*r);
  for(let o=0;o<q;o++){
   let cuts=Array.from({length:Q-1},(_,i)=>i+1).filter(j=>j%q===o);
   // At most one independent dual test in each tile, except initial tile
   // cannot finish a full dual word with fewer than d probes.
   ck(cuts.length>=r);
  }
 }
}
// All integer tile offsets use each actual inter-probe cut once.
for(let Q=1;Q<=80;Q++)for(let q=1;q<=30;q++){
 let a=0;for(let o=0;o<q;o++)for(let j=1;j<Q;j++)if(j%q===o)a++;
 ck(a===Q-1);
}
console.log(JSON.stringify({checks,failures:0}));
