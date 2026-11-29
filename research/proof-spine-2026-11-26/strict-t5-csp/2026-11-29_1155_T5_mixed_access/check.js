// Strict T5: finite relation, pinned-family, and mixed-access escape audit.
"use strict";
const C=(a,b,c)=>new Set([a,b,c]).size===3&&[0,1,2,3,4].some(i=>[a,b,c].every(z=>[i,(i+1)%5,(i+2)%5].includes(z)));
const beats=(a,b)=>[1,3].includes((b-a+5)%5);
const R=(a,b,c)=>new Set([a,b,c]).size===3&&beats(a,b)!==beats(a,c);
function* words(n,q,p=[]){if(!n){yield p;return;}for(let i=0;i<q;i++)yield*words(n-1,q,[...p,i]);}
const assert=(b,msg)=>{if(!b)throw Error(msg);};
function run(){
 let ct=0,rt=0,triples=0,frameCandidates=0,frames=[],pinChecks=0,pairs=0,fullAssignments=0,rawProbes=0,layoutBits=0;
 for(const [a,b,c] of words(3,5)){triples++;ct+=+C(a,b,c);rt+=+R(a,b,c);assert(C(a,b,c)===(R(a,b,c)&&R(b,a,c)),"conversion");}
 for(const f of words(5,5)){frameCandidates++;if(f.every((_,i)=>C(f[i],f[(i+1)%5],f[(i+2)%5])))frames.push(f);}
 assert(frames.length===10,"frames");
 for(const f of frames)for(let bit=0;bit<2;bit++)for(let z=0;z<5;z++){pinChecks++;assert(C(f[1+bit],f[4],z)===(z===f[bit?3:0]),"pin");assert(C(f[1],f[2],z)===[f[0],f[3]].includes(z),"domain");}
 const w=n=>Math.ceil(Math.log2(n+1)), enc=(x,y,ordered=false)=>{
  const k=x.length,n=k+5,ww=w(n),clauses=[];
  for(let i=0;i<5;i++)clauses.push([i+1,(i+1)%5+1,(i+2)%5+1]);
  for(let i=0;i<k;i++)clauses.push([2+x[i],5,i+6]);
  for(let i=0;i<k;i++)clauses.push([2,3,i+6]);
  for(let i=0;i<k;i++)clauses.push([2+y[i],5,i+6]);
  const cc=ordered?clauses.flatMap(([a,b,c])=>[[a,b,c],[b,a,c]]):clauses;
  const z=(cc.length+1).toString(2),header="1".repeat(n)+"0"+"0".repeat(z.length-1)+z;
  const src=header+cc.flat().map(i=>i.toString(2).padStart(ww,"0")).join("");
  assert(src.length===n+1+2*z.length-1+3*cc.length*ww,"length");
  return {src,header:header.length,w:ww,factor:ordered?2:1,D:3*k*ww*(ordered?2:1)};
 };
 for(let k=1;k<=6;k++)for(const x of words(k,2))for(const y of words(k,2)){
  const equal=x.every((b,i)=>b===y[i]);
  for(const ordered of [false,true]){
   const e=enc(x,y,ordered);layoutBits+=e.src.length;let ok=true;
   // raw fixed-address LSB of first anchor identifier in each pin pair; scan all pairs
   for(let i=0;i<k;i++){const p=e.header+3*e.w*e.factor*(5+i)+e.w-1;const q=e.header+3*e.w*e.factor*(5+2*k+i)+e.w-1;rawProbes+=2;ok=ok&&(e.src[p]===e.src[q]);}
   assert(ok===equal,"indexed equality");pairs++;
  }
  if(k<=3){
   let count=0;
   for(const f of frames)for(const z of words(k,5)){fullAssignments++;if(z.every((a,i)=>C(f[1+x[i]],f[4],a)&&C(f[1],f[2],a)&&C(f[1+y[i]],f[4],a)))count++;}
   assert(count===(equal?10:0),"count");
  }
 }
 // Verify partial map + remaining bits is injective even for sign-dependent sets:
 // exhaustive x, every subset; fixed-cardinality map bucket sizes must be 2^(k-p).
 let mapChecks=0;
 for(let k=1;k<=8;k++){
  const masks=1<<k;
  for(let s=0;s<masks;s++){let bins=new Map(),p=0;for(let j=0;j<k;j++)p+=(s>>j)&1;
   for(let x=0;x<masks;x++){let a=x&s;bins.set(a,(bins.get(a)||0)+1);mapChecks++;}
   assert(bins.size===(1<<p)&&[...bins.values()].every(v=>v===(1<<(k-p))),"partial map");
  }
 }
 return {triples,ct,rt,frameCandidates,frames:frames.length,pinChecks,pairs,fullAssignments,rawProbes,layoutBits,mapChecks};
}
console.log(JSON.stringify(run()));
