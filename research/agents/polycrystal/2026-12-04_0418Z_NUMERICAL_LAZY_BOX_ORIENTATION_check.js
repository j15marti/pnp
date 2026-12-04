"use strict";
// Independent finite table checker; brute-force orientation selection only for small controls.
function check(){
 let seed=321789, rnd=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 const pts=(b,x)=>Array.from({length:x**b},(_,i)=>Array.from({length:b},(_,j)=>1+Math.floor(i/x**j)%x));
 let counts={instances:0,common:0,solved:0,unknown:0,queries:0,learned:0,coreWitnesses:0};
 function assert(c){if(!c)throw Error("check failed")}
 for(let t=0;t<1800;t++){
  let b=3+(t%2),x=2+(t%3===0?1:0),P=pts(b,x),F=pts(b,2).map(a=>a.map(v=>v-1)),regions=Array.from({length:1+rnd(4)},()=>P.filter(()=>rnd(101)<55));
  if(t<256){b=3;x=2;P=pts(b,x);F=pts(b,2).map(a=>a.map(v=>v-1));regions=[P.filter((_,j)=>(t>>j)&1)]}
  const has=(R,a)=>R.some(z=>z.every((v,j)=>v===a[j]));
  const meet=(a,c,f)=>a.map((v,j)=>(f[j]?Math.max:Math.min)(v,c[j]));
  const common=F.filter(f=>regions.every(R=>R.every(a=>R.every(c=>has(R,meet(a,c,f))))));
  const actual=P.some(a=>regions.every(R=>has(R,a))); let forbidden=[],out;
  main:while(true){
   const f=F.find(f=>forbidden.every(([i,p,j,q])=>f[i]!==p||f[j]!==q));
   if(!f){out="UNKNOWN";break}
   let L=Array(b).fill(1);
   while(true){let change=false;
    for(const R of regions){
     const S=R.map(a=>a.map((v,j)=>f[j]?x+1-v:v));
     const query=C=>{counts.queries++;return S.find(a=>C.every(([i,k,v])=>k==="lo"?a[i]>=v:a[i]<=v))};
     const lower=L.map((v,i)=>[i,"lo",v]);
     if(!query(lower)){out="UNSAT";break main}
     const a=L.map((v,i)=>{for(let k=v;k<=x;k++)if(query([...lower,[i,"hi",k]]))return k;throw Error("coordinate")});
     let C=a.flatMap((v,i)=>[...(v>1?[[i,"lo",v]]:[]),...(v<x?[[i,"hi",v]]:[])]);
     if(query(C)){change ||= a.some((v,i)=>v>L[i]);L=a;continue}
     for(const q of C.slice()){const D=C.filter(v=>v!==q);if(!query(D))C=D}
     assert(!query(C));for(const q of C){assert(query(C.filter(v=>v!==q)));counts.coreWitnesses++}
     let up=C.filter(q=>q[1]==="hi");assert(up.length>=2);
     let i=up[0][0],j=up[1][0];assert(i!==j);
     assert(common.every(g=>g[i]!==f[i]||g[j]!==f[j]));
     const forbid=[i,f[i],j,f[j]];assert(!forbidden.some(q=>q.every((v,k)=>v===forbid[k])));forbidden.push(forbid);counts.learned++;
     continue main;
    }
    if(!change){out="SAT";assert(regions.every(R=>has(R,L.map((v,j)=>f[j]?x+1-v:v))));break main}
   }
  }
  counts.instances++;counts.common+=Number(common.length>0);counts[out==="UNKNOWN"?"unknown":"solved"]++;
  assert(out==="UNKNOWN"|| (out==="SAT")===actual);assert(!common.length||out!=="UNKNOWN");
 }
 return counts;
}
console.log(JSON.stringify(check()));
