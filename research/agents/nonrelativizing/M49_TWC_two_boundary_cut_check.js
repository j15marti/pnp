#!/usr/bin/env node
// M49-TWC finite checks, not a physical RAM benchmark.
// Abstract independent measurement/target coordinates: U=(H,noise).
"use strict";
const assert=require("node:assert/strict");
let seed=0x51a7c0de;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function entropy(counts){let n=counts.reduce((a,b)=>a+b,0);return counts.reduce((s,c)=>c?s-c/n*Math.log2(c/n):s,0);}
const lengths=[1,2,3,3]; // prefix-free 0,10,110,111
let tests={fourier:0,shortCorrelation:0,exactCuts:0,incidence:0};
function check(j, zmap, maps, qmap, noiseCount){
 const M=1<<j, N=M*noiseCount;
 // maps[z][q][y] are end labels. qmap[z][noise] independent of H.
 for(let z=0;z<4;z++)for(let q=0;q<noiseCount;q++)for(let b=0;b<=3;b++){
  let ss=0;
  for(let h=0;h<M;h++){let sums=[0,0,0,0];
   for(let y=0;y<M;y++){let v=maps[z][q][y];if(lengths[v]<=b)sums[v]+=parity(h&y)?-1:1;}
   ss+=(sums.reduce((a,x)=>a+Math.abs(x),0)/M)**2;
  }
  assert(ss/M<=2**(b-j)+1e-10);tests.fourier++;
 }
 for(let a=0;a<=3;a++)for(let b=0;b<=3;b++){
  let bias=0;
  for(let h=0;h<M;h++)for(let u=0;u<noiseCount;u++){
   let z=zmap[h*noiseCount+u];if(lengths[z]>a)continue;
   let q=qmap[z][u], sums=[0,0,0,0];
   for(let y=0;y<M;y++){let v=maps[z][q][y];if(lengths[v]<=b)sums[v]+=parity(h&y)?-1:1;}
   bias+=sums.reduce((s,x)=>s+Math.abs(x),0)/(N*M);
  }
  assert(bias<=2**((a+b-j)/2)+1e-10);tests.shortCorrelation++;
 }
 // Exact cut test: if every H can decode its parity from end label,
 // entropy of end labels conditioned on (z,q) plus entropy of z >= j.
 let exact=true, endEntropy=0, zcounts=[0,0,0,0];
 for(let h=0;h<M;h++)for(let u=0;u<noiseCount;u++){
  let z=zmap[h*noiseCount+u],q=qmap[z][u],vcounts=[0,0,0,0],seen=[-1,-1,-1,-1];
  zcounts[z]++;
  for(let y=0;y<M;y++){let v=maps[z][q][y],p=parity(h&y);vcounts[v]++;
   if(seen[v]>=0&&seen[v]!==p)exact=false;seen[v]=p;}
  endEntropy+=entropy(vcounts)/N;
 }
 if(exact){assert(entropy(zcounts)+endEntropy>=j-1e-10);tests.exactCuts++;}
}
for(let zmask=0;zmask<16;zmask++)for(let m0=0;m0<16;m0++)for(let m1=0;m1<16;m1++){
 let bits=x=>Array.from({length:4},(_,i)=>(x>>i)&1);
 check(2,bits(zmask),[[bits(m0)],[bits(m1)],[[0,0,0,0]],[[0,0,0,0]]],[[0],[0],[0],[0]],1);
}
for(let trial=0;trial<400;trial++){
 let j=1+rnd(5),M=1<<j,N=M*2;
 let zmap=Array.from({length:N},()=>rnd(4));
 let maps=Array.from({length:4},()=>Array.from({length:2},()=>Array.from({length:M},()=>rnd(4))));
 let qmap=Array.from({length:4},()=>rnd(2)?[0,1]:[1,0]);
 check(j,zmap,maps,qmap,2);
}
// Planted exact codes: H cached wholly for j=2 or each readout Y cached.
for(let rep=0;rep<32;rep++){
 let zmap=Array.from({length:8},(_,i)=>i>>1);
 let maps=Array.from({length:4},(_,h)=>Array.from({length:2},()=>Array.from({length:4},(_,y)=>parity(h&y))));
 check(2,zmap,maps,[[0,1],[1,0],[0,1],[1,0]],2);
}
for(let trial=0;trial<2000;trial++){
 let T=8+rnd(60),m=1+rnd(Math.min(12,T)),L=1+rnd(T),f=[],l=[];
 let ticks=Array.from({length:T},(_,i)=>i);
 for(let i=0;i<m;i++){let t=ticks.splice(rnd(ticks.length),1)[0];f.push(t);l.push(t+rnd(T-t));}
 let count=0,overlap=0;
 for(let t=0;t<T;t++)count+=f.filter((x,i)=>t<=x&&l[i]<t+L).length;
 for(let t=0;t<T;t++)overlap=Math.max(overlap,f.filter((x,i)=>x<=t&&t<l[i]).length);
 let exact=f.reduce((s,x,i)=>s+Math.max(0,x-Math.max(0,l[i]-L+1)+1),0);
 assert(count===exact);assert(count>=m*L-overlap*T-L*L);tests.incidence++;
}
console.log(JSON.stringify(tests));
