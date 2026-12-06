// M49-DRC checker: finite dyadic games and delayed rank cuts.
"use strict";
let seed=0x9e3779b9, counts={repair:0, sandwich:0, rank:0, hitting:0, edit:0, sawtooth:0};
function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
function check(x,key){if(!x)throw Error(key);counts[key]++;}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const op=(type,a)=>type===0?Math.max(...a):type===1?Math.min(...a):avg(a);
const pos=x=>Math.max(0,x), clip=x=>Math.max(0,Math.min(1,x));
for(let trial=0;trial<1000;trial++){
 const H=1+rng()%7, width=2+rng()%5;
 const V=[Array.from({length:width},()=>rng()%2)], L=[V[0].slice()], U=[V[0].slice()], E=[V[0].map(()=>0)], F=[V[0].map(()=>0)], nodes=[null];
 for(let t=1;t<=H;t++){
  V[t]=[];L[t]=[];U[t]=[];E[t]=[];F[t]=[];nodes[t]=[];
  for(let i=0;i<width;i++){
   const ty=rng()%3, ch=[rng()%width,rng()%width], l=(rng()%9)/8, u=(rng()%9)/8;
   nodes[t][i]={ty,ch};L[t][i]=l;U[t][i]=u;
   V[t][i]=op(ty,ch.map(j=>V[t-1][j]));
   const lo=ch.map(j=>E[t-1][j]+pos(l-L[t-1][j]));
   const hi=ch.map(j=>F[t-1][j]+pos(U[t-1][j]-u));
   E[t][i]=ty===0?Math.min(...lo):ty===1?Math.max(...lo):avg(ch.map(j=>E[t-1][j]))+pos(l-avg(ch.map(j=>L[t-1][j])));
   F[t][i]=ty===1?Math.min(...hi):ty===0?Math.max(...hi):avg(ch.map(j=>F[t-1][j]))+pos(avg(ch.map(j=>U[t-1][j]))-u);
  }
 }
 for(let t=1;t<=H;t++)for(let i=0;i<width;i++){
  const {ty,ch}=nodes[t][i], low=clip(L[t][i]-E[t][i]), high=clip(U[t][i]+F[t][i]);
  check(low<=op(ty,ch.map(j=>clip(L[t-1][j]-E[t-1][j]))),"repair");
  check(high>=op(ty,ch.map(j=>clip(U[t-1][j]+F[t-1][j]))),"repair");
  check(low<=V[t][i] && V[t][i]<=high,"sandwich");
 }
}
// Each branch is a layered DAG with arbitrary outdegree-two edges and terminal payoffs.
for(let H=2;H<=25;H++)for(let k=2;k<=H;k++){
 const seen=new Set();
 for(let z=0;z<4;z++)for(let b=0;b<2;b++){
  const h=(z>>1)&1, val=+(b===h);
  const lo=t=>t===0?+(b===(z&1)):t>=k?val:0;
  const hi=t=>t===0?+(b===(z&1)):t>=k?val:1;
  for(let t=1;t<=H;t++){
   const bad=lo(t)>lo(t-1)||hi(t)<hi(t-1);
   check(bad===(t===k),"rank"); if(bad)seen.add(t);
  }
 }
 check(seen.size===1 && seen.has(k),"rank");
}
for(let H=2;H<=12;H++)for(let mask=0;mask<(1<<(H-1));mask++){
 const hit=Array.from({length:H-1},(_,i)=>i+2).filter(k=>mask&(1<<(k-2)));
 check((hit.length===H-1)===Array.from({length:H-1},(_,i)=>i+2).every(k=>hit.includes(k)),"hitting");
}
for(let f=0;f<16;f++)for(let h=0;h<16;h++){
 let wrong=0, cost=0;
 for(let z=0;z<4;z++)for(let b=0;b<2;b++){
  const truth=+(b===((f>>z)&1)), fake=+(b===((h>>z)&1));
  wrong+=b===0?+(((f>>z)&1)!==((h>>z)&1)):0;
  cost+=pos(fake-truth)+pos(truth-fake);
 }
 check(cost===2*wrong,"edit");
}
for(let H=2;H<=100;H+=2){
 let E=0;for(let t=1;t<=H;t++)E+=pos(t%2-(t-1)%2);
 check(E===H/2 && H%2===0,"sawtooth");
}
console.log(JSON.stringify({counts,total:Object.values(counts).reduce((a,b)=>a+b,0)}));