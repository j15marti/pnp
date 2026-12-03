"use strict";
function checkSLC(){
 let pins=0, clauses=0, outcomes=0, ledgers=0;
 function assert(b){if(!b)throw Error("discrepancy")}
 const parity=a=>a.reduce((s,b)=>s^b,0);
 for(let n=1;n<=8;n++){
  const m=n*n+n+1, count=5*m+2;
  for(let x=0;x<2**n;x++){
   const raw=Array.from({length:n},(_,i)=>(x>>i)&1);
   const padded=Array.from({length:m},(_,i)=>i<n?raw[i]:i===n?1:0);
   const Y=i=>i+1,Z=i=>m+i+1;
   const get=(j)=>{
    if(j<m)return [(j<n?raw[j]:j===n?1:0)?Y(j):-Y(j)];
    if(j===m)return [-Z(0)];
    if(j===count-1)return [Z(m)];
    const i=Math.floor((j-m-1)/4),r=(j-m-1)%4;
    const a=Z(i),b=Y(i),c=Z(i+1);
    return [[a,b,-c],[a,-b,c],[-a,b,c],[-a,-b,-c]][r];
   };
   const explicit=padded.map((v,i)=>[v?Y(i):-Y(i)]);explicit.push([-Z(0)]);
   for(let i=0;i<m;i++){let a=Z(i),b=Y(i),c=Z(i+1);explicit.push([a,b,-c],[a,-b,c],[-a,b,c],[-a,-b,-c])}
   explicit.push([Z(m)]);
   assert(explicit.length===count);
   const vals=[0,...padded,0];for(const v of padded)vals.push(vals[vals.length-1]^v);
   const sat=c=>c.some(l=>vals[Math.abs(l)]===(l>0?1:0));
   for(let j=0;j<count;j++){const c=get(j);assert(c.join(",")===explicit[j].join(","));if(j<m){assert(c[0]=== (padded[j]?Y(j):-Y(j)));pins++} if(j!==count-1)assert(sat(c));clauses++}
   assert(explicit.every(sat)===(parity(padded)===1));outcomes++;
  }
 }
 // Exact quarter-unit exponents: overhead a/4; query count r/4;
 // query size b/4; SAT exponent p/4; resulting scale max(4a,4r+pb)/16.
 for(let h=1;h<=20;h++)for(let p=4;p<=24;p+=2)for(let a=0;a<=80;a+=4)for(let b=0;b<=80;b+=4)for(let r=0;r<=16;r+=4){
  const cap=Math.max(4*a,4*r+p*b);
  assert((cap<32*h)===(a<8*h&&4*r+p*b<32*h));ledgers++;
 }
 return {pins,clauses,outcomes,ledgers,discrepancies:0};
}
console.log(JSON.stringify(checkSLC(),null,2));
