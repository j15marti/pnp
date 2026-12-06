// M49-STR: finite checks of tail-checkpoint and projected semantics.
// No empirical SAT complexity claim. Run: node 2026-12-06_M49_STATEFUL_TAIL_REPLAY_check.js
"use strict";
const assert = require("node:assert/strict");
let counts = {tail:0,window:0,projection:0,guards:0};
function start(s,q){return {s,q,r:1+((s*3+q*5)%11)}}
function step(x){return {s:(5*x.s+3*x.q+x.r)%16,q:x.q,r:x.r-1}}
function trace(s,q){let x=start(s,q),a=[];while(x.r){a.push(x);x=step(x)}return {a,end:x.s,answer:q&1}}
function cost(x){return x.s+x.r+4} // unary s,r and fixed two-bit q: self-delimiting toy packet
function resume(x){while(x.r)x=step(x);return x.s}
for(let s=0;s<16;s++)for(let q=0;q<4;q++)for(let b=1;b<=12;b++){
 const {a,end}=trace(s,q);
 if(a.length>b){
  const tail=a.slice(-b),best=tail.reduce((x,y)=>cost(x)<=cost(y)?x:y);
  assert.equal(resume(best),end);assert.ok(best.r<=b);
  assert.ok(b*cost(best)<=tail.reduce((v,x)=>v+cost(x),0));counts.tail++;
 }
}
for(let seed=0;seed<16;seed++)for(let seq=0;seq<256;seq++)for(let b=1;b<=6;b++){
 let s=seed,calls=[];
 for(let j=0;j<4;j++){let q=(seq>>(2*j))&3,t=trace(s,q);s=t.end;
  let tail=t.a.length>b?t.a.slice(-b):[],P=tail.length?Math.min(...tail.map(cost)):0,CM=t.a.reduce((a,x)=>a+cost(x),0);
  calls.push({P,CM});}
 for(let h=1;h<=5;h++){
  let W=0,A=0,weighted=0;
  for(let t=0;t<4;t++)W+=calls.slice(t,t+h).reduce((v,c)=>v+c.P,0);
  for(let j=0;j<4;j++){A+=calls[j].CM;weighted+=Math.min(h,j+1)*calls[j].P}
  assert.equal(W,weighted);assert.ok(b*W<=h*A);counts.window++;
 }
}
function proj(f){let p=0;for(let x=0;x<4;x++)if((f>>(2*x))&3)p|=1<<x;return p}
for(let f=0;f<256;f++)for(let g=0;g<256;g++){
 const p=proj(f),q=proj(g);let same=true;
 for(let u=0;u<16;u++)if(Boolean(p&u)!==Boolean(q&u))same=false;
 assert.equal(same,p===q);counts.projection++;
}
// F=(x)&(x OR y)&(x OR NOT y), G=(x)&(x OR y).
// Same visible projection before deleting common (x), different afterwards.
function table(fn){let n=0;for(let x=0;x<2;x++)for(let y=0;y<2;y++)if(fn(x,y))n|=1<<(2*x+y);return n}
const proj2=f=>Boolean(f&3)+2*Boolean(f&12);
const f=table((x,y)=>x&&(x||y)&&(x||!y)),g=table((x,y)=>x&&(x||y));
assert.equal(proj2(f),proj2(g));counts.guards++;
assert.notEqual(proj2(table((x,y)=>(x||y)&&(x||!y))),proj2(table((x,y)=>x||y)));counts.guards++;
assert.equal(proj2(table((x,y)=>x&&y)),proj2(table((x,y)=>x&&!y)));counts.guards++;
assert.notEqual(table((x,y)=>x&&y)&8,table((x,y)=>x&&!y)&8);counts.guards++;
console.log(JSON.stringify(counts));
