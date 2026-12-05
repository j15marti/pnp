// CAB finite controls; node CAB_check.js
"use strict";
const assert=require("node:assert/strict");
const wt=x=>{let k=0;while(x){x&=x-1;k++;}return k;};
function deletionMinimal(R,y,m){let passes=0,calls=0;while(true){let changed=false;passes++;for(let i=0;i<m;i++)if(y&(1<<i)){calls++;let z=y^(1<<i);if(!R.has(z)){y=z;changed=true;}}if(!changed)return {y,passes,calls};}}
const B4=new Set(Array.from({length:16},(_,i)=>i).filter(i=>wt(i)<=1));
const free=Array.from({length:16},(_,i)=>i).filter(i=>!B4.has(i));
let ranges=0,descents=0,maxCalls=0,onePassFailures=0;
for(let mask=0;mask<(1<<free.length)-1;mask++){
  const R=new Set(B4);for(let i=0;i<free.length;i++)if(mask&(1<<i))R.add(free[i]);
  const missing=free.filter(i=>!R.has(i));const y=missing[0];
  assert(wt(y)>1);for(let j=0;j<4;j++)if(y&(1<<j))assert(R.has(y^(1<<j)));
  ranges++;
  for(const start of missing){
    const a=deletionMinimal(R,start,4);assert(!R.has(a.y));assert(a.calls<=20);assert(wt(a.y)>1);
    for(let j=0;j<4;j++)if(a.y&(1<<j))assert(R.has(a.y^(1<<j)));
    let z=start;for(let j=0;j<4;j++)if((z&(1<<j))&&!R.has(z^(1<<j)))z^=1<<j;
    if(Array.from({length:4},(_,j)=>j).some(j=>(z&(1<<j))&&!R.has(z^(1<<j))))onePassFailures++;
    descents++;maxCalls=Math.max(maxCalls,a.calls);
  }
}
// Robust range on 16 truth-table bits, all affine functions on 4 inputs, radius 3.
const code=[];for(let a=0;a<16;a++)for(let b=0;b<2;b++){let y=0;for(let x=0;x<16;x++)y|=((wt(a&x)%2)^b)<<x;code.push(y);}
const errors=Array.from({length:65536},(_,x)=>x).filter(x=>wt(x)<=3);
const robust=new Set();for(const c of code)for(const e of errors)robust.add(c^e);
assert.equal(robust.size,code.length*errors.length);
let state=20261205;function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n;}
const union=new Set(robust);for(let i=0;i<64;i++)union.add(rnd(65536));
assert(union.size<=32768);let y=0;while(union.has(y))y++;
assert(wt(y)>3);for(const c of code)assert(wt(c^y)>3);
let neighbors=[];for(let j=0;j<16;j++)if(y&(1<<j)){assert(union.has(y^(1<<j)));neighbors.push(j);}
// Adaptive semantic parity-query trees. A fixed proof/strategy is absorbed
// in the tree for each coin string. Acceptance gaps must be <= touched sensitivity.
function tree(depth){if(depth===0||rnd(5)===0)return {v:rnd(2)};let mask=1<<rnd(16);for(let i=0;i<3;i++)if(rnd(2))mask|=1<<rnd(16);return {mask,child:[tree(depth-1),tree(depth-1)]};}
function run(t,y){let touched=0;while(t.child){touched|=t.mask;t=t.child[wt(t.mask&y)%2];}return {a:t.v,touched};}
let protocols=0,neighborChecks=0;
for(let trial=0;trial<500;trial++){
  const trees=Array.from({length:32},()=>tree(5));const yes=trees.map(t=>run(t,y));
  const acc=yes.reduce((s,v)=>s+v.a,0);let sumGap=0;
  for(const j of neighbors){
    const other=trees.map(t=>run(t,y^(1<<j)));const gap=acc-other.reduce((s,v)=>s+v.a,0);
    const hit=yes.filter(v=>v.touched&(1<<j)).length;
    assert(Math.abs(gap)<=hit);sumGap+=Math.max(0,gap);neighborChecks++;
  }
  assert(sumGap<=yes.reduce((s,v)=>s+wt(v.touched&y),0));protocols++;
}
assert(onePassFailures>0);
// Parity sees every single-bit neighbor in one reply, but is not a global range verifier.
assert(neighbors.every(j=>(wt(y)%2)!==(wt(y^(1<<j))%2)));
console.log(JSON.stringify({ranges,descents,maxCalls,onePassFailures,robustRange:robust.size,unionRange:union.size,canonical:y,canonicalWeight:wt(y),protocols,neighborChecks,assertionFailures:0},null,2));
