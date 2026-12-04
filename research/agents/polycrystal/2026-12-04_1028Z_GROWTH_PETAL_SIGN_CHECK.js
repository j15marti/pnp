'use strict';
const assert=(v,m)=>{if(!v)throw Error(m)};
const vals=n=>Array.from({length:n},(_,i)=>i+1);
const holds=(d,A,B,C)=>d*(A-B)>0||d*(A-C)>0;
function expected(d,p,x,a,b,c){
 let L=p-1,H=x-p;if(d<0)[L,H]=[H,L];
 let aa=d>0?a:!a,bb=d>0?!b:b,cc=d>0?!c:c;
 return L>=2&&H>=2?aa||bb||cc:H>=2?aa:L>=2?bb||cc:aa&&(bb||cc);
}
let strict=0,equality=0,cube=0,renaming=0;
for(let x=3;x<=9;x++)for(let p=2;p<x;p++)for(let d of [-1,1]){
 for(let m=0;m<8;m++){
  const s=[0,1,2].map(i=>!!(m&(1<<i))),D=s.map(b=>vals(x).filter(v=>b?v>p:v<p));
  const actual=D[0].some(a=>D[1].some(b=>D[2].some(c=>holds(d,a,b,c))));
  assert(actual===expected(d,p,x,...s),'strict sign relation');strict++;
 }
 for(let a of vals(x))for(let b of vals(x))for(let c of vals(x))if(holds(d,a,b,c)){
  const fix=(v,up)=>v===p?p+(up?1:-1):v;
  assert(holds(d,fix(a,d>0),fix(b,d<0),fix(c,d<0)),'equality removal');equality++;
 }
}
const patterns=Array.from({length:8},(_,i)=>[1,2,3].map((v,j)=>i&(1<<j)?v:-v));
for(let mask=0;mask<256;mask++){
 const F=patterns.filter((_,i)=>mask&(1<<i));
 for(let x of [3,4,5]){
  const A=Array.from({length:8},(_,i)=>[0,1,2].map(j=>!!(i&(1<<j))));
  const lit=(a,l)=>a[Math.abs(l)-1]===(l>0);
  const test=(p,a)=>F.every(C=>{
   const [u,v,w]=C.map(l=>lit(a,l));
   const D=[u,!v,!w].map(s=>vals(x).filter(z=>s?z>p:z<p));
   return D[0].some(a=>D[1].some(b=>D[2].some(c=>holds(1,a,b,c))));
  });
  const actual=vals(x-2).some(i=>A.some(a=>test(i+1,a)));
  const U=A.some(a=>F.every(C=>lit(a,C[0]))),P=A.some(a=>F.every(C=>lit(a,C[1])||lit(a,C[2]))),B=A.some(a=>F.every(C=>C.some(l=>lit(a,l))));
  const predicted=x===3?A.some(a=>F.every(C=>lit(a,C[0])&&(lit(a,C[1])||lit(a,C[2])))):x===4?U||P:B;
  assert(actual===predicted,'height classification');cube++;
 }
 // Every literal pair clause is satisfied by flip assignment iff no two renamed literals positive.
 for(let r=0;r<8;r++){
  const lit=l=>!!(r&(1<<(Math.abs(l)-1)))===(l>0);
  const horn=F.every(C=>C.filter(l=>!lit(l)).length<=1);
  const pair=F.every(C=>C.every((a,i)=>C.slice(i+1).every(b=>lit(a)||lit(b))));
  assert(horn===pair,'renaming equivalence');renaming++;
 }
}
console.log(JSON.stringify({strict,equality,cube,renaming}));
