"use strict";
// Exact parallel RHS orbit quotient and proof checker. BigInt masks; finite explicit S.
// No enumeration of ambient solution assignments needed for the certificate checker.
function quotient(S) {
  S = new Set(S); if (!S.size) return {period:[],orbits:[],tests:0};
  const a = S.values().next().value, P = []; let tests=0;
  for (const b of S) {
    const d=a^b; let ok=true;
    for (const x of S) {tests++; if(!S.has(x^d)){ok=false;break}}
    if(ok) P.push(d);
  }
  const rem=new Set(S),orbits=[];
  while(rem.size) {
    const x=rem.values().next().value,orbit=P.map(d=>x^d);
    for(const y of orbit) if(!rem.delete(y)) throw Error("orbit");
    orbits.push({x,orbit});
  }
  return {period:P,orbits,tests};
}
function rank(rows){
 const B=new Map();
 for(let r of rows){while(r){const p=r&-r;if(B.has(p))r^=B.get(p);else{B.set(p,r);break}}}
 return B.size;
}
function check(S,cert) {
 S=new Set(S);
 if(!S.size)return cert.period.length===0&&cert.orbits.length===0;
 const P=new Set(cert.period);
 if(!P.has(0n)||BigInt(P.size)!==(1n<<BigInt(rank(P))))return false;
 const seen=new Set();
 for(const {x,orbit} of cert.orbits){
  if(orbit.length!==P.size||new Set(orbit).size!==P.size)return false;
  for(const y of orbit){
   if(!P.has(x^y)||!S.has(y)||seen.has(y))return false;
   seen.add(y);
  }
 }
 return seen.size===S.size;
}
function run(){
 let cases=0,checks=0,errors=0,merges=0;
 for(let k=0;k<=4;k++) {
  const n=1<<k;
  // Exhaust every subset through dimension 3, bounded deterministic sample at 4.
  const limit=k<=3?(1<<n):1024;
  for(let a=0;a<limit;a++){
   let mask=k<=3?a:((Math.imul(a,40503)+137)&65535);
   const S=Array.from({length:n},(_,i)=>BigInt(i)).filter((_,i)=>mask>>i&1);
   const q=quotient(S);if(!check(S,q))errors++;
   const truth=Array.from({length:n},(_,i)=>BigInt(i)).filter(p=>S.length&&S.every(x=>S.includes(x^p)));
   if(truth.length!==q.period.length||truth.some(x=>!q.period.includes(x)))errors++;
   cases++;checks+=q.tests;merges+=S.length-q.orbits.length;
  }
 }
 return {cases,checks,errors,merges};
}
if(typeof module!=="undefined"){module.exports={quotient,check,run};if(require.main===module)console.log(JSON.stringify(run()))}
