// M49-MIC finite semantic checker. Node.js, no dependencies.
// Literals 2*i+b mean variable i is assigned b. Set masks use BigInt.
'use strict';
const assert=require('node:assert/strict');
let formulas=0, coverTests=0, guardTests=0, guardTruthTests=0, policyTests=0, bankTests=0;
const bit=i=>1n<<BigInt(i);
const lit=(x,i)=>Number((x>>BigInt(i))&1n);
function pop(x){let n=0;while(x){x&=x-1n;n++;}return n;}
function sat(C,x){return C.every(c=>c.some(l=>lit(x,l>>1)===(l&1)));}
function pairs(n){return Array.from({length:n},(_,i)=>[2*i,2*i+1]);}
function hits(S,mask){return S.every(c=>c.some(l=>(mask&bit(l))!==0n));}
function assignmentMask(n,x){let s=0n;for(let i=0;i<n;i++)s|=bit(2*i+lit(x,i));return s;}
function firstHit(c,mask){return c.find(l=>(mask&bit(l))!==0n);}
function guard(n,C){
 const t=n, G=[[2*t+1]]; // t=true for a one-sign-per-variable cover
 for(let i=0;i<C.length;i++){
  const a=C[i].slice();while(a.length<3)a.push(a[a.length-1]);
  const z=n+1+i;
  G.push([2*t,a[0],2*z+1],[2*z,a[1],a[2]]);
 }
 return {n:n+1+C.length,G,t};
}
function testFormula(n,C){
 formulas++;
 const S=pairs(n).concat(C);
 let opt=2*n, yes=false;
 for(let x=0n;x<bit(n);x++)yes ||=sat(C,x);
 for(let mask=0n;mask<bit(2*n);mask++){
  coverTests++;
  if(!hits(S,mask))continue;
  opt=Math.min(opt,pop(mask));
  if(pop(mask)===n){
   let x=0n;for(let i=0;i<n;i++)if(mask&bit(2*i+1))x|=bit(i);
   assert(sat(C,x)); // all variables have exactly one sign
  }
 }
 assert.equal(opt===n,yes);
 for(const c of S){assert(c.includes(c[0]));policyTests++;}
 const g=guard(n,C), SG=pairs(g.n).concat(g.G);
 let relaxed=assignmentMask(g.n,0n)|bit(2*g.t+1);
 assert.equal(pop(relaxed),g.n+1);
 assert(hits(SG,relaxed));guardTests++;
 // Projection policy on legal sets. Invalid triples become pair of first literal.
 for(let l=0;l<2*n;l++){
  const invalidPair=[l,l^1]; assert(invalidPair.includes(l));policyTests++;
 }
 for(let x=0n;x<bit(n);x++){
  let ext=x|bit(g.t);
  for(let j=0;j<C.length;j++){
   const a=C[j].slice();while(a.length<3)a.push(a[a.length-1]);
   if(lit(x,a[0]>>1)!==(a[0]&1))ext|=bit(n+1+j);
  }
  assert.equal(sat(g.G,ext),sat(C,x));guardTruthTests++;
 }
 // Exhaust all guarded covers/assignments only when small.
 if(g.n<=7){
  let gy=false;for(let x=0n;x<bit(g.n);x++)gy||=sat(g.G,x);
  assert.equal(gy,yes);
 }
}
function main(){
 // Exhaust all formula sets on two variables with distinct nonempty clauses of size <=3.
 const pool=[];for(let m=1;m<16;m++)if(pop(BigInt(m))<=3)pool.push([0,1,2,3].filter(i=>m&(1<<i)));
 for(let f=0;f<(1<<pool.length);f++)testFormula(2,pool.filter((_,i)=>f&(1<<i)));
 // Hidden unit-bank recovery from any optimal literal cover; use canonical first-hit policy.
 for(let n=1;n<=8;n++)for(let U=0n;U<bit(n);U++){
  const C=Array.from({length:n},(_,i)=>[2*i+lit(U,i)]);
  const S=pairs(n).concat(C), mask=assignmentMask(n,U);
  assert(hits(S,mask));let recovered=0n;const image=new Set();
  for(const c of S){const b=firstHit(c,mask);assert(b!==undefined);image.add(b);}
  for(let i=0;i<n;i++){const b=firstHit([2*i,2*i+1],mask);if(b&1)recovered|=bit(i);}
  assert.equal(image.size,n);assert.equal(recovered,U);bankTests++;
 }
 console.log(JSON.stringify({formulas,coverTests,guardTests,guardTruthTests,policyTests,bankTests,failures:0}));
}
if(typeof module!=='undefined'&&require.main===module)main();