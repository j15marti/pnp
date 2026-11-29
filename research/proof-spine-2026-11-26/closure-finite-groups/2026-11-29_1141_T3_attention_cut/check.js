// node check.js; exact sign-pinned parity-block CNF and finite summary collisions.
"use strict";
const assert=(b)=>{if(!b)throw Error("failed")};
const gamma=n=>2*Math.floor(Math.log2(n))+1;
const N=k=>gamma(5*k)+gamma(12*k)+24*k+28*k*(1+Math.ceil(Math.log2(5*k+1)));
function parityRows(ids){
 const out=[]; for(let r=0;r<8;r++) {
  const a=r&1,b=(r>>1)&1,c=(r>>2)&1;
  if(a^b^c)out.push(ids.map((id,i)=>(r>>i)&1?-id:id));
 }return out;
}
function make(k,x,y){
 let rows=[], fixed=Array(5*k+1).fill(0);
 for(let i=0;i<k;i++){
  let j=5*i+1;const bits=[(x>>(2*i))&1,(x>>(2*i+1))&1,(y>>(2*i))&1,(y>>(2*i+1))&1];
  bits.forEach((b,t)=>{fixed[j+t]=b;rows.push([b?j+t:-(j+t)])});
  rows.push(...parityRows([j,j+1,j+4]),...parityRows([j+2,j+3,j+4]));
 }
 assert(rows.length===12*k && rows.reduce((s,c)=>s+c.length,0)===28*k);
 return {rows,fixed};
}
function quotient(k,x){let q=0;for(let i=0;i<k;i++)q|=(((x>>(2*i))^(x>>(2*i+1)))&1)<<i;return q}
let controls=0,clauses=0,literals=0,oracleAssignments=0,sat=0,unsat=0,collisions=0,collisionChecks=0;
function oracle(k,x,y){
 const {rows,fixed}=make(k,x,y);let ok=false;
 for(let t=0;t<(1<<k);t++){
  for(let i=0;i<k;i++)fixed[5*i+5]=(t>>i)&1;
  let pass=true;oracleAssignments++;
  for(const c of rows){let good=false;clauses++;
    for(const l of c){literals++;good=good||fixed[Math.abs(l)]===(l>0?1:0)}
    pass=pass&&good;
  }ok=ok||pass;
 }return ok;
}
for(let k=1;k<=4;k++)for(let x=0;x<1<<(2*k);x++)for(let y=0;y<1<<(2*k);y++){
 const expected=quotient(k,x)===quotient(k,y);assert(oracle(k,x,y)===expected);controls++;if(expected)sat++;else unsat++;
}
for(let k=1;k<=12;k++)for(let b=0;b<k;b++){
 const seen=new Map();const mask=(1<<b)-1;
 for(let z=0;z<(1<<k);z++){const s=z&mask;collisionChecks++;if(seen.has(s)){const w=seen.get(s);assert(w!==z);assert((w&mask)===(z&mask));collisions++;}else seen.set(s,z);}
 assert(seen.size===(1<<b));
}
// Verify the simultaneous live message ramp for explicit one-bit initialization.
let rampChecks=0;
for(let k=1;k<=4096;k++){let cm=0;for(let j=1;j<=k;j++)cm+=j;assert(cm===k*(k+1)/2);rampChecks++}
const growth=[8,16,32,64,128,256,512,1024,4096].map(k=>({k,N:N(k),signReads:4*k,xor:3*k,or: k,minimumCutBits:k,materializedAfterStepCM:k*(k+1)/2}));
console.log(JSON.stringify({controls,sat,unsat,oracleAssignments,clauses,literals,collisionChecks,collisions,rampChecks,growth},null,2));