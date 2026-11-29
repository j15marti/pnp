"use strict";
// Exact parallel coset union helper for pinned frontier-forget.js.
// A and B are arrays of canonical augmented RREF rows, encoded BigInt.
// Returns null if not a distinct parallel pair. No SAT oracle.
function mergePair(A,B,n,basisAdd,subset){
 const mask=(1n<<BigInt(n))-1n;
 if(A.length!==B.length||A.some((r,i)=>(r&mask)!==(B[i]&mask)))return null;
 const j=A.findIndex((r,i)=>r!==B[i]);if(j<0)return null;
 let C=[];
 for(let i=0;i<A.length;i++)if(i!==j){
  let r=A[i];if(A[i]!==B[i])r^=A[j];C=basisAdd(C,r,n);
 }
 if(!C||C.length!==A.length-1||!subset(A,C,n)||!subset(B,C,n))throw Error("merge audit");
 return C;
}
function compress(states,n,basisAdd,subset){
 const mask=(1n<<BigInt(n))-1n,key=A=>A.join(",");
 let input=[...new Map(states.map(A=>[key(A),A])).values()],trace=[],scans=0;
 for(;;){let groups=new Map(),out=[],changed=false;
  for(let A of input){scans++;let k=A.map(r=>r&mask).join(",");
   if(!groups.has(k)){groups.set(k,A);continue}
   let B=groups.get(k);groups.delete(k);let C=mergePair(A,B,n,basisAdd,subset);
   if(!C)throw Error("unexpected duplicate or different rowspace");
   trace.push({A:A.map(String),B:B.map(String),C:C.map(String)});out.push(C);changed=true;
  }
  out.push(...groups.values());input=[...new Map(out.map(A=>[key(A),A])).values()];
  if(!changed)return {states:input,trace,scans};
 }
}
module.exports={mergePair,compress};
