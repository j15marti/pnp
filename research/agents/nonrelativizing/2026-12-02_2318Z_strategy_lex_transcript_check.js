// LCT-1 finite verification; node script, no dependencies.
"use strict";
const assert=require("node:assert/strict");
let seed=0x51c0ffee;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0; return (seed>>>8)%n;}
function evalGame(f,k,prefix=[]){
  if(prefix.length===k)return f[prefix.reduce((s,b)=>2*s+b,0)];
  const a=evalGame(f,k,[...prefix,0]),b=evalGame(f,k,[...prefix,1]);
  return prefix.length%2===0?(a|b):(a&b);
}
function bits(a,t){return Array.from({length:t},(_,i)=>(a>>(t-1-i))&1);}
function trace(tree,a){let i=0;const q=[];for(const b of a){q.push(tree[i]);i=2*i+1+b;}return q;}
function actual(tree,truth,t){let i=0;const a=[];for(let j=0;j<t;j++){const b=truth[tree[i]];a.push(b);i=2*i+1+b;}return a;}
let exhaustive=0, gameChecks=0, selectorChecks=0, guardChecks=0;
for(let mask=0;mask<16;mask++)for(let code=0;code<64;code++){
 const truth=bits(mask,4),tree=[code&3,(code>>2)&3,(code>>4)&3];
 let best=-1;
 for(let c=0;c<4;c++){const a=bits(c,2),q=trace(tree,a);
 if(a.every((b,j)=>!b||truth[q[j]]))best=c;}
 assert.deepEqual(bits(best,2),actual(tree,truth,2));exhaustive++;
}
for(let k=1;k<=4;k++)for(let trial=0;trial<160;trial++){
 const t=3,fs=Array.from({length:4},()=>Array.from({length:2**k},()=>rnd(2)));
 const truth=fs.map(f=>evalGame(f,k)),tree=Array.from({length:7},()=>rnd(4));
 for(let qi=0;qi<4;qi++){
   // b=0 is always feasible, b=1 iff original QBF true.
   for(let b=0;b<2;b++){
      assert.equal(evalGame(fs[qi].map(v=>(1-b)|v),k),b?truth[qi]:1);guardChecks++;
   }
 }
 let best=-1;
 for(let c=0;c<2**t;c++){
   const a=bits(c,t),qs=trace(tree,a);
   const expected=a.every((b,j)=>!b||truth[qs[j]]);
   let feasible=false;
   for(let w=0;w<2**t;w++){
     const ws=bits(w,t);
     // Universal selector of query index; all first-block witnesses fixed.
     // k=1 is the conjunction implementation, with same semantics.
     let ok=true;
     for(let j=0;j<t;j++){
       const v=!a[j]||evalGame(fs[qs[j]],k,[ws[j]]);
       ok=ok&&!!v;selectorChecks++;
     }
     feasible=feasible||ok;
   }
   assert.equal(feasible,expected);if(feasible)best=c;gameChecks++;
 }
 assert.deepEqual(bits(best,t),actual(tree,truth,t));
}
console.log({exhaustive,gameChecks,selectorChecks,guardChecks,discrepancies:0});
