// SCA-OSP-1 finite arithmetic and memory simulation checks; node filename.js
"use strict";
function checks(){
let cover=0, ramps=0, sim=0, reject=0;
for(let t=0;t<=128;t++)for(let m=1;m<=128;m++){
 const P=(t+1)*m;let u=1;while(u<t+1)u*=2;
 const cap=Math.floor(2*P/u);
 if(u<t+1||cap<m||u*(cap+1)>4*P)throw Error("cover");
 cover++;
}
let seed=123456789;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
for(let k=0;k<5000;k++){
 const w=1+rand(8),s0=rand(12),T=1+rand(100);
 let s=s0,M=s,C=s+1;
 for(let t=0;t<T;t++){s=Math.max(0,s+rand(2*w+1)-w);M=Math.max(M,s);C+=s+1;}
 if((M-s0)**2>2*w*C)throw Error("ramp");
 ramps++;
}
// Compare dictionary memory with a capped unsorted slot simulator.
for(let k=0;k<1000;k++){
 const D=new Map(),slots=Array(8).fill(null);
 let failed=false;
 for(let t=0;t<100;t++){
  const addr=rand(31),v=rand(3),i=slots.findIndex(e=>e!==null&&e[0]===addr);
  if((D.get(addr)||0)!==(i<0?0:slots[i][1]))throw Error("read");
  sim++;
  if(v===0){D.delete(addr);if(i>=0)slots[i]=null;}
  else if(i>=0){D.set(addr,v);slots[i]=[addr,v];}
  else {const free=slots.indexOf(null);if(free<0){if(D.size!==8)throw Error("cap");failed=true;reject++;break;}D.set(addr,v);slots[free]=[addr,v];}
  if(D.size!==slots.filter(e=>e!==null).length)throw Error("size");
 }
}
return {cover,ramps,sim,reject,discrepancies:0};
}
console.log(JSON.stringify(checks()));